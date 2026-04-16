import React from 'react';
import '../styles/DisplayArea.css';
import DocWindow from './DocWindow';

export default function DisplayArea({
  docs, activeDocId,
  onFocus, onClose, onTitleChange,
  cursors, onCursorChange,
  selections,
  searchTerm,
}) {
  if (docs.length === 0) {
    return (
      <div className="display-area display-area--empty">
        <div className="empty-state">
          <div className="empty-icon">🪶</div>
          <h2>No documents open</h2>
          <p>Click <strong>+ New</strong> to create a document,<br />or <strong>Open</strong> to load a saved file.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="display-area">
      {docs.map(doc => (
        <DocWindow
          key={doc.id}
          doc={doc}
          isActive={doc.id === activeDocId}
          onFocus={onFocus}
          onClose={onClose}
          onTitleChange={onTitleChange}
          cursorPos={cursors[doc.id] !== undefined ? cursors[doc.id] : null}
          onCursorChange={onCursorChange}
          selection={selections[doc.id] || null}
          searchTerm={searchTerm}
        />
      ))}
    </div>
  );
}
