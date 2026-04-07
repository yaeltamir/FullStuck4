import React, { useState, useEffect } from 'react';
import '../styles/Modals.css';
import { listFiles, deleteFile } from '../utils/storage';

/* ─── BACKDROP ─── */
function Backdrop({ onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

/* ─── SAVE MODAL ─── */
export function SaveModal({ doc, onSave, onClose }) {
  const [name, setName] = useState(doc.savedName || doc.title || '');

  function handle() {
    const n = name.trim();
    if (!n) return;
    onSave(n);
  }

  return (
    <Backdrop onClose={onClose}>
      <h3 className="modal-title">Save File</h3>
      <label className="modal-label">Filename</label>
      <input
        className="modal-input"
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && handle()}
        placeholder="my-document"
        autoFocus
      />
      <div className="modal-actions">
        <button className="modal-btn" onClick={onClose}>Cancel</button>
        <button className="modal-btn modal-btn--primary" onClick={handle} disabled={!name.trim()}>
          Save
        </button>
      </div>
    </Backdrop>
  );
}

/* ─── FILE BROWSER ─── */
export function FileBrowser({ user, onOpen, onClose }) {
  const [files, setFiles]   = useState([]);
  const [selected, setSelected] = useState('');

  useEffect(() => { setFiles(listFiles(user)); }, [user]);

  function handleOpen() {
    if (!selected) return;
    onOpen(selected);
  }

  function handleDelete() {
    if (!selected) return;
    deleteFile(user, selected);
    setFiles(listFiles(user));
    setSelected('');
  }

  return (
    <Backdrop onClose={onClose}>
      <h3 className="modal-title">Open File</h3>
      {files.length === 0
        ? <p className="modal-empty">No saved files yet.<br/>Save a document first.</p>
        : (
          <div className="file-list">
            {files.map(f => (
              <div
                key={f.name}
                className={`file-item ${selected === f.name ? 'file-item--active' : ''}`}
                onClick={() => setSelected(f.name)}
                onDoubleClick={handleOpen}
              >
                <div className="file-item-name">{f.name}</div>
                <div className="file-item-meta">
                  <span>{f.charCount} chars</span>
                  <span>{f.saved}</span>
                </div>
              </div>
            ))}
          </div>
        )
      }
      <div className="modal-actions">
        {selected && (
          <button className="modal-btn modal-btn--danger" onClick={handleDelete}>
            Delete
          </button>
        )}
        <button className="modal-btn" onClick={onClose}>Cancel</button>
        <button
          className="modal-btn modal-btn--primary"
          onClick={handleOpen}
          disabled={!selected}
        >Open</button>
      </div>
    </Backdrop>
  );
}

/* ─── CLOSE CONFIRM ─── */
export function CloseConfirmModal({ onDiscard, onSaveFirst, onCancel }) {
  return (
    <Backdrop onClose={onCancel}>
      <h3 className="modal-title">Unsaved Changes</h3>
      <p className="modal-body">This document has unsaved changes. What would you like to do?</p>
      <div className="modal-actions">
        <button className="modal-btn" onClick={onCancel}>Keep Editing</button>
        <button className="modal-btn modal-btn--danger" onClick={onDiscard}>Discard</button>
        <button className="modal-btn modal-btn--primary" onClick={onSaveFirst}>Save First</button>
      </div>
    </Backdrop>
  );
}

/* ─── TOAST ─── */
export function Toast({ msg, type, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className={`toast toast--${type || 'info'}`}>{msg}</div>
  );
}
