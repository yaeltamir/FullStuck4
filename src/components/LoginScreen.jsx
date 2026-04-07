import React, { useState } from 'react';
import '../styles/LoginScreen.css';
import { authenticate, registerUser, setSession } from '../utils/storage';
import { QuillLogoFull } from './QuillLogo';

export default function LoginScreen({ onLogin }) {
  const [mode,     setMode]     = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [shake,    setShake]    = useState(false);

  function triggerShake() {
    setShake(true); setTimeout(() => setShake(false), 500);
  }

  function handle() {
    const u = username.trim();
    if (!u || !password) { setError('Please fill in all fields.'); triggerShake(); return; }
    if (mode === 'login') {
      if (!authenticate(u, password)) { setError('Invalid username or password.'); triggerShake(); return; }
      setSession(u); onLogin(u);
    } else {
      if (u.length < 2) { setError('Username must be at least 2 characters.'); triggerShake(); return; }
      if (password.length < 3) { setError('Password must be at least 3 characters.'); triggerShake(); return; }
      if (!registerUser(u, password)) { setError('Username already taken.'); triggerShake(); return; }
      setSession(u); onLogin(u);
    }
  }

  return (
    <div className="ls-backdrop">
      {/* Notebook lines background */}
      <div className="ls-lines" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="ls-line" style={{ top: `${5 + i * 5}%` }} />
        ))}
        <div className="ls-margin-line" />
      </div>

      <div className={`ls-box ${shake ? 'ls-shake' : ''}`}>
        {/* Big animated logo */}
        <div className="ls-logo-area">
          <QuillLogoFull featherSize={72} textSize={64} />
        </div>

        <div className="ls-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign In</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>Register</button>
        </div>

        {error && <div className="ls-error">{error}</div>}

        <div className="ls-field">
          <label>Username</label>
          <input autoFocus placeholder="your_name" value={username}
            onChange={e => { setUsername(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>
        <div className="ls-field">
          <label>Password</label>
          <input type="password" placeholder="••••••••" value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>

        <button className="ls-submit" onClick={handle}>
          {mode === 'login' ? 'Enter Workspace' : 'Create Account'}
        </button>

        <p className="ls-hint">
          {mode === 'login' ? 'First time? ' : 'Have an account? '}
          <span onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account →' : 'Sign in →'}
          </span>
        </p>
      </div>
    </div>
  );
}
