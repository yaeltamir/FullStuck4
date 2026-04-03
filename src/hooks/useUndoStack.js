import { useState, useCallback } from 'react';

const MAX_UNDO = 50;

export function useUndoStack() {
  const [stack, setStack] = useState([]);

  const push = useCallback((snapshot) => {
    setStack(s => [...s.slice(-MAX_UNDO + 1), snapshot]);
  }, []);

  const pop = useCallback(() => {
    let result = null;
    setStack(s => {
      if (s.length === 0) return s;
      result = s[s.length - 1];
      return s.slice(0, -1);
    });
    return result;
  }, []);

  const clear = useCallback(() => setStack([]), []);

  return { stack, push, pop, clear, canUndo: stack.length > 0 };
}
