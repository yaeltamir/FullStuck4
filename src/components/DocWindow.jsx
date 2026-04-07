import React, { useRef, useEffect, useCallback } from 'react';
import '../styles/DocWindow.css';
import { findMatchIndices } from '../utils/textModel';

// Detect if a string contains Hebrew characters
function isHebrew(text) {
  return /[\u0590-\u05FF\uFB1D-\uFB4F]/.test(text);
}

// Determine text direction based on first strong character in doc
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
  // cursor state lifted to App
  cursorPos,       // index into tokens (null = end)
  onCursorChange,  // (docId, pos) => void
  // needed so App can insert/delete at cursor
  onContentClick,  // (docId) => void
  searchTerm,      // highlight matches
}) {
  const contentRef = useRef(null);
  const dir = getDocDirection(doc.tokens);

  // ── Render tokens as styled spans ──
  // Each span gets data-idx so click → cursor position mapping works
  function buildContent() {
    if (doc.tokens.length === 0) return null;
    const matchIndices = searchTerm ? findMatchIndices(doc.tokens, searchTerm) : new Set();

    return doc.tokens.map((t, i) => {
      const isMatch = matchIndices.has(i);
      const st = {
        fontFamily: t.font === 'inherit' ? undefined : t.font,
        fontSize: t.size + 'px',
        color: t.color,
        fontWeight: t.bold ? 'bold' : 'normal',
        fontStyle: t.italic ? 'italic' : 'normal',
        cursor: 'text',
        // search highlight
        background: isMatch ? 'rgba(255, 200, 0, 0.45)' : undefined,
        borderRadius: isMatch ? '2px' : undefined,
        // highlight token after cursor position
        outline: (isActive && cursorPos === i) ? '1px solid rgba(45,125,70,0.5)' : undefined,
        borderLeft: (isActive && cursorPos === i && dir === 'ltr') ? '2px solid #2d7d46' : undefined,
        borderRight: (isActive && cursorPos === i && dir === 'rtl') ? '2px solid #2d7d46' : undefined,
      };
      return (
        <span
          key={i}
          data-idx={i}
          style={st}
          onClick={e => {
            e.stopPropagation();
            onFocus(doc.id);
            onCursorChange(doc.id, i);
          }}
        >
          {t.text}
        </span>
      );
    });
  }

  // Click on empty area → cursor at end
  function handleContentClick(e) {
    onFocus(doc.id);
    if (e.target === contentRef.current) {
      onCursorChange(doc.id, null); // null = end
    }
  }

  // Auto-scroll: when cursor is at end, scroll to bottom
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
        {/* Blinking cursor shown at end when active and cursorPos=null */}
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
