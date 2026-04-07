import React, { useState } from 'react';
import '../styles/SearchReplaceBar.css';

export default function SearchReplaceBar({ onReplace, onClose, onSearch, matchCount, disabled }) {
  const [search,  setSearch]  = useState('');
  const [replace, setReplace] = useState('');
  const [msg, setMsg] = useState('');

  function handleSearchChange(val) {
    setSearch(val);
    setMsg('');
    if (onSearch) onSearch(val);
  }

  function handleReplace() {
    if (!search) return;
    const count = onReplace(search, replace);
    // Clear highlights after replace
    if (onSearch) onSearch('');
    setSearch('');
    setMsg(`Replaced ${count} occurrence${count !== 1 ? 's' : ''}.`);
    setTimeout(() => setMsg(''), 2500);
  }

  function handleClose() {
    if (onSearch) onSearch('');
    onClose();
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
          onChange={e => handleSearchChange(e.target.value)}
          onKeyDown={onKey}
          autoFocus
        />
        {search && matchCount !== undefined && (
          <span className={`srbar-count ${matchCount === 0 ? 'srbar-count--none' : ''}`}>
            {matchCount} match{matchCount !== 1 ? 'es' : ''}
          </span>
        )}
        <span className="srbar-label">Replace</span>
        <input
          className="srbar-input"
          placeholder="replacement…"
          value={replace}
          onChange={e => { setReplace(e.target.value); setMsg(''); }}
          onKeyDown={onKey}
        />
        <button className="srbar-btn" onClick={handleReplace} disabled={disabled || !search || matchCount === 0}>
          Replace All
        </button>
        {msg && <span className="srbar-msg">{msg}</span>}
      </div>
      <button className="srbar-close" onClick={handleClose}>✕</button>
    </div>
  );
}
