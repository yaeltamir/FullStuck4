import React from 'react';
import '../styles/ToolBar.css';
import { FONTS, SIZES, COLORS } from '../data/data';

export default function ToolBar({ style, setStyleProp, scope, setScope, onDeleteChar, onDeleteWord, onClearAll, onUndo, undoCount, disabled }) {

  return (
    <div className="toolbar">
      {/* Font */}
      <div className="tb-group">
        <span className="tb-label">Font</span>
        <select
          className="tb-select"
          value={style.fontFamily}
          onChange={e => setStyleProp('fontFamily', e.target.value)}
          disabled={disabled}
        >
          {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </div>

      {/* Size */}
      <div className="tb-group">
        <span className="tb-label">Size</span>
        <select
          className="tb-select tb-select--sm"
          value={style.fontSize}
          onChange={e => setStyleProp('fontSize', Number(e.target.value))}
          disabled={disabled}
        >
          {SIZES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="tb-sep" />

      {/* Bold */}
      <button
        className={`tb-btn ${style.fontWeight === 'bold' ? 'tb-btn--active' : ''}`}
        onClick={() => setStyleProp('fontWeight', style.fontWeight === 'bold' ? 'normal' : 'bold')}
        disabled={disabled}
        title="Bold"
      ><b>B</b></button>

      {/* Italic */}
      <button
        className={`tb-btn ${style.fontStyle === 'italic' ? 'tb-btn--active' : ''}`}
        onClick={() => setStyleProp('fontStyle', style.fontStyle === 'italic' ? 'normal' : 'italic')}
        disabled={disabled}
        title="Italic"
      ><i>I</i></button>

      <div className="tb-sep" />

      {/* Colors */}
      <div className="tb-group">
        <span className="tb-label">Color</span>
        <div className="tb-colors">
          {COLORS.map(c => (
            <div
              key={c.hex}
              className={`color-swatch ${style.color === c.hex ? 'color-swatch--active' : ''}`}
              style={{ background: c.hex }}
              title={c.label}
              onClick={() => !disabled && setStyleProp('color', c.hex)}
            />
          ))}
        </div>
      </div>

      <div className="tb-sep" />

      {/* Scope toggle */}
      <div className="tb-group">
        <span className="tb-label">Scope</span>
        <div className="tb-scope">
          <button
            className={scope === 'forward' ? 'active' : ''}
            onClick={() => setScope('forward')}
            disabled={disabled}
          >From here</button>
          <button
            className={scope === 'all' ? 'active' : ''}
            onClick={() => setScope('all')}
            disabled={disabled}
          >All text</button>
        </div>
      </div>

      <div className="tb-sep" />

      {/* Delete actions */}
      <button className="tb-btn tb-btn--danger" onClick={onDeleteChar} disabled={disabled} title="Delete character (⌫)">⌫</button>
      <button className="tb-btn tb-btn--danger" onClick={onDeleteWord} disabled={disabled} title="Delete word">⌦W</button>
      <button className="tb-btn tb-btn--danger" onClick={onClearAll}   disabled={disabled} title="Clear all">✕ All</button>

      <div className="tb-sep" />

      <button
        className="tb-btn"
        onClick={onUndo}
        disabled={disabled || undoCount === 0}
        title="Undo"
      >
        ↩ Undo
        {undoCount > 0 && <span className="tb-badge">{undoCount}</span>}
      </button>
    </div>
  );
}
