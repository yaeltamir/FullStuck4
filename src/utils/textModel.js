// ─── TOKEN & DOCUMENT MODEL ───

export function defaultStyle() {
  return { font: 'inherit', size: 16, color: '#000000', bold: false, italic: false };
}

export function makeToken(text, style) {
  return { text, ...style };
}

let _docId = 0;
export function newDoc(title = 'Untitled') {
  return { id: ++_docId, title, tokens: [], savedName: null, dirty: false };
}

// Given tokens array, apply a style property to all tokens
export function applyStyleToAll(tokens, prop, val) {
  return tokens.map(t => ({ ...t, [prop]: val }));
}

// Delete last character token
export function deleteLastChar(tokens) {
  return tokens.slice(0, -1);
}

// Delete last word (tokens whose text is a character, grouped by word boundary)
export function deleteLastWord(tokens) {
  const arr = [...tokens];
  // strip trailing spaces
  while (arr.length && arr[arr.length - 1].text === ' ') arr.pop();
  // strip trailing word chars
  while (arr.length && arr[arr.length - 1].text !== ' ' && arr[arr.length - 1].text !== '\n') arr.pop();
  return arr;
}

// Find all token indices that are part of a match for searchTerm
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

// Count occurrences of searchTerm in tokens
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

// Search & replace character-level
export function searchReplace(tokens, search, replace) {
  if (!search) return tokens;
  return tokens.map(t => ({ ...t, text: t.text.replaceAll(search, replace) }));
}

export const FONTS = [
  { label: 'Default', value: 'inherit' },
  { label: 'Serif', value: "'Lora', serif" },
  { label: 'Mono', value: "'JetBrains Mono', monospace" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Courier', value: "'Courier New', monospace" },
  { label: 'Impact', value: 'Impact, sans-serif' },
  { label: 'Comic', value: "'Comic Sans MS', cursive" },
  { label: 'Trebuchet', value: "'Trebuchet MS', sans-serif" },
];

export const SIZES = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 56, 64];

export const COLORS = [
  { hex: '#000000', label: 'Black' },
  { hex: '#f0ede6', label: 'White' },
  { hex: '#e8c547', label: 'Gold' },
  { hex: '#5ab87a', label: 'Green' },
  { hex: '#60a5e8', label: 'Blue' },
  { hex: '#e05c5c', label: 'Red' },
  { hex: '#a87de8', label: 'Purple' },
  { hex: '#e8845a', label: 'Orange' },
  { hex: '#e86aab', label: 'Pink' },
  { hex: '#5ae8e0', label: 'Cyan' },
  { hex: '#888480', label: 'Gray' },
];

// ─── KEYBOARD LAYOUTS ───
export const KEYBOARDS = {
  EN: [
    ['`','1','2','3','4','5','6','7','8','9','0','-','='],
    ['q','w','e','r','t','y','u','i','o','p','[',']','\\'],
    ['a','s','d','f','g','h','j','k','l',';',"'"],
    ['z','x','c','v','b','n','m',',','.','/', ' '],
  ],
  EN_SHIFT: [
    ['~','!','@','#','$','%','^','&','*','(',')','_','+'],
    ['Q','W','E','R','T','Y','U','I','O','P','{','}','|'],
    ['A','S','D','F','G','H','J','K','L',':','"'],
    ['Z','X','C','V','B','N','M','<','>','?', ' '],
  ],
  HE: [
    ['1','2','3','4','5','6','7','8','9','0','-','='],
    ['/','\'','ק','ר','א','ט','ו','ן','ם','פ','[',']'],
    ['ש','ד','ג','כ','ע','י','ח','ל','ך','ף',','],
    ['ז','ס','ב','ה','נ','מ','צ','ת','ץ','.',' '],
  ],
  EMOJI: [
    ['😀','😂','🥰','😎','🤔','😢','😡','🥳','😴','🤩'],
    ['❤️','🔥','⭐','✅','❌','💡','🎯','🚀','💪','👍'],
    ['🌍','🌙','☀️','🌈','🍕','🎵','🎮','📚','💻','🏆'],
    ['🐱','🐶','🦁','🐸','🦋','🌸','🍀','🌊','⚡','🎉'],
  ],
};
