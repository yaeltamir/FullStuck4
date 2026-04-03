import React from 'react';
import './Header.css';
import { QuillLogoInline } from './QuillLogo';

export default function Header({
  user, activeDoc,
  onNew, onSave, onOpen, onLogout,
  onToggleSearch, searchOpen,
  onToggleKeyboard, keyboardOpen,
}) {
  return (
    <header className="app-header">
      <div className="hdr-brand">
        <QuillLogoInline />
        <span className="hdr-sep" />
        <span className="hdr-title">Visual Text Editor</span>
      </div>

      <nav className="hdr-nav">
        <button className="hbtn accent" onClick={onNew}>
          <span className="hbtn-icon">+</span> New
        </button>
        <button className="hbtn" onClick={onSave} disabled={!activeDoc}>Save</button>
        <button className="hbtn" onClick={onOpen}>Open</button>
        <button className={`hbtn ${searchOpen ? 'hbtn-active' : ''}`} onClick={onToggleSearch}>
          Search & Replace
        </button>
        <button
          className={`hbtn hbtn-keyboard ${keyboardOpen ? 'hbtn-active' : ''}`}
          onClick={onToggleKeyboard}
        >
          🪶 מקלדת צפה
        </button>
      </nav>

      <div className="hdr-user">
        <div className="user-pill">
          <span className="user-dot" />
          <span className="user-name">{user}</span>
        </div>
        <button className="hbtn hbtn-ghost" onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}
