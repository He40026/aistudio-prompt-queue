<div align="center">

# ⚡ Google AI Studio 对话队列与历史回放助手

轻量级、零外部依赖的 **Google AI Studio** 油猴脚本：独立卡片式多轮队列、一键拖入 Google Drive 历史存档复现、`Ctrl+V` 卡片贴图、异常中断提醒。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Target: Google AI Studio](https://img.shields.io/badge/Target-Google%20AI%20Studio-blue.svg)](https://aistudio.google.com/)
[![Userscript: Tampermonkey | ScriptCat](https://img.shields.io/badge/Userscript-Tampermonkey%20%7C%20ScriptCat-brightgreen.svg)](https://www.tampermonkey.net/)
[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-v1.0.0-c0392b.svg)](https://greasyfork.org/zh-CN/scripts/607909-google-ai-studio-prompt-queue-replay)
[![Language: EN | 简体中文](https://img.shields.io/badge/Language-EN%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-555555.svg)](README.md)
[![Built with: AI Assisted](https://img.shields.io/badge/Built%20with-AI%20Assisted-purple.svg)](#)

[English](README.md) | **简体中文**

</div>

---

> **设计初衷**：把旧模型（如 Gemini 2.5 Pro）保存在 Google Drive 里的多轮长对话放到新模型上重新复现效果时，手动一条条复制、等输出、再发下一条非常耗时。本脚本在 AI Studio 网页内直接注入悬浮队列，实现无人值守的批量回放与断点续跑。

## ✨ 核心特性

| 功能模块 | 说明 |
| :--- | :--- |
| 🗂️ **独立卡片式队列** | 每轮对话对应一张独立卡片，支持实时编辑、上下调序（`↑` / `↓`）、增删，状态徽标实时同步（`待运行`、`运行中 ⏳`、`已完成 ✅`、`异常 ❌`）。 |
| 📂 **历史存档一键导入** | 直接把从 **Google Drive 下载的无后缀 AI Studio 历史对话文件**拖入面板或胶囊即可解析；同时兼容 Gemini API JSON、OpenAI/Claude 导出、`===` 分隔及双空行文本。 |
| 🖼️ **卡片多模态附件** | 在卡片文本框内按 **`Ctrl + V` 秒贴截图**、拖入单张卡片或点击 `📎` 添加图片/文件；发送前自动等待上传完成，严格单次提交杜绝重发。 |
| 🔄 **双态校准与跳过** | 支持单卡 **`↺` 重置待执行** 与 **`✓` 改为已执行**（也可点击状态标签直接切换），底部提供 **`↺ 全部待执行`** / **`✓ 全部已执行`**，自动跳过已完成卡片。 |
| 🔔 **异常拦截与提醒** | 自动识别限流、配额或安全拦截提示并立即暂停队列，通过桌面通知（`GM_notification`）与 Web Audio 合成提示音及时提醒。 |
| 🌗 **多屏自适应与双语** | 窗口支持自由拖动并记忆位置，横竖屏切换自动纠偏；随系统自动切换黑白主题；根据浏览器语言自动切换中英文界面；纯原生 DOM 构建 100% 兼容 Trusted Types。 |

---

## 📦 安装方法

1. 在浏览器安装脚本管理器：[Tampermonkey 篡改猴](https://www.tampermonkey.net/)、[Violentmonkey 暴力猴](https://violentmonkey.github.io/) 或 [ScriptCat 脚本猫](https://scriptcat.org/)。
2. 任选以下一种方式安装：
   - **GitHub 直链一键安装**：[**安装 `aistudio-auto-runner.user.js`**](https://raw.githubusercontent.com/He40026/aistudio-prompt-queue/main/aistudio-auto-runner.user.js)
   - **Greasy Fork 商店**：[Google AI Studio 对话队列与历史回放助手](https://greasyfork.org/zh-CN/scripts/607909-google-ai-studio-prompt-queue-replay)
   - **手动安装**：打开 [`aistudio-auto-runner.user.js`](aistudio-auto-runner.user.js) 复制全部代码粘贴到新脚本中并按 `Ctrl + S` 保存。
3. 打开 [Google AI Studio](https://aistudio.google.com/) 对话页面，点击右下角 **`⚡ 对话队列`** 胶囊即可开始使用。

---

## 🚀 使用说明

1. **导入或录入对话**
   - 直接将 Google Drive 下载的历史存档拖到面板中，或点击 **`📂 导入对话`** / **`📋 粘贴导入`** / **`➕ 加卡片`**。
   - 若历史存档某轮原本带有 Drive 图片引用，卡片会自动附上提示备注，方便你手动补图。
2. **添加图片或文件（可选）**
   - 截好图后点进卡片文本框按 `Ctrl + V` 即可贴图，也可以把文件直接拖进对应卡片或点击 `📎`。
3. **设置冷却与运行**
   - 在面板底部设置每轮完成后的冷却时间（秒）以防触发限流，点击 **`▶ 开始`** 即可自动按序运行。
4. **随时校准状态**
   - 若中途手动发过某轮或需要重跑某一轮，点击卡片上的 `↺` / `✓`（或直接点击状态标签）校准后再继续即可。

---

## 🔒 隐私与安全

- **100% 本地运行**：不向任何第三方服务器发起网络请求，不收集任何对话内容或 API Key。
- 队列数据、配置与窗口位置均通过油猴本地存储接口（`GM_setValue` / `GM_getValue`）保存。

---

## 📄 开源协议

[MIT](LICENSE) © 2026 Helium
