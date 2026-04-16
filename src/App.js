import React, { useState, useEffect } from 'react';
import './styles/index.css';

import { getSession, setSession, saveFile, loadFile } from './utils/storage';
import {
  defaultStyle, makeToken, newDoc, deserializeTokens,
  applyStyleToAll, applyStyleFromCursor, applyStyleToSelection, searchReplace, countMatches,
} from './utils/textModel';
import Style from './data/Style';
import { useUndoStack } from './hooks/useUndoStack';

import LoginScreen      from './components/LoginScreen';
import HomeScreen       from './components/HomeScreen';
import Header           from './components/Header';
import DisplayArea      from './components/DisplayArea';
import ToolBar          from './components/ToolBar';
import Keyboard         from './components/Keyboard';
import SearchReplaceBar from './components/SearchReplaceBar';
import {
  SaveModal, FileBrowser, CloseConfirmModal, Toast,
} from './components/Modals';

/*
  CURSOR MODEL
  ────────────
  cursors = { [docId]: number | null }
    null  → cursor is at END of token array (append mode)
    n     → cursor is BEFORE token[n]  (insert at position n)

  When user clicks on token[i] → cursor set to i
  Typing at cursor=i inserts token before index i, cursor becomes i+1
  Typing at cursor=null appends to end

  Arrow keys: ← moves cursor left (toward lower index in LTR, same in RTL)
              → moves cursor right
  Backspace at cursor=i deletes token[i-1], cursor becomes i-1
  Backspace at cursor=null deletes last token

  RTL SUPPORT
  ───────────
  Direction detected from first strong character in the token text.
  Hebrew → dir="rtl", text-align:right
  Arrow key semantics flip for RTL (ArrowLeft = move forward/right visually)
*/

export default function App() {
  const [user, setUser] = useState(() => getSession());

  const [docs,        setDocs]        = useState([]);
  const [activeDocId, setActiveDocId] = useState(null);

  // cursors[docId] = null (end) | number (before that index)
  const [cursors, setCursors] = useState({});

  // selections[docId] = null | [startIdx, endIdx] (both inclusive)
  const [selections, setSelections] = useState({});

  const [style,        setStyle]        = useState(defaultStyle);
  const [scope,        setScope]        = useState('forward');
  const [lang,         setLang]         = useState('EN');
  const [shiftOn,      setShiftOn]      = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const { stack: undoStack, push: pushUndo, pop: popUndo } = useUndoStack();

  const [appView,     setAppView]     = useState('home'); // 'home' | 'editor'

  const [modal,       setModal]       = useState(null);
  const [closeTarget, setCloseTarget] = useState(null);
  const [showSearch,  setShowSearch]  = useState(false);
  const [searchTerm,  setSearchTerm]  = useState('');
  const [toast,       setToast]       = useState(null);

  const activeDoc = docs.find(d => d.id === activeDocId) || null;

  function showToast(msg, type = 'info') { setToast({ msg, type, key: Date.now() }); }

  function updateDoc(id, updater) {
    setDocs(ds => ds.map(d => d.id === id ? { ...d, ...updater(d) } : d));
  }

  // Get effective cursor index for active doc (null→length)
  function getCursor(docId, tokensLen) {
    const c = cursors[docId];
    if (c === null || c === undefined) return tokensLen; // end
    return Math.min(c, tokensLen);
  }

  function setCursor(docId, pos) {
    setCursors(prev => ({ ...prev, [docId]: pos }));
  }

  function setSelection(docId, sel) {
    setSelections(prev => ({ ...prev, [docId]: sel }));
  }

  // Called when user clicks a token or empty area in DocWindow
  function handleCursorChange(docId, pos, isShiftClick) {
    setActiveDocId(docId);
    console.log('handleCursorChange: docId=' + docId + ', pos=' + pos + ', isShiftClick=' + isShiftClick);
    if (isShiftClick && selections[docId]) {
      // Extend selection
      const [start, end] = selections[docId];
      if (pos < start) {
        console.log('Extending selection to [' + pos + ', ' + end + ']');
        setSelection(docId, [pos, end]);
      } else {
        console.log('Extending selection to [' + start + ', ' + pos + ']');
        setSelection(docId, [start, pos]);
      }
    } else if (isShiftClick) {
      // Start new selection from cursor to clicked position
      const currentCursor = cursors[docId];
      console.log('Starting new selection from cursor', currentCursor, 'to', pos);
      if (currentCursor !== undefined && currentCursor !== null) {
        const start = Math.min(currentCursor, pos);
        const end = Math.max(currentCursor, pos);
        console.log('New selection [' + start + ', ' + end + ']');
        setSelection(docId, [start, end]);
      }
    } else {
      // Normal click - clear selection and move cursor
      console.log('Normal click - clearing selection');
      setCursor(docId, pos);
      setSelection(docId, null);
    }
  }

  // Detect RTL from doc tokens
  function docIsRTL(doc) {
    if (!doc) return false;
    const text = doc.tokens.map(t => t.text).join('');
    for (const ch of text) {
      if (/[\u0590-\u05FF\uFB1D-\uFB4F]/.test(ch)) return true;
      if (/[a-zA-Z]/.test(ch)) return false;
    }
    return false;
  }

  // ── Physical keyboard listener ──
  useEffect(() => {
    function onKeyDown(e) {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (!activeDocId) return;
      if (e.metaKey || e.ctrlKey) return;

      const doc = docs.find(d => d.id === activeDocId);
      if (!doc) return;
      const len = doc.tokens.length;
      const cur = getCursor(activeDocId, len);
      const rtl = docIsRTL(doc);

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteChar();
        return;
      }
      if (e.key === 'Delete') {
        e.preventDefault();
        handleDeleteForward();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        addChar('\n');
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        // LTR: move cursor left (toward 0). RTL: move toward end
        if (!rtl) {
          setCursor(activeDocId, cur > 0 ? cur - 1 : 0);
        } else {
          const newPos = cur < len ? cur + 1 : null;
          setCursor(activeDocId, newPos);
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!rtl) {
          const newPos = cur < len ? cur + 1 : null;
          setCursor(activeDocId, newPos);
        } else {
          setCursor(activeDocId, cur > 0 ? cur - 1 : 0);
        }
        return;
      }
      if (e.key === 'Home') {
        e.preventDefault();
        setCursor(activeDocId, 0);
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        setCursor(activeDocId, null);
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        addChar(e.key);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  // eslint-disable-next-line
  }, [activeDocId, docs, cursors, style]);

  // ── Style prop ──
  function setStyleProp(prop, val) {
    if (!activeDoc) return;
    
    setStyle(s => {
      const next = new Style();
      Object.assign(next, s);
      next[prop] = val;
      return next;
    });
    
    // Save undo snapshot
    pushUndo({ id: activeDocId, tokens: activeDoc.tokens });
    
    const sel = selections[activeDocId];
    console.log('setStyleProp:', prop, val, 'selection:', sel);
    if (sel) {
      // Apply to selection
      const [start, end] = sel;
      console.log('Applying to selection [' + start + ', ' + end + ']');
      updateDoc(activeDocId, d => ({ tokens: applyStyleToSelection(d.tokens, start, end, prop, val), dirty: true }));
    } else if (scope === 'all') {
      console.log('Applying to all');
      updateDoc(activeDocId, d => ({ tokens: applyStyleToAll(d.tokens, prop, val), dirty: true }));
    } else if (scope === 'forward') {
      const cursor = getCursor(activeDocId, activeDoc.tokens.length);
      console.log('Applying from cursor', cursor);
      updateDoc(activeDocId, d => ({ tokens: applyStyleFromCursor(d.tokens, cursor, prop, val), dirty: true }));
    }
  }

  // ── Insert character at cursor ──
  function addChar(ch) {
    if (!activeDoc) return;
    const tokens = activeDoc.tokens;
    const cur = getCursor(activeDocId, tokens.length);
    pushUndo({ id: activeDocId, tokens });

    const tok = makeToken(ch, style);
    const newTokens = [
      ...tokens.slice(0, cur),
      tok,
      ...tokens.slice(cur),
    ];

    updateDoc(activeDocId, () => ({ tokens: newTokens, dirty: true }));
    setSelection(activeDocId, null);

    // Advance cursor (stay positional unless at end)
    if (cursors[activeDocId] === null || cursors[activeDocId] === undefined) {
      // at end → stay at end (null)
      setCursor(activeDocId, null);
    } else {
      setCursor(activeDocId, cur + 1);
    }

    if (shiftOn && lang === 'EN') setShiftOn(false);
  }

  // ── Backspace: delete token BEFORE cursor ──
  function handleDeleteChar() {
    const doc = docs.find(d => d.id === activeDocId);
    if (!doc || doc.tokens.length === 0) return;
    const cur = getCursor(activeDocId, doc.tokens.length);
    if (cur === 0) return;

    pushUndo({ id: activeDocId, tokens: doc.tokens });
    const newTokens = [
      ...doc.tokens.slice(0, cur - 1),
      ...doc.tokens.slice(cur),
    ];
    updateDoc(activeDocId, () => ({ tokens: newTokens, dirty: true }));
    setSelection(activeDocId, null);

    // Move cursor back one
    if (cursors[activeDocId] === null) {
      setCursor(activeDocId, null); // was at end, now one shorter → still end
    } else {
      setCursor(activeDocId, cur - 1);
    }
  }

  // ── Delete key: delete token AFTER cursor ──
  function handleDeleteForward() {
    const doc = docs.find(d => d.id === activeDocId);
    if (!doc) return;
    const cur = getCursor(activeDocId, doc.tokens.length);
    if (cur >= doc.tokens.length) return;

    pushUndo({ id: activeDocId, tokens: doc.tokens });
    const newTokens = [
      ...doc.tokens.slice(0, cur),
      ...doc.tokens.slice(cur + 1),
    ];
    updateDoc(activeDocId, () => ({ tokens: newTokens, dirty: true }));
    setSelection(activeDocId, null);
    // cursor stays at same position
  }

  // ── Delete word before cursor ──
  function handleDeleteWord() {
    const doc = docs.find(d => d.id === activeDocId);
    if (!doc) return;
    const cur = getCursor(activeDocId, doc.tokens.length);
    if (cur === 0) return;

    pushUndo({ id: activeDocId, tokens: doc.tokens });
    // Walk backwards from cur, skip spaces then skip word chars
    let i = cur;
    while (i > 0 && doc.tokens[i - 1].text === ' ') i--;
    while (i > 0 && doc.tokens[i - 1].text !== ' ' && doc.tokens[i - 1].text !== '\n') i--;

    const newTokens = [...doc.tokens.slice(0, i), ...doc.tokens.slice(cur)];
    updateDoc(activeDocId, () => ({ tokens: newTokens, dirty: true }));
    setCursor(activeDocId, i);
    setSelection(activeDocId, null);
  }

  function handleClearAll() {
    if (!activeDoc) return;
    pushUndo({ id: activeDocId, tokens: activeDoc.tokens });
    updateDoc(activeDocId, () => ({ tokens: [], dirty: true }));
    setCursor(activeDocId, null);
    setSelection(activeDocId, null);
  }

  function handleUndo() {
    const snap = popUndo();
    if (!snap) return;
    updateDoc(snap.id, () => ({ tokens: snap.tokens, dirty: true }));
    setCursor(snap.id, null);
    setSelection(snap.id, null);
  }

  function handleSearch(term) {
    setSearchTerm(term);
  }

  function handleReplace(search, replace) {
    if (!activeDoc) return 0;
    const before = activeDoc.tokens;
    const joined = before.map(t => t.text).join('');
    const count = joined.split(search).length - 1;
    if (count > 0) {
      pushUndo({ id: activeDocId, tokens: before });
      updateDoc(activeDocId, () => ({ tokens: searchReplace(before, search, replace), dirty: true }));
    }
    return count;
  }

  function handleNew() {
    const d = newDoc('Doc ' + (docs.length + 1));
    setDocs(ds => [...ds, d]);
    setActiveDocId(d.id);
    setCursor(d.id, null);
  }

  // Build pre-filled tokens for a template
  function getTemplateTokens(templateId) {
    const st   = new Style();
    const bold = Object.assign(new Style(), st, { fontWeight: 'bold' });
    const big  = Object.assign(new Style(), st, { fontSize: 22, fontWeight: 'bold' });
    const mid  = Object.assign(new Style(), st, { fontSize: 16, fontWeight: 'bold' });

    function chars(text, style) {
      return text.split('').map(ch => makeToken(ch, style || st));
    }

    switch (templateId) {
      case 'letter':
        return [
          ...chars('לכבוד,\n', bold),
          ...chars('_____________\n\n', st),
          ...chars('שלום רב,\n\n', st),
          ...chars('הנדון: ', bold),
          ...chars('___________\n\n', st),
          ...chars('ברצוני לפנות אליכם בנוגע ל...\n\n\n', st),
          ...chars('בכבוד רב,\n', st),
          ...chars('___________', st),
        ];
      case 'report':
        return [
          ...chars('כותרת הדוח\n', big),
          ...chars('תת-כותרת · תאריך\n\n', st),
          ...chars('מבוא\n', mid),
          ...chars('כתוב כאן את המבוא לדוח...\n\n', st),
          ...chars('ממצאים\n', mid),
          ...chars('כתוב כאן את הממצאים...\n\n', st),
          ...chars('סיכום\n', mid),
          ...chars('כתוב כאן את הסיכום...', st),
        ];
      case 'list':
        return [
          ...chars('כותרת הרשימה\n\n', big),
          ...chars('• פריט ראשון\n', st),
          ...chars('• פריט שני\n', st),
          ...chars('• פריט שלישי\n', st),
          ...chars('• פריט רביעי\n', st),
          ...chars('• פריט חמישי\n', st),
        ];
      default:
        return [];
    }
  }

  // Called from HomeScreen – create new doc and go to editor
  function handleNewFromHome(templateId = 'blank') {
    const tokens = getTemplateTokens(templateId);
    const d = {
      ...newDoc('Doc ' + (docs.length + 1)),
      tokens,
      dirty: tokens.length > 0,
    };
    setDocs(ds => [...ds, d]);
    setActiveDocId(d.id);
    setCursor(d.id, null);
    setAppView('editor');
  }

  // Called from HomeScreen – open saved file and go to editor
  function handleOpenFromHome(name) {
    handleOpenFile(name);
    setAppView('editor');
  }

  function requestClose(id) {
    const d = docs.find(x => x.id === id);
    if (!d) return;
    if (d.dirty) { setCloseTarget(id); setModal('close-confirm'); }
    else closeDoc(id);
  }

  function closeDoc(id) {
    setDocs(ds => {
      const next = ds.filter(d => d.id !== id);
      if (activeDocId === id) setActiveDocId(next.length > 0 ? next[next.length - 1].id : null);
      return next;
    });
    setCursors(prev => { const n = { ...prev }; delete n[id]; return n; });
    setCloseTarget(null); setModal(null);
  }

  function commitSave(name) {
    if (!activeDoc) return;
    saveFile(user, name, activeDoc.tokens, activeDoc.title);
    updateDoc(activeDocId, () => ({ savedName: name, title: name, dirty: false }));
    setModal(null);
    showToast('Saved: ' + name, 'success');
  }

  function handleOpenFile(name) {
    const already = docs.find(d => d.savedName === name);
    if (already) { setActiveDocId(already.id); setModal(null); return; }
    const data = loadFile(user, name);
    if (!data) return;
    const d = { ...newDoc(data.title || name), tokens: deserializeTokens(data.tokens), savedName: name, dirty: false };
    setDocs(ds => [...ds, d]);
    setActiveDocId(d.id);
    setCursor(d.id, null);
    setModal(null);
    showToast('Opened: ' + name, 'success');
  }

  function handleTitleChange(id, title) {
    updateDoc(id, () => ({ title, dirty: true }));
  }

  function handleLogout() {
    setSession(''); setUser(''); setDocs([]); setActiveDocId(null); setCursors({});
    setAppView('home');
  }

  if (!user) {
    return <LoginScreen onLogin={u => { setUser(u); setSession(u); setAppView('home'); }} />;
  }

  if (appView === 'home') {
    return (
      <HomeScreen
        user={user}
        onNew={handleNewFromHome}
        onOpenFile={handleOpenFromHome}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Header
        user={user}
        activeDoc={activeDoc}
        onNew={handleNew}
        onSave={() => activeDoc && setModal('save')}
        onOpen={() => setModal('open')}
        onLogout={handleLogout}
        onToggleSearch={() => setShowSearch(s => !s)}
        searchOpen={showSearch}
        onToggleKeyboard={() => setKeyboardOpen(s => !s)}
        keyboardOpen={keyboardOpen}
        onBackToHome={() => setAppView('home')}
      />

      <DisplayArea
        docs={docs}
        activeDocId={activeDocId}
        onFocus={setActiveDocId}
        onClose={requestClose}
        onTitleChange={handleTitleChange}
        cursors={cursors}
        onCursorChange={handleCursorChange}
        selections={selections}
        searchTerm={searchTerm}
      />

      {showSearch && (
        <SearchReplaceBar
          onReplace={handleReplace}
          onClose={() => { setShowSearch(false); setSearchTerm(''); }}
          onSearch={handleSearch}
          matchCount={activeDoc ? countMatches(activeDoc.tokens, searchTerm) : 0}
          disabled={!activeDoc}
        />
      )}

      <ToolBar
        style={style}
        setStyleProp={setStyleProp}
        scope={scope}
        setScope={setScope}
        onDeleteChar={handleDeleteChar}
        onDeleteWord={handleDeleteWord}
        onClearAll={handleClearAll}
        onUndo={handleUndo}
        undoCount={undoStack.length}
        disabled={!activeDoc}
      />

      {keyboardOpen && (
        <Keyboard
          lang={lang}
          setLang={setLang}
          shiftOn={shiftOn}
          setShiftOn={setShiftOn}
          onChar={addChar}
          onEnter={() => addChar('\n')}
          onDeleteChar={handleDeleteChar}
          onDeleteWord={handleDeleteWord}
          disabled={!activeDoc}
        />
      )}

      {modal === 'save' && activeDoc && (
        <SaveModal doc={activeDoc} onSave={commitSave} onClose={() => setModal(null)} />
      )}
      {modal === 'open' && (
        <FileBrowser user={user} onOpen={handleOpenFile} onClose={() => setModal(null)} />
      )}
      {modal === 'close-confirm' && (
        <CloseConfirmModal
          onDiscard={() => closeDoc(closeTarget)}
          onSaveFirst={() => { setActiveDocId(closeTarget); setModal('save'); }}
          onCancel={() => { setModal(null); setCloseTarget(null); }}
        />
      )}
      {toast && (
        <Toast key={toast.key} msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />
      )}
    </div>
  );
}
