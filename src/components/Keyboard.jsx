import React from 'react';
import '../styles/Keyboard.css';
import Key from './Key';
import { LanguagesArray } from '../data/data';

export default function Keyboard({ lang, setLang, shiftOn, setShiftOn, onChar, onEnter, onDeleteChar, onDeleteWord, disabled }) {
  // Find the matching Language instance (EN_SHIFT when shift is active)
  const activeName = lang === 'EN' && shiftOn ? 'EN_SHIFT' : lang;
  const langObj = LanguagesArray.find(l => l.name === activeName) || LanguagesArray[0];
  const rows = langObj.rows;

  function handleKey(ch) {
    if (disabled) return;
    onChar(ch);
  }

  return (
    <div className={`keyboard-area ${disabled ? 'keyboard-area--disabled' : ''}`}>
      {/* Language tabs — only show the user-facing languages (not EN_SHIFT) */}
      <div className="kb-lang-row">
        <div className="kb-lang-tabs">
          {['EN', 'HE', 'EMOJI'].map(l => (
            <button
              key={l}
              className={`kb-lang-tab ${lang === l ? 'active' : ''}`}
              onClick={() => setLang(l)}
            >{l}</button>
          ))}
        </div>
        <div className="kb-mod-btns">
          {lang === 'EN' && (
            <button
              className={`kb-mod-btn ${shiftOn ? 'active' : ''}`}
              onClick={() => setShiftOn(s => !s)}
            >⇧ Shift</button>
          )}
        </div>
      </div>

      {/* Key rows */}
      <div className="kb-rows">
        {rows.map((row, ri) => (
          <div key={ri} className="kb-row">
            {row.map((ch, ci) => (
              <Key
                key={ci}
                label={ch}
                display={ch === ' ' ? 'SPACE' : ch}
                widest={ch === ' '}
                isAction={ch === ' '}
                onClick={handleKey}
              />
            ))}

            {/* Extra action keys at end of certain rows */}
            {ri === 0 && (
              <Key label="\b"  display="⌫ Del"    wider isSpecial onClick={() => !disabled && onDeleteChar()} />
            )}
            {ri === 1 && (
              <Key label="\n"  display="↵ Enter"  wider isSpecial onClick={() => !disabled && onEnter()} />
            )}
            {ri === 2 && (
              <Key label="\bw" display="Del Word" wider isSpecial onClick={() => !disabled && onDeleteWord()} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
