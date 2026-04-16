import React, { useRef, useEffect } from 'react';
import '../styles/DocWindow.css';
import { findMatchIndices } from '../utils/textModel';

// Determine text direction based on first strong character in the document
function getDocDirection(tokens) {
  const text = tokens.map(t => t.text).join('');
  for (const ch of text) {
    if (/[\u0590-\u05FF\uFB1D-\uFB4F]/.test(ch)) return 'rtl';
    if (/[a-zA-Z]/.test(ch)) return 'ltr';
  }
  return 'ltr';
}

export default function DocWindow({
  doc,
  isActive,
  onFocus,
  onClose,
  onTitleChange,
  cursorPos,       // index into tokens (null = end)
  onCursorChange,  // (docId, pos, isShiftClick) => void
  selection,       // [startIdx, endIdx] or null
  searchTerm,
}) {
  const contentRef = useRef(null);
  const dir = getDocDirection(doc.tokens);

  // ── Render tokens as styled spans ──
  function buildContent() {
    if (doc.tokens.length === 0) return null;
    const matchIndices = searchTerm ? findMatchIndices(doc.tokens, searchTerm) : new Set();
    const selectionSet = selection ? new Set(Array.from({ length: selection[1] - selection[0] + 1 }, (_, i) => selection[0] + i)) : new Set();

    return doc.tokens.map((t, i) => {
      const isMatch  = matchIndices.has(i);
      const isCursor = isActive && cursorPos === i;
      const isSelected = selectionSet.has(i);

      // t.style is a Style instance with CSS-ready property names —
      // spread it directly and layer UI decorations on top
      return (
        <span
          key={i}
          data-idx={i}
          style={{
            ...t.style,
            cursor: 'text',
            background:   isSelected ? 'rgba(100, 180, 255, 0.3)'    : isMatch  ? 'rgba(255, 200, 0, 0.45)'      : undefined,
            borderRadius: isMatch  ? '2px'                           : undefined,
            outline:      isCursor ? '1px solid rgba(45,125,70,0.5)' : undefined,
            borderLeft:   (isCursor && dir === 'ltr') ? '2px solid #2d7d46' : undefined,
            borderRight:  (isCursor && dir === 'rtl') ? '2px solid #2d7d46' : undefined,
          }}
          onClick={e => {
            console.log('Token click: i=' + i + ', shiftKey=' + e.shiftKey + ', ctrlKey=' + e.ctrlKey);
            e.stopPropagation();
            onFocus(doc.id);
            onCursorChange(doc.id, i, e.shiftKey);
          }}
        >
          {t.text}
        </span>
      );
    });
  }

  // Click on empty area → move cursor to end
  function handleContentClick(e) {
    console.log('handleContentClick: target=' + e.target.tagName + ', contentRef=' + (e.target === contentRef.current ? 'YES' : 'NO'));
    onFocus(doc.id);
    if (e.target === contentRef.current) {
      console.log('Clicking empty area - moving to end');
      onCursorChange(doc.id, null, e.shiftKey);
    }
  }

  // Auto-scroll to bottom when cursor is at end
  useEffect(() => {
    if (isActive && cursorPos === null && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [doc.tokens.length, isActive, cursorPos]);

  const charCount = doc.tokens.length;
  const wordCount = doc.tokens.map(t => t.text).join('').trim().split(/\s+/).filter(Boolean).length;
  const effectiveCursor = cursorPos === null ? doc.tokens.length : cursorPos;

  return (
    <div
      className={`doc-window ${isActive ? 'doc-window--active' : ''}`}
      onClick={() => onFocus(doc.id)}
    >
      {/* Title bar */}
      <div className="doc-titlebar">
        <div className="doc-titlebar-left">
          {doc.dirty && <span className="doc-dirty-dot" title="Unsaved changes" />}
          <input
            className="doc-title-input"
            value={doc.title}
            onChange={e => onTitleChange(doc.id, e.target.value)}
            onClick={e => { e.stopPropagation(); onFocus(doc.id); }}
            placeholder="Untitled"
          />
        </div>
        <div className="doc-titlebar-right">
          <button
            className="doc-win-btn doc-win-btn--close"
            onClick={e => { e.stopPropagation(); onClose(doc.id); }}
            title="Close"
          >✕</button>
        </div>
      </div>

      {/* Content area */}
      <div
        ref={contentRef}
        className={`doc-content ${doc.tokens.length === 0 ? 'doc-content--empty' : ''}`}
        data-placeholder={dir === 'rtl' ? '...התחל להקליד' : 'Start typing…'}
        dir={dir}
        onClick={handleContentClick}
        style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }}
      >
        {buildContent()}
        {/* Blinking cursor at end of document when active */}
        {isActive && (
          <span
            className="doc-cursor"
            onClick={e => { e.stopPropagation(); onCursorChange(doc.id, null); }}
          />
        )}
      </div>

      {/* Footer */}
      <div className="doc-footer">
        <span>{charCount} chars · {wordCount} words</span>
        <span className="doc-cursor-pos" title="Cursor position">
          {isActive ? `pos ${effectiveCursor}/${charCount}` : ''}
        </span>
        <span className={`doc-save-state ${doc.dirty ? 'dirty' : 'saved'}`}>
          {doc.dirty ? '● unsaved' : doc.savedName ? '✓ saved' : 'new'}
        </span>
      </div>
    </div>
  );
}
