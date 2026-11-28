<div align="center">

# ⚡ Google AI Studio Prompt Queue & Replay

A lightweight, zero-dependency userscript for **Google AI Studio**: card-based multi-turn prompt queue, one-click Google Drive history archive replay, `Ctrl+V` image attachments, and smart error alerts.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Target: Google AI Studio](https://img.shields.io/badge/Target-Google%20AI%20Studio-blue.svg)](https://aistudio.google.com/)
[![Userscript: Tampermonkey | ScriptCat](https://img.shields.io/badge/Userscript-Tampermonkey%20%7C%20ScriptCat-brightgreen.svg)](https://www.tampermonkey.net/)
[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-v1.0.0-c0392b.svg)](https://greasyfork.org/zh-CN/scripts/607909-google-ai-studio-prompt-queue-replay)
[![Language: EN | 简体中文](https://img.shields.io/badge/Language-EN%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-555555.svg)](README.zh-CN.md)
[![Built with: AI Assisted](https://img.shields.io/badge/Built%20with-AI%20Assisted-purple.svg)](#)

**English** | [简体中文](README.zh-CN.md)

</div>

---

> **Why this exists:** When testing new Gemini models against long historical multi-turn conversations saved in Google Drive, manually copying each prompt, waiting for generation, and pasting the next turn is tedious. This userscript turns the process into an unattended, resumable card queue right inside the AI Studio web UI.

## ✨ Features

| Feature | Description |
| :--- | :--- |
| 🗂️ **Card-Based Queue** | Each turn is an independent card — edit text, reorder (`↑` / `↓`), add, or delete with live status badges (`Pending`, `Running ⏳`, `Done ✅`, `Error ❌`). |
| 📂 **One-Click Archive Import** | Drag & drop **Google Drive-exported AI Studio files** (even extensionless!) onto the panel or pill. Also supports Gemini API JSON, OpenAI/Claude exports, `===` delimiters, and blank-line text. |
| 🖼️ **Multimodal Attachments** | Press `Ctrl+V` inside any card to paste screenshots, drag files onto a card, or click `📎`. Waits for upload readiness before submitting to prevent duplicate sends. |
| 🔄 **Manual Status Sync** | Toggle any card between **Pending (`↺`)** and **Done (`✓`)** (or click the status badge directly), plus **`↺ Reset All`** and **`✓ All Done`** — automatically skips completed cards. |
| 🔔 **Error Alerts & Cooldown** | Detects quota/rate-limit/safety banners, pauses immediately, plays a Web Audio chime, and sends a desktop notification (`GM_notification`). |
| 🌗 **Adaptive & Draggable UI** | Draggable window with saved position, multi-monitor viewport boundary clamping, auto Light/Dark theme (`prefers-color-scheme`), EN/ZH auto-switching, and 100% Trusted Types safety. |

---

## 📦 Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/), [Violentmonkey](https://violentmonkey.github.io/), or [ScriptCat](https://scriptcat.org/).
2. Choose one of the install options below:
   - **GitHub Raw (One-Click)**: [**Install `aistudio-auto-runner.user.js`**](https://raw.githubusercontent.com/He40026/aistudio-prompt-queue/main/aistudio-auto-runner.user.js)
   - **Greasy Fork**: [Google AI Studio Prompt Queue & Replay](https://greasyfork.org/zh-CN/scripts/607909-google-ai-studio-prompt-queue-replay)
   - **Manual**: Copy [`aistudio-auto-runner.user.js`](aistudio-auto-runner.user.js) into a new userscript and press `Ctrl+S`.
3. Open [Google AI Studio](https://aistudio.google.com/) and click the **`⚡ Prompt Queue`** pill at the bottom-right corner.

---

## 🚀 Usage

1. **Add or Import Prompts**
   - Drag an exported Google Drive AI Studio file directly onto the panel, click **`📂 Import File`** / **`📋 Paste`**, or click **`➕ Add Card`**.
   - Turns that originally had Drive image attachments are flagged with a reminder note so you can attach your local image.
2. **Attach Images / Files (Optional)**
   - Focus a card textarea and press `Ctrl+V` to paste a screenshot, drag a file onto the card, or click `📎`.
3. **Configure Delay & Run**
   - Set the cooldown delay (seconds) between turns at the bottom to stay within rate limits, then click **`▶ Start`**.
4. **Pause, Resume, or Adjust Status**
   - Use `↺` / `✓` (or click a card's status badge) to align the queue state with the page before resuming.

---

## 🔒 Privacy & Security

- Runs **100% locally** in your browser with **zero external HTTP requests**.
- Never reads or transmits API keys or conversation contents to any third-party server.
- Queue state, cooldown settings, and panel coordinates are stored locally via `GM_setValue` / `GM_getValue`.

---

## 📄 License

[MIT](LICENSE) © 2026 Helium
