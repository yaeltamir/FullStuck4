import { useState, useCallback, useRef } from 'react';
import Character from '../data/Character';
import Style from '../data/Style';

const MAX_UNDO = 50;

// Deep copy tokens: create new Character and Style objects
function deepCopyTokens(tokens) {
  return tokens.map(t => {
    const newStyle = new Style();
    Object.assign(newStyle, t.style);
    return new Character(t.text, newStyle);
  });
}

export function useUndoStack() {
  const [stack, setStack] = useState([]);
  const lastPoppedRef = useRef(null);

  const push = useCallback((snapshot) => {
    // Deep copy the tokens to prevent mutations from affecting stored snapshots
    const safSnapshot = { 
      ...snapshot, 
      tokens: deepCopyTokens(snapshot.tokens) 
    };
    setStack(s => [...s.slice(-MAX_UNDO + 1), safSnapshot]);
  }, []);

  const pop = useCallback(() => {
    setStack(s => {
      if (s.length === 0) {
        lastPoppedRef.current = null;
        return s;
      }
      const result = s[s.length - 1];
      lastPoppedRef.current = result;
      return s.slice(0, -1);
    });
    return lastPoppedRef.current;
  }, []);

  const clear = useCallback(() => setStack([]), []);

  return { stack, push, pop, clear, canUndo: stack.length > 0 };
}
