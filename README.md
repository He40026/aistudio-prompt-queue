# Google AI Studio Prompt Queue & Replay

[English](README.md) | [简体中文](README.zh-CN.md)

A lightweight, zero-dependency Tampermonkey / Violentmonkey userscript for **Google AI Studio (`aistudio.google.com`)** that lets you queue, edit, reorder, and automatically replay multi-turn conversations — complete with image/file attachments, Google Drive history archive import, adaptive light/dark themes, and error notifications.

> **Why this exists:** When testing new Gemini models against long historical multi-turn conversations saved in Google Drive, manually copying each prompt, waiting for generation, and pasting the next turn is tedious. This userscript turns the process into an unattended, resumable card queue right inside the AI Studio web UI.

---

## ✨ Features

- **Card-Based Prompt Queue**
  - Manage each conversation turn as an independent card: edit text, reorder (`↑` / `↓`), add, or delete cards.
  - Real-time status badges (`Pending`, `Running ⏳`, `Done ✅`, `Error ❌`).
- **One-Click & Drag-and-Drop Archive Import**
  - Drag and drop **Google Drive-exported AI Studio prompt files** (even extensionless files!) directly onto the panel or pill to parse all user turns automatically.
  - Also supports **Gemini API JSON**, **OpenAI/Claude JSON exports**, `===` delimited text, and blank-line separated prompts.
  - Automatically notes turns that originally included Google Drive image references so you can re-attach local images before running.
- **Multimodal Attachments (`Ctrl+V` / Drag & Drop / File Picker)**
  - Paste screenshots directly into any card's textarea with `Ctrl+V`, drag files onto a specific card, or click `📎` to attach images and documents.
  - Waits for AI Studio attachment upload completion before submitting, strictly preventing duplicate sends.
- **Manual Status Sync & Safe Resume**
  - Toggle individual cards between **Pending (`↺`)** and **Done (`✓`)**, or click the status badge directly, plus batch **`↺ Reset All`** and **`✓ All Done`** actions.
  - Automatically skips cards already marked as Done so manual edits never cause duplicate submissions.
- **Error Detection & Alerts**
  - Detects rate-limit/quota/safety banners (`mat-snack-bar-container`, `[role="alert"]`, etc.), pauses the queue immediately, plays a Web Audio chime, and sends a desktop notification (`GM_notification`).
- **Multi-Monitor & Theme Ready**
  - **Draggable window** with remembered position and automatic viewport boundary clamping (works seamlessly across landscape & portrait monitors).
  - **Auto Light/Dark Theme** matching your browser/OS `prefers-color-scheme`.
  - **Bilingual UI (EN / 简体中文)** automatically selected from your browser language (`navigator.language`).
  - **100% Trusted Types Safe** (pure DOM API construction, no `innerHTML` string injection, no external network calls).

---

## 📦 Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) (Chrome / Edge / Firefox).
2. Click to install directly from GitHub Raw: [**Install `aistudio-auto-runner.user.js`**](https://raw.githubusercontent.com/He40026/aistudio-prompt-queue/main/aistudio-auto-runner.user.js) *(or install from Greasy Fork / copy [`aistudio-auto-runner.user.js`](aistudio-auto-runner.user.js) manually into a new Tampermonkey script and press `Ctrl+S`)*.
3. Open [Google AI Studio](https://aistudio.google.com/) and start or open a chat prompt.
4. Click the **`⚡ Prompt Queue`** pill at the bottom-right corner to open the drawer.

---

## 🚀 Usage

1. **Add or Import Prompts**
   - Drag an exported Google Drive AI Studio file directly onto the panel, or click **`📂 Import File`** / **`📋 Paste`**, or click **`➕ Add Card`**.
2. **Attach Images/Files (Optional)**
   - Focus a card textarea and press `Ctrl+V` to paste a screenshot, drag a file onto the card, or click `📎`.
3. **Configure Delay & Run**
   - Set the cooldown delay (in seconds) between turns at the bottom to stay within rate limits, then click **`▶ Start`**.
4. **Pause, Resume, or Adjust Status**
   - If generation errors out or you send a turn manually, use `↺` / `✓` (or click a card's status badge) to align the queue state before resuming.

---

## 🔒 Privacy & Security

- Runs **100% locally** in your browser.
- Makes **zero external HTTP requests** and never reads or transmits your API keys or conversation data to any third-party server.
- Queue state, cooldown settings, and panel position are stored locally via `GM_setValue` / `GM_getValue`.

---

## 📄 License

[MIT](LICENSE) © 2026 Helium
