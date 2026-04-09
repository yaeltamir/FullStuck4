import React, { useState, useEffect } from 'react';
import '../styles/HomeScreen.css';
import { listFiles } from '../utils/storage';
import { QuillLogoInline } from './QuillLogo';
import { FileBrowser } from './Modals';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 5)  return 'לילה טוב';
  if (h < 12) return 'בוקר טוב';
  if (h < 17) return 'צהריים טובים';
  return 'ערב טוב';
}

function getInitials(name) {
  return name.slice(0, 2).toUpperCase();
}

/* ── Template definitions ── */
const TEMPLATES = [
  {
    id: 'blank',
    label: 'מסמך ריק',
    preview: (
      <div className="hs-preview-lines">
        <div className="hs-preview-line long"   style={{ background: '#d1cdc8' }} />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line medium" style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line short"  style={{ background: '#e8e4e0' }} />
      </div>
    ),
  },
  {
    id: 'letter',
    label: 'מכתב',
    preview: (
      <div className="hs-preview-lines">
        <div className="hs-preview-line short"  style={{ background: '#c5bfb8', alignSelf: 'flex-end' }} />
        <div className="hs-preview-line short"  style={{ background: '#c5bfb8', alignSelf: 'flex-end' }} />
        <div className="hs-preview-gap" />
        <div className="hs-preview-line medium" style={{ background: '#d1cdc8' }} />
        <div className="hs-preview-gap" />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line medium" style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-gap" />
        <div className="hs-preview-line short"  style={{ background: '#c5bfb8' }} />
      </div>
    ),
  },
  {
    id: 'report',
    label: 'דוח',
    preview: (
      <div className="hs-preview-lines">
        <div className="hs-preview-line title-block" />
        <div className="hs-preview-line subtitle-block" />
        <div className="hs-preview-gap" />
        <div className="hs-preview-line section-header" />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-line long"   style={{ background: '#e8e4e0' }} />
        <div className="hs-preview-gap" />
        <div className="hs-preview-line section-header" />
        <div className="hs-preview-line medium" style={{ background: '#e8e4e0' }} />
      </div>
    ),
  },
  {
    id: 'list',
    label: 'רשימה',
    preview: (
      <div className="hs-preview-lines">
        <div className="hs-preview-line title-block" />
        <div className="hs-preview-gap" />
        {[0,1,2,3].map(i => (
          <div key={i} className="hs-preview-bullet-row">
            <div className="hs-preview-bullet" />
            <div className="hs-preview-line" style={{ background: '#e8e4e0', flex: 1, height: 7 }} />
          </div>
        ))}
      </div>
    ),
  },
];

export default function HomeScreen({ user, onNew, onOpenFile, onLogout }) {
  const [files, setFiles] = useState([]);
  const [showBrowser, setShowBrowser] = useState(false);

  useEffect(() => {
    setFiles(listFiles(user));
  }, [user]);

  return (
    <div className="hs-root">

      {/* ── Left Sidebar ── */}
      <aside className="hs-sidebar">
        <div className="hs-sidebar-logo">
          <QuillLogoInline />
        </div>

        <nav className="hs-nav">
          <button className="hs-nav-item active">
            <span className="hs-nav-icon">🏠</span>
            <span className="hs-nav-label">בית</span>
          </button>

          <button className="hs-nav-item" onClick={onNew}>
            <span className="hs-nav-icon">✦</span>
            <span className="hs-nav-label">חדש</span>
          </button>

          <button
            className="hs-nav-item"
            onClick={() => setShowBrowser(true)}
            disabled={files.length === 0}
          >
            <span className="hs-nav-icon">📂</span>
            <span className="hs-nav-label">פתח</span>
          </button>
        </nav>

        {/* Sidebar stats block */}
        <div className="hs-sidebar-stats">
          <div className="hs-stat-label">סביבת העבודה שלי</div>
          <div className="hs-stat-row">
            <span className="hs-stat-val">{files.length}</span>
            <span className="hs-stat-desc">מסמכים שמורים</span>
          </div>
        </div>

        {/* Sidebar recent mini-list */}
        {files.length > 0 && (
          <div className="hs-sidebar-recent">
            <div className="hs-sidebar-recent-title">אחרונים</div>
            {files.slice(0, 3).map(f => (
              <button
                key={f.name}
                className="hs-sidebar-recent-item"
                onClick={() => onOpenFile(f.name)}
                title={f.name}
              >
                <span className="hs-sidebar-recent-dot" />
                <span className="hs-sidebar-recent-name">{f.name}</span>
              </button>
            ))}
          </div>
        )}

        <div className="hs-sidebar-footer">
          <button className="hs-logout-btn" onClick={onLogout}>
            יציאה
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="hs-main">

        {/* Top bar */}
        <div className="hs-topbar">
          <div className="hs-greeting">
            <span className="hs-greeting-sub">{getGreeting()},</span>
            <span className="hs-greeting-name">{user}</span>
          </div>
          <div className="hs-user-pill">
            <div className="hs-avatar">{getInitials(user)}</div>
            <span className="hs-username">{user}</span>
          </div>
        </div>

        <div className="hs-content">

          {/* Templates */}
          <section className="hs-section">
            <h2 className="hs-section-title">חדש</h2>
            <div className="hs-templates">
              {TEMPLATES.map(tpl => (
                <button key={tpl.id} className="hs-template-card" onClick={() => onNew(tpl.id)}>
                  <div className="hs-template-preview">
                    {tpl.preview}
                  </div>
                  <span className="hs-template-label">{tpl.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Documents */}
          <section className="hs-section">
            <h2 className="hs-section-title">מסמכים אחרונים</h2>

            {files.length === 0 ? (
              <div className="hs-empty-state">
                <span className="hs-empty-state-icon">📄</span>
                <span>אין מסמכים שמורים עדיין</span>
                <span style={{ fontSize: 11, color: 'var(--hs-text-muted)' }}>
                  צור מסמך חדש ושמור אותו כדי שיופיע כאן
                </span>
              </div>
            ) : (
              <div className="hs-recent-table">
                <div className="hs-recent-head">
                  <span>שם</span>
                  <span>נשמר לאחרונה</span>
                </div>
                {files.map(f => (
                  <button
                    key={f.name}
                    className="hs-recent-item"
                    onClick={() => onOpenFile(f.name)}
                  >
                    <div className="hs-recent-doc-icon">📄</div>
                    <span className="hs-recent-name">{f.name}</span>
                    <span className="hs-recent-date">{f.saved}</span>
                    <span className="hs-recent-arrow">›</span>
                  </button>
                ))}
              </div>
            )}
          </section>

        </div>
      </main>
      {showBrowser && (
        <FileBrowser
          user={user}
          onOpen={name => { setShowBrowser(false); onOpenFile(name); }}
          onClose={() => setShowBrowser(false)}
        />
      )}
    </div>
  );
}
