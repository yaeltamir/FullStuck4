# Visual Text Editor (VTE)
## Full-Stack Web Development — Project 4, Phase A–D

A React-based visual text editor with on-screen keyboard, rich styling, file management via localStorage, multi-document support, and a basic multi-user system.

---

## Quick Start

```bash
cd visual-text-editor
npm install
npm start
```

Then open http://localhost:3000

---

## Project Structure

```
src/
├── index.js              # Entry point
├── index.css             # Global CSS variables & reset
├── App.js                # Root component — all state lives here
│
├── utils/
│   ├── storage.js        # localStorage: users, sessions, file CRUD
│   └── textModel.js      # Token model, keyboard layouts, font/color constants
│
├── hooks/
│   └── useUndoStack.js   # 50-step undo history hook
│
└── components/
    ├── LoginScreen.jsx/.css   # Auth: login + register
    ├── Header.jsx/.css        # Top bar: branding, nav buttons, user pill
    ├── DisplayArea.jsx/.css   # Flex container for all open DocWindows
    ├── DocWindow.jsx/.css     # Individual document window (title, content, footer)
    ├── ToolBar.jsx/.css       # Font/size/color/bold/italic/scope/action buttons
    ├── Keyboard.jsx/.css      # Virtual keyboard shell + lang tabs
    ├── Key.jsx/.css           # Individual key with press animation
    ├── SearchReplaceBar.jsx/.css  # Find & replace bar
    └── Modals.jsx/.css        # SaveModal, FileBrowser, CloseConfirmModal, Toast
```

---

## How Styling Works (Scope)

Every typed character is stored as a **token**:
```js
{ text: 'H', font: 'inherit', size: 18, color: '#e8c547', bold: true, italic: false }
```

### Scope = "From here" (default)
Toolbar changes only affect **future** characters. Existing tokens are untouched. This lets you mix styles mid-sentence.

### Scope = "All text"
Any toolbar change immediately calls `applyStyleToAll()`, which maps over every existing token and updates that property in real-time. Useful for global font/color changes.

Both modes push to the undo stack before modifying tokens.

---

## Features by Phase

### Phase A — Core Visual Editing
- Split layout: top display area / bottom control panel
- Virtual keyboard: English (+ Shift), Hebrew, Emoji (4 rows each)
- Font family, size, bold, italic controls
- 10 color swatches
- Scope toggle: "From here" vs "All text"
- Delete char / Delete word / Clear all
- 50-step Undo

### Phase B — File Management
- Save / Save As (named files in localStorage)
- Open file browser with timestamps and char counts
- Delete files from the browser
- Per-user file isolation

### Phase C — Multi-Document
- Open unlimited documents side by side
- Active document highlighted with gold border
- Shared input panel (one keyboard / toolbar, focused on active doc)
- Editable title bars per document
- Unsaved-changes guard on close (Save First / Discard / Keep Editing)
- Smooth flex-based layout reflow when windows open/close

### Phase D — Multi-User System
- Register / Login screen backed by localStorage
- Each user's files are namespaced: `vte_{username}__{filename}`
- Users can only see and access their own files
- Session persists on page refresh (localStorage session key)
- Logout clears session

---

## Tech Stack
- React 18 (functional components + hooks)
- useState, useEffect, useCallback
- CSS custom properties (variables) for theming
- No external UI libraries — all components hand-crafted
- Browser localStorage for persistence
