import React, { useState } from 'react';
import './SearchReplaceBar.css';

export default function SearchReplaceBar({ onReplace, onClose, disabled }) {
  const [search,  setSearch]  = useState('');
  const [replace, setReplace] = useState('');
  const [msg, setMsg] = useState('');

  function handleReplace() {
    if (!search) return;
    const count = onReplace(search, replace);
    setMsg(`Replaced ${count} occurrence${count !== 1 ? 's' : ''}.`);
    setTimeout(() => setMsg(''), 2500);
  }

  function onKey(e) { if (e.key === 'Enter') handleReplace(); }

  return (
    <div className="srbar">
      <div className="srbar-inner">
        <span className="srbar-label">Find</span>
        <input
          className="srbar-input"
          placeholder="search text…"
          value={search}
          onChange={e => { setSearch(e.target.value); setMsg(''); }}
          onKeyDown={onKey}
          autoFocus
        />
        <span className="srbar-label">Replace</span>
        <input
          className="srbar-input"
          placeholder="replacement…"
          value={replace}
          onChange={e => { setReplace(e.target.value); setMsg(''); }}
          onKeyDown={onKey}
        />
        <button className="srbar-btn" onClick={handleReplace} disabled={disabled || !search}>
          Replace All
        </button>
        {msg && <span className="srbar-msg">{msg}</span>}
      </div>
      <button className="srbar-close" onClick={onClose}>✕</button>
    </div>
  );
}
