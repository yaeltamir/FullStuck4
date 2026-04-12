import Language from './Language';

export const FONTS = [
  { label: 'Default',   value: 'inherit' },
  { label: 'Serif',     value: "'Lora', serif" },
  { label: 'Mono',      value: "'JetBrains Mono', monospace" },
  { label: 'Georgia',   value: 'Georgia, serif' },
  { label: 'Courier',   value: "'Courier New', monospace" },
  { label: 'Impact',    value: 'Impact, sans-serif' },
  { label: 'Comic',     value: "'Comic Sans MS', cursive" },
  { label: 'Trebuchet', value: "'Trebuchet MS', sans-serif" },
];

export const SIZES = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 56, 64];

export const COLORS = [
  { hex: '#000000', label: 'Black'  },
  { hex: '#f0ede6', label: 'White'  },
  { hex: '#e8c547', label: 'Gold'   },
  { hex: '#5ab87a', label: 'Green'  },
  { hex: '#60a5e8', label: 'Blue'   },
  { hex: '#e05c5c', label: 'Red'    },
  { hex: '#a87de8', label: 'Purple' },
  { hex: '#e8845a', label: 'Orange' },
  { hex: '#e86aab', label: 'Pink'   },
  { hex: '#5ae8e0', label: 'Cyan'   },
  { hex: '#888480', label: 'Gray'   },
];

export const LanguagesArray = [
  new Language('EN', [
    ['`','1','2','3','4','5','6','7','8','9','0','-','='],
    ['q','w','e','r','t','y','u','i','o','p','[',']','\\'],
    ['a','s','d','f','g','h','j','k','l',';',"'"],
    ['z','x','c','v','b','n','m',',','.','/',' '],
  ], 'ltr'),
  new Language('EN_SHIFT', [
    ['~','!','@','#','$','%','^','&','*','(',')','_','+'],
    ['Q','W','E','R','T','Y','U','I','O','P','{','}','|'],
    ['A','S','D','F','G','H','J','K','L',':','"'],
    ['Z','X','C','V','B','N','M','<','>','?',' '],
  ], 'ltr'),
  new Language('HE', [
    ['1','2','3','4','5','6','7','8','9','0','-','='],
    ['/','\'','ק','ר','א','ט','ו','ן','ם','פ','[',']'],
    ['ש','ד','ג','כ','ע','י','ח','ל','ך','ף',','],
    ['ז','ס','ב','ה','נ','מ','צ','ת','ץ','.',' '],
  ], 'rtl'),
  new Language('EMOJI', [
    ['😀','😂','🥰','😎','🤔','😢','😡','🥳','😴','🤩'],
    ['❤️','🔥','⭐','✅','❌','💡','🎯','🚀','💪','👍'],
    ['🌍','🌙','☀️','🌈','🍕','🎵','🎮','📚','💻','🏆'],
    ['🐱','🐶','🦁','🐸','🦋','🌸','🍀','🌊','⚡','🎉'],
  ], 'ltr'),
];
