import Character from '../data/Character';
import Style     from '../data/Style';

// ─── RE-EXPORT CONSTRUCTORS (for convenience) ───
export { default as Character } from '../data/Character';
export { default as Style     } from '../data/Style';
export { default as Language  } from '../data/Language';

// ─── DEFAULT STYLE ───
export function defaultStyle() {
  return new Style();
}

// ─── TOKEN FACTORY ───
// Wraps the Character constructor so call-sites stay the same
export function makeToken(text, style) {
  return new Character(text, style);
}

// ─── DESERIALIZE tokens loaded from localStorage ───
// localStorage stores plain JSON; this restores proper Character/Style instances
export function deserializeTokens(rawTokens) {
  return (rawTokens || []).map(t => {
    const s = new Style();
    if (t.style) Object.assign(s, t.style);
    return new Character(t.text, s);
  });
}

// ─── DOCUMENT FACTORY ───
let _docId = 0;
export function newDoc(title = 'Untitled') {
  return { id: ++_docId, title, tokens: [], savedName: null, dirty: false };
}

// ─── STYLE UTILITIES ───

// Apply a single style property to every token in the array
export function applyStyleToAll(tokens, prop, val) {
  return tokens.map(t => {
    const s = new Style();
    Object.assign(s, t.style);
    s[prop] = val;
    return new Character(t.text, s);
  });
}

// Apply a single style property to tokens from cursor position forward
export function applyStyleFromCursor(tokens, cursor, prop, val) {
  return tokens.map((t, i) => {
    if (i < cursor) return t;
    const s = new Style();
    Object.assign(s, t.style);
    s[prop] = val;
    return new Character(t.text, s);
  });
}

// Apply a single style property to selected tokens [start, end] inclusive
export function applyStyleToSelection(tokens, start, end, prop, val) {
  return tokens.map((t, i) => {
    if (i < start || i > end) return t;
    const s = new Style();
    Object.assign(s, t.style);
    s[prop] = val;
    return new Character(t.text, s);
  });
}

// ─── SEARCH UTILITIES ───

// Returns a Set of token indices that are part of any match for searchTerm
export function findMatchIndices(tokens, searchTerm) {
  if (!searchTerm) return new Set();
  const text = tokens.map(t => t.text).join('');
  const indices = new Set();
  let idx = 0;
  while (true) {
    const pos = text.indexOf(searchTerm, idx);
    if (pos === -1) break;
    for (let i = pos; i < pos + searchTerm.length; i++) indices.add(i);
    idx = pos + 1;
  }
  return indices;
}

// Count how many times searchTerm appears in the token array
export function countMatches(tokens, searchTerm) {
  if (!searchTerm) return 0;
  const text = tokens.map(t => t.text).join('');
  let count = 0, idx = 0;
  while (true) {
    const pos = text.indexOf(searchTerm, idx);
    if (pos === -1) break;
    count++;
    idx = pos + 1;
  }
  return count;
}

// Replace all occurrences of search with replace (character-level)
export function searchReplace(tokens, search, replace) {
  if (!search) return tokens;
  return tokens.map(t => new Character(t.text.replaceAll(search, replace), t.style));
}
