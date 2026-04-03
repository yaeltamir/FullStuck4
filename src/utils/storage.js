// ─── STORAGE UTILITIES ───
export const LS_PREFIX = 'vte_';
export const LS_USERS  = 'vte_users';
export const LS_SESSION = 'vte_session';

export function loadUsers() {
  try { return JSON.parse(localStorage.getItem(LS_USERS) || '{}'); }
  catch { return {}; }
}
export function saveUsers(u) { localStorage.setItem(LS_USERS, JSON.stringify(u)); }
export function getSession() {
  const u = localStorage.getItem(LS_SESSION) || '';
  if (!u) return '';
  const users = loadUsers();
  if (!users[u]) { localStorage.removeItem(LS_SESSION); return ''; }
  return u;
}
export function setSession(u) {
  if (u) localStorage.setItem(LS_SESSION, u);
  else localStorage.removeItem(LS_SESSION);
}

function userKey(user, name) { return `${LS_PREFIX}${user}__${name}`; }

export function listFiles(user) {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    const pfx = `${LS_PREFIX}${user}__`;
    if (k && k.startsWith(pfx)) {
      const name = k.slice(pfx.length);
      try {
        const d = JSON.parse(localStorage.getItem(k));
        out.push({ name, saved: d.saved || '', charCount: (d.tokens || []).length });
      } catch {}
    }
  }
  return out.sort((a, b) => b.saved.localeCompare(a.saved));
}

export function saveFile(user, name, tokens, title) {
  localStorage.setItem(
    userKey(user, name),
    JSON.stringify({ tokens, title, saved: new Date().toLocaleString() })
  );
}

export function loadFile(user, name) {
  try { return JSON.parse(localStorage.getItem(userKey(user, name))); }
  catch { return null; }
}

export function deleteFile(user, name) {
  localStorage.removeItem(userKey(user, name));
}

export function authenticate(username, password) {
  const users = loadUsers();
  return users[username] === password;
}

export function registerUser(username, password) {
  const users = loadUsers();
  if (users[username]) return false;
  users[username] = password;
  saveUsers(users);
  return true;
}
