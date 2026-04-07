import React, { useState } from 'react';
import '../styles/Key.css';

export default function Key({ label, display, wide, wider, widest, isAction, isSpecial, onClick }) {
  const [pressed, setPressed] = useState(false);

  function handleClick() {
    setPressed(true);
    setTimeout(() => setPressed(false), 120);
    onClick(label);
  }

  const cls = [
    'key',
    wide    ? 'key--wide'    : '',
    wider   ? 'key--wider'   : '',
    widest  ? 'key--widest'  : '',
    isAction  ? 'key--action'  : '',
    isSpecial ? 'key--special' : '',
    pressed   ? 'key--pressed' : '',
  ].filter(Boolean).join(' ');

  return (
    <button className={cls} onMouseDown={handleClick} tabIndex={-1}>
      {display || label}
    </button>
  );
}
