// ==UserScript==
// @name         Google AI Studio Prompt Queue & Replay
// @name:zh-CN   Google AI Studio 对话队列与历史回放助手
// @namespace    https://github.com/He40026/aistudio-prompt-queue
// @version      1.0.0
// @description  Auto-queue and replay multi-turn conversations in Google AI Studio. Supports card-based editing, image/file attachments (Ctrl+V & drag-drop), Google Drive archive import, adaptive light/dark theme, and error alerts.
// @description:zh-CN 在 Google AI Studio 中按独立卡片队列自动连续发送多轮对话，支持拖入 Google Drive 历史存档回放、卡片粘贴图片/文件、双态切换、黑白主题自适应与异常提醒。
// @author       Helium
// @license      MIT
// @homepageURL  https://github.com/He40026/aistudio-prompt-queue
// @supportURL   https://github.com/He40026/aistudio-prompt-queue/issues
// @match        https://aistudio.google.com/*
// @grant        GM_notification
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // 0. 国际化配置 (根据浏览器/系统语言自动切换中文或英文)
  // -------------------------------------------------------------------------
  const USER_LANG = (
    navigator.language ||
    (Array.isArray(navigator.languages) && navigator.languages[0]) ||
    'en'
  ).toLowerCase();
  const IS_ZH = USER_LANG.startsWith('zh');

  const I18N = {
    zh: {
      pillTitle: '⚡ 对话队列',
      panelTitle: '⚡ 对话队列执行器',
      dragHint: '(按住可拖动)',
      dropOverlayText: '释放文件即可导入对话存档',
      statusReady: '就绪 (可直接在卡片按 Ctrl+V 贴截图)',
      btnStart: '▶ 开始',
      btnPause: '⏸ 暂停',
      btnImportFile: '📂 导入对话',
      btnPasteImport: '📋 粘贴导入',
      btnAddCard: '➕ 加卡片',
      btnClear: '🗑 清空',
      cooldownLabel: '冷却:',
      cooldownUnit: '秒',
      resetAllBtn: '↺ 全部待执行',
      resetAllTitle: '将所有卡片重置为待执行',
      doneAllBtn: '✓ 全部已执行',
      doneAllTitle: '将所有卡片标记为已执行',
      soundLabel: '提示音',
      modalTitle: '📂 批量导入多轮对话',
      modalDropHint: '📁 点击或拖拽对话文件到此处快速解析',
      modalPasteHint: '或在下方粘贴内容（支持 AI Studio 历史 JSON、ChatGPT/Claude 导出、或用 === 分隔的纯文本）：',
      modalPlaceholder: '可以直接粘贴：\n1. Google Drive 下载的 AI Studio 原始 JSON 内容\n2. 或者多轮问题，每轮用 === 或双空行隔开',
      btnCancel: '取消',
      btnConfirmImport: '立即解析生成',
      notifyTitle: 'AI Studio 自动队列',
      notifyInterruptTitle: '⚠️ AI Studio 队列中断',
      notifyAllDone: '🎉 恭喜！本轮对话卡片已全部执行完成。',
      notifyBatchDone: '本批次所有卡片均已顺利跑完！',
      notifyCardError: '卡片 #{index} 出错: {msg}',
      statusAllDone: '🎉 全部卡片对话已完成！',
      statusCleared: '已清空',
      statusManualPause: '已手动暂停',
      statusResetAll: '↺ 已将所有卡片重置为待执行',
      statusDoneAll: '✓ 已将所有卡片标记为已执行',
      statusPausedResetAll: '已手动重置全部卡片',
      statusPausedDoneAll: '已全部标记为已执行',
      statusMountingFiles: '卡片 #{index} 正在挂载 {count} 个附件/图片...',
      statusSendingCard: '正在注入并发送卡片 #{index}...',
      statusWaitingResp: '卡片 #{index} 已发送，等待模型响应完成...',
      statusCooldownNext: '卡片 #{index} 完成。冷却: {sec}s 后发送卡片 #{next}',
      statusCooldownTick: '卡片 #{index} 完成。冷却: {sec}s...',
      statusPausedErr: '⚠️ 暂停: {msg}',
      statusImportSuccess: '✅ 成功导入 {count} 轮对话{modelInfo}',
      importModelSuffix: ' (原模型: {model})',
      errEmptyInput: '输入内容为空',
      errNoValidTurn: '未能从文件中识别出有效的用户提问内容',
      errUnrecognizedFile: '未能识别文件格式',
      errUnrecognizedText: '未能识别内容',
      errNoInputEl: '未找到底部输入框，请确保在对话页面',
      errSystemError: '系统报错: {err}',
      errTimeout: '等待超时（5分钟未检测到输出结束）',
      alertAllCompleted: '所有卡片已完成！如需重新测试，可点击卡片上的“↺”图标重置为待执行。',
      confirmClear: '确定要清空所有卡片吗？',
      confirmReplace: '从「{source}」中识别到 {count} 轮用户对话。\n\n点击【确定】替换现有全部卡片；\n点击【取消】追加到现有卡片末尾。',
      sourceTextPaste: '文本粘贴',
      typeAiStudio: 'Google AI Studio 历史存档',
      typeGeminiApi: 'Gemini API 格式',
      typeOpenAiClaude: 'OpenAI/Claude 导出格式',
      typeJsonList: 'JSON 列表',
      typeDelimiter: '自定义分隔符 (===)',
      typePlainText: '分段纯文本',
      imageNotePrefix: '[⚠️ 此轮原对话含图片附件，可在此卡片直接按Ctrl+V粘贴或点击📎补充图片]',
      badgePending: '待运行',
      badgeRunning: '运行中 ⏳',
      badgeSuccess: '已完成 ✅',
      badgeError: '异常 ❌',
      cardPlaceholder: '输入这轮提示词 (可按 Ctrl+V 粘贴截图)...',
      titleUp: '上移',
      titleDown: '下移',
      titleAttach: '为此卡片添加图片或附件',
      titleReset: '重置为待执行',
      titleMarkDone: '改为已执行（跳过不再发送）',
      titleDelete: '删除',
      titleDeleteAtt: '删除该附件',
      titleToggleBadge: '点击快速切换 待运行 / 已完成',
    },
    en: {
      pillTitle: '⚡ Prompt Queue',
      panelTitle: '⚡ AI Studio Prompt Queue',
      dragHint: '(Drag to move)',
      dropOverlayText: 'Drop file to import conversation',
      statusReady: 'Ready (Ctrl+V to paste screenshots in any card)',
      btnStart: '▶ Start',
      btnPause: '⏸ Pause',
      btnImportFile: '📂 Import File',
      btnPasteImport: '📋 Paste',
      btnAddCard: '➕ Add Card',
      btnClear: '🗑 Clear',
      cooldownLabel: 'Delay:',
      cooldownUnit: 's',
      resetAllBtn: '↺ Reset All',
      resetAllTitle: 'Reset all cards to Pending',
      doneAllBtn: '✓ All Done',
      doneAllTitle: 'Mark all cards as Completed',
      soundLabel: 'Sound',
      modalTitle: '📂 Batch Import Prompts',
      modalDropHint: '📁 Click or drag a conversation file here to parse',
      modalPasteHint: 'Or paste below (supports AI Studio Drive JSON, ChatGPT/Claude exports, or text split by ===):',
      modalPlaceholder: 'Paste here:\n1. Raw JSON exported from Google Drive / AI Studio\n2. Or multiple prompts split by === or blank lines',
      btnCancel: 'Cancel',
      btnConfirmImport: 'Parse & Import',
      notifyTitle: 'AI Studio Prompt Queue',
      notifyInterruptTitle: '⚠️ AI Studio Queue Paused',
      notifyAllDone: '🎉 All queued prompts have finished running!',
      notifyBatchDone: 'All cards in this batch completed successfully!',
      notifyCardError: 'Card #{index} error: {msg}',
      statusAllDone: '🎉 All prompts completed!',
      statusCleared: 'Cleared',
      statusManualPause: 'Paused',
      statusResetAll: '↺ All cards reset to Pending',
      statusDoneAll: '✓ All cards marked as Done',
      statusPausedResetAll: 'Paused & reset all cards',
      statusPausedDoneAll: 'Paused & marked all done',
      statusMountingFiles: 'Card #{index}: attaching {count} file(s)...',
      statusSendingCard: 'Sending card #{index}...',
      statusWaitingResp: 'Card #{index} sent, waiting for response...',
      statusCooldownNext: 'Card #{index} done. Waiting {sec}s before card #{next}...',
      statusCooldownTick: 'Card #{index} done. Cooldown: {sec}s...',
      statusPausedErr: '⚠️ Paused: {msg}',
      statusImportSuccess: '✅ Imported {count} turn(s){modelInfo}',
      importModelSuffix: ' (Source model: {model})',
      errEmptyInput: 'Input is empty',
      errNoValidTurn: 'No valid user prompts found in file',
      errUnrecognizedFile: 'Unrecognized file format',
      errUnrecognizedText: 'Could not parse input',
      errNoInputEl: 'Prompt input not found. Please open an AI Studio chat.',
      errSystemError: 'Page error: {err}',
      errTimeout: 'Timed out (no completion detected within 5 min)',
      alertAllCompleted: 'All cards are completed! Click "↺" on any card to reset it to Pending.',
      confirmClear: 'Clear all cards?',
      confirmReplace: 'Found {count} user turn(s) in "{source}".\n\nClick [OK] to replace existing cards,\nor [Cancel] to append to the end.',
      sourceTextPaste: 'Pasted Text',
      typeAiStudio: 'Google AI Studio Archive',
      typeGeminiApi: 'Gemini API Format',
      typeOpenAiClaude: 'OpenAI/Claude Export',
      typeJsonList: 'JSON Array',
      typeDelimiter: 'Delimiter (===)',
      typePlainText: 'Plain Text',
      imageNotePrefix: '[⚠️ Original turn contained an image attachment — press Ctrl+V or click 📎 on this card to attach]',
      badgePending: 'Pending',
      badgeRunning: 'Running ⏳',
      badgeSuccess: 'Done ✅',
      badgeError: 'Error ❌',
      cardPlaceholder: 'Enter prompt for this turn (Ctrl+V to paste image)...',
      titleUp: 'Move up',
      titleDown: 'Move down',
      titleAttach: 'Attach image or file to this card',
      titleReset: 'Reset to Pending',
      titleMarkDone: 'Mark as Done (skip sending)',
      titleDelete: 'Delete',
      titleDeleteAtt: 'Remove attachment',
      titleToggleBadge: 'Click to toggle Pending / Done',
    },
  };

  function t(key, vars = {}) {
    const dict = IS_ZH ? I18N.zh : I18N.en;
    let str = dict[key] ?? I18N.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  console.log('[AI Studio Runner] Loaded (v1.0.0, lang=' + USER_LANG + ')');

  // -------------------------------------------------------------------------
  // 1. 本地状态与存储
  // -------------------------------------------------------------------------
  const STORAGE_KEY_CARDS = 'aistudio_auto_cards';
  const STORAGE_KEY_CONFIG = 'aistudio_auto_config';
  const STORAGE_KEY_PANEL_POS = 'aistudio_auto_panel_pos';

  let config = GM_getValue(STORAGE_KEY_CONFIG, {
    cooldownSeconds: 6,
    soundAlert: true,
    desktopNotify: true,
  });

  let cards = GM_getValue(STORAGE_KEY_CARDS, [
    { id: 1, text: '', status: 'pending', files: [] },
  ]);

  let panelPos = GM_getValue(STORAGE_KEY_PANEL_POS, null);

  let isRunning = false;
  let activeCardIndex = -1;
  let runTimer = null;

  function saveState() {
    GM_setValue(STORAGE_KEY_CARDS, cards);
    GM_setValue(STORAGE_KEY_CONFIG, config);
  }

  // -------------------------------------------------------------------------
  // 2. 音频与系统通知 (Web Audio API)
  // -------------------------------------------------------------------------
  function playBeep(type = 'success') {
    if (!config.soundAlert) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        osc.frequency.setValueAtTime(164.81, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn('[AI Studio Runner] Audio alert failed:', e);
    }
  }

  function notifyUser(title, text) {
    if (config.desktopNotify && typeof GM_notification === 'function') {
      GM_notification({
        title: title || t('notifyTitle'),
        text: text || '',
        timeout: 6000,
        highlight: true,
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. 智能解析器 (如果对话文件包含图片引用但无实体文件，则仅加备注提示)
  // -------------------------------------------------------------------------
  function parseConversationData(rawText, filename = '') {
    const trimmed = rawText.trim();
    if (!trimmed) return { success: false, msg: t('errEmptyInput') };

    try {
      const data = JSON.parse(trimmed);

      // 格式 A：Google AI Studio 官方导出结构 (chunkedPrompt.chunks)
      if (data && data.chunkedPrompt && Array.isArray(data.chunkedPrompt.chunks)) {
        const chunks = data.chunkedPrompt.chunks;
        const rawModel = data.runSettings?.model || '';
        const modelName = rawModel.replace(/^models\//, '');
        const turns = [];
        let currentUserTexts = [];
        let hasImage = false;

        for (const c of chunks) {
          if (c.role === 'user') {
            if (c.driveImage || c.fileData || c.inlineData) {
              hasImage = true;
            }
            const txt = (c.text || '').trim();
            if (txt) currentUserTexts.push(txt);
          } else {
            if (currentUserTexts.length > 0 || hasImage) {
              let content = currentUserTexts.join('\n');
              if (hasImage) {
                content = `${t('imageNotePrefix')}\n${content}`.trim();
              }
              if (content) turns.push({ text: content, files: [] });
              currentUserTexts = [];
              hasImage = false;
            }
          }
        }
        if (currentUserTexts.length > 0 || hasImage) {
          let content = currentUserTexts.join('\n');
          if (hasImage) {
            content = `${t('imageNotePrefix')}\n${content}`.trim();
          }
          if (content) turns.push({ text: content, files: [] });
        }

        if (turns.length > 0) {
          return {
            success: true,
            type: t('typeAiStudio'),
            model: modelName,
            turns,
          };
        }
      }

      // 格式 B：Gemini API 标准格式
      if (data && Array.isArray(data.contents)) {
        const turns = [];
        for (const item of data.contents) {
          if (item.role === 'user' && Array.isArray(item.parts)) {
            const text = item.parts.map((p) => p.text || '').filter(Boolean).join('\n').trim();
            if (text) turns.push({ text, files: [] });
          }
        }
        if (turns.length > 0) {
          return {
            success: true,
            type: t('typeGeminiApi'),
            model: data.model || '',
            turns,
          };
        }
      }

      // 格式 C：OpenAI / Claude 对话导出
      if (data && Array.isArray(data.messages)) {
        const turns = [];
        for (const item of data.messages) {
          if (item.role === 'user') {
            const content = typeof item.content === 'string' ? item.content : JSON.stringify(item.content);
            if (content.trim()) turns.push({ text: content.trim(), files: [] });
          }
        }
        if (turns.length > 0) {
          return {
            success: true,
            type: t('typeOpenAiClaude'),
            model: data.model || '',
            turns,
          };
        }
      }

      // 格式 D：字符串数组
      if (Array.isArray(data) && data.length > 0) {
        const turns = data
          .map((item) => {
            if (typeof item === 'string') return { text: item.trim(), files: [] };
            return { text: (item.text || item.content || '').trim(), files: [] };
          })
          .filter((t) => t.text);
        if (turns.length > 0) {
          return { success: true, type: t('typeJsonList'), turns };
        }
      }
    } catch (_) {}

    // 格式 E：使用 === 自定义分隔符
    if (trimmed.includes('===')) {
      const turns = trimmed
        .split(/===+/)
        .map((s) => ({ text: s.trim(), files: [] }))
        .filter((t) => t.text);
      if (turns.length > 0) {
        return { success: true, type: t('typeDelimiter'), turns };
      }
    }

    // 格式 F：普通双换行分段
    const doubleNewlineTurns = trimmed
      .split(/\n\s*\n/)
      .map((s) => ({ text: s.trim(), files: [] }))
      .filter((t) => t.text);
    if (doubleNewlineTurns.length > 0) {
      return { success: true, type: t('typePlainText'), turns: doubleNewlineTurns };
    }

    return { success: false, msg: t('errNoValidTurn') };
  }

  function applyImportedTurns(result, sourceName = '') {
    if (!result || !result.success || !result.turns.length) return;

    let shouldReplace = true;
    const isSingleEmpty = cards.length === 1 && !cards[0].text.trim() && (!cards[0].files || cards[0].files.length === 0);
    if (!isSingleEmpty) {
      shouldReplace = confirm(
        t('confirmReplace', {
          source: sourceName || result.type,
          count: result.turns.length,
        })
      );
    }

    if (shouldReplace) {
      cards = [];
    }

    for (const item of result.turns) {
      cards.push({
        id: Date.now() + Math.random(),
        text: item.text,
        files: item.files || [],
        status: 'pending',
      });
    }

    renderCardList();
    saveState();
    playBeep('success');

    const modelInfo = result.model ? t('importModelSuffix', { model: result.model }) : '';
    const desc = t('statusImportSuccess', { count: result.turns.length, modelInfo });
    updateGlobalStatus(desc, '#22c55e');
  }

  function readFileAndImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const result = parseConversationData(content, file.name);
      if (result.success) {
        applyImportedTurns(result, file.name);
        const modal = document.getElementById('asr-batch-modal');
        if (modal) modal.style.display = 'none';
      } else {
        alert(result.msg || t('errUnrecognizedFile'));
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  // -------------------------------------------------------------------------
  // 4. AI Studio 页面 DOM 适配器
  // -------------------------------------------------------------------------
  function findPromptInput() {
    const selectors = [
      'textarea[placeholder*="typing a prompt" i]',
      'textarea[placeholder*="Start typing" i]',
      'ms-prompt-input textarea',
      'textarea[aria-label*="prompt" i]',
      'textarea[placeholder*="Type something" i]',
      'textarea[placeholder*="message" i]',
      'textarea.prompt-textarea',
      'footer textarea',
      'div[contenteditable="true"][role="textbox"]',
      'textarea',
    ];
    for (const sel of selectors) {
      const list = document.querySelectorAll(sel);
      for (const el of list) {
        if (el.offsetParent !== null && !el.closest('#aistudio-runner-root')) {
          return el;
        }
      }
    }
    return null;
  }

  function findAIStudioFileInput() {
    const inputEl = findPromptInput();
    if (inputEl) {
      let parent = inputEl.parentElement;
      for (let i = 0; i < 6 && parent; i++) {
        const fi = parent.querySelector('input[type="file"]');
        if (fi && !fi.closest('#aistudio-runner-root')) return fi;
        parent = parent.parentElement;
      }
    }
    const all = Array.from(document.querySelectorAll('input[type="file"]'));
    return all.find((fi) => !fi.closest('#aistudio-runner-root'));
  }

  function findRunButton() {
    const inputEl = findPromptInput();
    if (inputEl) {
      let parent = inputEl.parentElement;
      for (let i = 0; i < 6 && parent; i++) {
        const btns = Array.from(parent.querySelectorAll('button'));
        for (const b of btns) {
          if (b.offsetParent === null || b.closest('#aistudio-runner-root')) continue;
          const txt = b.textContent.trim().toLowerCase();
          const aria = (b.getAttribute('aria-label') || '').toLowerCase();

          if (txt.includes('setting') || aria.includes('setting')) continue;
          if (txt.includes('stop') || aria.includes('stop') || txt.includes('cancel')) continue;

          if (txt.includes('run') || aria.includes('run') || txt.includes('ctrl') || txt.includes('↵')) {
            return b;
          }
        }
        parent = parent.parentElement;
      }
    }

    const allButtons = Array.from(document.querySelectorAll('button')).reverse();
    return allButtons.find((b) => {
      if (b.offsetParent === null || b.closest('#aistudio-runner-root')) return false;
      if (b.closest('ms-chat-turn, .chat-turn, ms-message, [role="listitem"]')) return false;

      const aria = (b.getAttribute('aria-label') || '').toLowerCase();
      const txt = b.textContent.trim().toLowerCase();

      if (txt.includes('setting') || aria.includes('setting')) return false;
      if (txt.includes('rerun') || aria.includes('rerun') || aria.includes('again')) return false;

      const isRun =
        (txt.includes('run') || aria.includes('run')) &&
        (txt.includes('ctrl') || txt.includes('↵') || txt === 'run');
      const isStop = aria.includes('stop') || txt.includes('stop') || aria.includes('cancel');

      return isRun && !isStop;
    });
  }

  function findStopButton() {
    const inputEl = findPromptInput();
    if (inputEl) {
      let parent = inputEl.parentElement;
      for (let i = 0; i < 6 && parent; i++) {
        const btns = Array.from(parent.querySelectorAll('button'));
        for (const b of btns) {
          if (b.offsetParent === null || b.closest('#aistudio-runner-root')) continue;
          const txt = b.textContent.trim().toLowerCase();
          const aria = (b.getAttribute('aria-label') || '').toLowerCase();
          if (aria.includes('stop') || aria.includes('cancel') || txt.includes('stop') || txt.includes('cancel')) {
            return b;
          }
        }
        parent = parent.parentElement;
      }
    }

    const allButtons = Array.from(document.querySelectorAll('button')).reverse();
    return allButtons.find((b) => {
      if (b.offsetParent === null || b.closest('#aistudio-runner-root')) return false;
      const aria = (b.getAttribute('aria-label') || '').toLowerCase();
      const txt = b.textContent.trim().toLowerCase();
      return (
        aria.includes('stop') ||
        aria.includes('cancel') ||
        txt.includes('stop') ||
        txt.includes('cancel')
      );
    });
  }

  function detectErrorMessage() {
    const alertContainers = document.querySelectorAll(
      'mat-snack-bar-container, [role="alert"], .error-message, .ms-banner--error, .banner-error'
    );
    for (const el of alertContainers) {
      if (el.offsetParent !== null && el.textContent.trim().length > 0) {
        return el.textContent.trim();
      }
    }
    const possibleErrors = document.querySelectorAll('.error, .mat-error, .warning-message');
    for (const el of possibleErrors) {
      if (el.offsetParent !== null) {
        const text = el.textContent.trim();
        if (/quota|exhausted|blocked|safety|internal error|rate limit/i.test(text)) {
          return text;
        }
      }
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // 5. 输入注入与触发 (支持文件/图片多模态注入，严格单次触发)
  // -------------------------------------------------------------------------
  async function injectCardFiles(fileDataList, inputEl) {
    if (!fileDataList || fileDataList.length === 0) return;

    const files = [];
    for (const item of fileDataList) {
      try {
        const res = await fetch(item.dataUrl);
        const blob = await res.blob();
        const f = new File([blob], item.name, { type: item.type || blob.type });
        files.push(f);
      } catch (e) {
        console.warn('[AI Studio Runner] Failed to convert file:', e);
      }
    }

    if (files.length === 0) return;

    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));

    inputEl.focus();

    // 智能选择单一注入途径，绝不多次重复派发事件
    const isAllImages = files.every((f) => f.type && f.type.startsWith('image/'));

    if (isAllImages) {
      // 图片优先派发原生的剪贴板 paste 事件 (单次注入，AI Studio 响应最稳定)
      const pasteEvent = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: dt,
      });
      inputEl.dispatchEvent(pasteEvent);
      console.log('[AI Studio Runner] Dispatched image via paste event');
    } else {
      // 其它类型文件通过 drop 事件单次注入输入框
      const dropEvent = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: dt,
      });
      inputEl.dispatchEvent(dropEvent);
      console.log('[AI Studio Runner] Dispatched file via drop event');
    }
  }

  // 动态轮询等待附件上传与 Run 按钮恢复可用状态
  async function waitForAttachmentReady(maxWaitMs = 15000) {
    const startTime = Date.now();
    // 基础缓冲，让 AI Studio 的上传状态挂载
    await sleep(600);

    while (Date.now() - startTime < maxWaitMs) {
      const isUploading = document.querySelector(
        'mat-progress-spinner, mat-spinner, .upload-progress, [role="progressbar"], .loading-spinner'
      );
      const runBtn = findRunButton();
      // 没有转圈上传指示器，且 Run 按钮脱离 disabled 状态，说明附件已就绪
      if (!isUploading && runBtn && !runBtn.disabled) {
        console.log('[AI Studio Runner] Attachment ready, Run button enabled');
        return true;
      }
      await sleep(250);
    }
    console.warn('[AI Studio Runner] Timed out waiting for attachment, proceeding');
    return false;
  }

  function setInputValue(inputEl, value) {
    inputEl.focus();
    if (inputEl.tagName.toLowerCase() === 'textarea') {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set;
      if (nativeSetter) {
        nativeSetter.call(inputEl, value);
      } else {
        inputEl.value = value;
      }
    } else {
      inputEl.innerText = value;
    }

    inputEl.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
    inputEl.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
    inputEl.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: value }));
  }

  async function triggerRun(inputEl) {
    inputEl.focus();
    await sleep(200);

    // 等待 Run 按钮脱离 disabled 状态（最多等待 5 秒）
    let runBtn = findRunButton();
    let waitCount = 0;
    while ((!runBtn || runBtn.disabled) && waitCount < 25) {
      await sleep(200);
      runBtn = findRunButton();
      waitCount++;
    }

    if (runBtn && !runBtn.disabled) {
      console.log('[AI Studio Runner] Clicking Run button (single trigger):', runBtn);
      runBtn.click();
    } else {
      console.log('[AI Studio Runner] Triggering single Ctrl+Enter send');
      inputEl.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }));
    }
    return true;
  }

  // -------------------------------------------------------------------------
  // 6. 核心状态机与流程调度
  // -------------------------------------------------------------------------
  function updateGlobalStatus(text, color = '') {
    const statusEl = document.getElementById('asr-status-text');
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.style.color = color || 'var(--asr-status-color)';
    }
  }

  function findNextRunnableIndex(afterIndex = -1) {
    return cards.findIndex(
      (c, i) => i > afterIndex && (c.status === 'pending' || c.status === 'error')
    );
  }

  function startQueue() {
    if (isRunning) return;
    const nextIdx = findNextRunnableIndex(-1);
    if (nextIdx === -1) {
      alert(t('alertAllCompleted'));
      return;
    }
    clearInterval(runTimer);
    isRunning = true;
    updateUIControls();
    runNextCard(nextIdx);
  }

  function pauseQueue(reason = t('statusManualPause')) {
    isRunning = false;
    clearInterval(runTimer);
    clearTimeout(runTimer);
    updateGlobalStatus(reason, '#eab308');
    updateUIControls();
  }

  async function runNextCard(idx) {
    if (!isRunning) return;
    if (idx >= cards.length) {
      isRunning = false;
      updateGlobalStatus(t('statusAllDone'), '#22c55e');
      playBeep('success');
      notifyUser(t('notifyTitle'), t('notifyAllDone'));
      updateUIControls();
      return;
    }

    // 若该卡片已被手动标记为已完成，自动跳到下一张待执行卡片
    if (cards[idx].status === 'success') {
      const nextRunnable = findNextRunnableIndex(idx);
      if (nextRunnable === -1) {
        isRunning = false;
        updateGlobalStatus(t('statusAllDone'), '#22c55e');
        playBeep('success');
        notifyUser(t('notifyTitle'), t('notifyAllDone'));
        updateUIControls();
        return;
      }
      runNextCard(nextRunnable);
      return;
    }

    activeCardIndex = idx;
    cards[idx].status = 'running';
    renderCardList();
    saveState();

    const inputEl = findPromptInput();
    if (!inputEl) {
      handleError(idx, t('errNoInputEl'));
      return;
    }

    // 1. 如果此卡片携带文件或图片，先挂载附件并等待上传就绪
    if (cards[idx].files && cards[idx].files.length > 0) {
      updateGlobalStatus(t('statusMountingFiles', { index: idx + 1, count: cards[idx].files.length }), 'var(--asr-cyan)');
      await injectCardFiles(cards[idx].files, inputEl);
      await waitForAttachmentReady();
    }

    updateGlobalStatus(t('statusSendingCard', { index: idx + 1 }), 'var(--asr-primary)');

    // 2. 注入提示词文本
    setInputValue(inputEl, cards[idx].text);

    // 3. 稍等并触发 Run (严格单次)
    await sleep(400);
    await triggerRun(inputEl);

    updateGlobalStatus(t('statusWaitingResp', { index: idx + 1 }), 'var(--asr-purple)');
    listenForCompletion(idx);
  }

  function listenForCompletion(idx) {
    let checkCount = 0;
    let hasSeenGenerating = false;

    const interval = setInterval(() => {
      if (!isRunning) {
        clearInterval(interval);
        return;
      }

      checkCount++;

      const err = detectErrorMessage();
      if (err) {
        clearInterval(interval);
        handleError(idx, t('errSystemError', { err }));
        return;
      }

      const stopBtn = findStopButton();
      const runBtn = findRunButton();

      // 严格以 Stop 按钮存在作为“正在生成中”的判据（杜绝将附件上传时的 disabled 误判为生成）
      const isGeneratingNow = !!stopBtn;

      if (isGeneratingNow) {
        hasSeenGenerating = true;
      }

      if (hasSeenGenerating && !isGeneratingNow && runBtn && !runBtn.disabled) {
        clearInterval(interval);
        handleCardSuccess(idx);
        return;
      }

      if (checkCount > 1000) {
        clearInterval(interval);
        handleError(idx, t('errTimeout'));
      }
    }, 300);
  }

  async function handleCardSuccess(idx) {
    cards[idx].status = 'success';
    renderCardList();
    saveState();

    const nextIdx = findNextRunnableIndex(idx);
    if (nextIdx === -1) {
      isRunning = false;
      updateGlobalStatus(t('statusAllDone'), '#22c55e');
      playBeep('success');
      notifyUser(t('notifyTitle'), t('notifyBatchDone'));
      updateUIControls();
      return;
    }

    let remain = config.cooldownSeconds;
    updateGlobalStatus(t('statusCooldownNext', { index: idx + 1, sec: remain, next: nextIdx + 1 }), 'var(--asr-cyan)');

    clearInterval(runTimer);
    runTimer = setInterval(() => {
      if (!isRunning) {
        clearInterval(runTimer);
        return;
      }
      remain--;
      if (remain > 0) {
        updateGlobalStatus(t('statusCooldownTick', { index: idx + 1, sec: remain }), 'var(--asr-cyan)');
      } else {
        clearInterval(runTimer);
        runNextCard(nextIdx);
      }
    }, 1000);
  }

  function handleError(idx, msg) {
    if (cards[idx]) {
      cards[idx].status = 'error';
      cards[idx].errorMsg = msg;
    }
    renderCardList();
    saveState();

    pauseQueue(t('statusPausedErr', { msg }));
    playBeep('error');
    notifyUser(t('notifyInterruptTitle'), t('notifyCardError', { index: idx + 1, msg }));
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  // -------------------------------------------------------------------------
  // 7. 安全 DOM 创建辅助工具 (100% 免疫 Trusted Types)
  // -------------------------------------------------------------------------
  function dom(tag, props = {}, children = []) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'style' && typeof v === 'object') {
        Object.assign(el.style, v);
      } else if (k === 'className') {
        el.className = v;
      } else if (k.startsWith('on') && typeof v === 'function') {
        el.addEventListener(k.substring(2).toLowerCase(), v);
      } else {
        el.setAttribute(k, v);
      }
    }
    if (typeof children === 'string' || typeof children === 'number') {
      el.textContent = children;
    } else if (Array.isArray(children)) {
      for (const c of children) {
        if (!c) continue;
        if (typeof c === 'string' || typeof c === 'number') {
          el.appendChild(document.createTextNode(c));
        } else if (c instanceof Node) {
          el.appendChild(c);
        }
      }
    }
    return el;
  }

  // -------------------------------------------------------------------------
  // 8. 窗口拖拽与多屏视口边界纠偏逻辑
  // -------------------------------------------------------------------------
  function clampPanelPosition(panel) {
    if (!panel || panel.style.display === 'none') return;
    const pad = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = panel.getBoundingClientRect();
    const pw = panel.offsetWidth || rect.width || 420;
    const ph = panel.offsetHeight || rect.height || 400;

    const isOutOfBounds =
      rect.left < pad ||
      rect.top < pad ||
      rect.right > vw - pad ||
      rect.bottom > vh - pad;

    if (isOutOfBounds) {
      const maxLeft = Math.max(pad, vw - pw - pad);
      const maxTop = Math.max(pad, vh - ph - pad);
      const clampedLeft = Math.max(pad, Math.min(maxLeft, rect.left));
      const clampedTop = Math.max(pad, Math.min(maxTop, rect.top));

      panel.style.left = `${clampedLeft}px`;
      panel.style.top = `${clampedTop}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }
  }

  function makeDraggable(panel, handle) {
    let isDragging = false;
    let startX = 0, startY = 0;
    let startLeft = 0, startTop = 0;

    handle.style.cursor = 'grab';

    handle.addEventListener('mousedown', (e) => {
      if (e.target.closest('#asr-close-btn')) return;

      isDragging = true;
      handle.style.cursor = 'grabbing';

      const rect = panel.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startLeft = rect.left;
      startTop = rect.top;

      panel.style.left = `${startLeft}px`;
      panel.style.top = `${startTop}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';

      document.body.style.userSelect = 'none';

      const onMouseMove = (moveEvt) => {
        if (!isDragging) return;
        const dx = moveEvt.clientX - startX;
        const dy = moveEvt.clientY - startY;

        let newLeft = startLeft + dx;
        let newTop = startTop + dy;

        const pad = 10;
        const maxLeft = Math.max(pad, window.innerWidth - panel.offsetWidth - pad);
        const maxTop = Math.max(pad, window.innerHeight - panel.offsetHeight - pad);

        newLeft = Math.max(pad, Math.min(maxLeft, newLeft));
        newTop = Math.max(pad, Math.min(maxTop, newTop));

        panel.style.left = `${newLeft}px`;
        panel.style.top = `${newTop}px`;
      };

      const onMouseUp = () => {
        if (!isDragging) return;
        isDragging = false;
        handle.style.cursor = 'grab';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        const finalRect = panel.getBoundingClientRect();
        panelPos = { left: finalRect.left, top: finalRect.top };
        GM_setValue(STORAGE_KEY_PANEL_POS, panelPos);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }

  // 辅助函数：将 File 转换为 Base64 并加入卡片
  function addFileToCard(card, file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (!card.files) card.files = [];
      card.files.push({
        name: file.name || 'image.png',
        type: file.type || 'image/png',
        size: file.size,
        dataUrl: e.target.result,
      });
      renderCardList();
      saveState();
    };
    reader.readAsDataURL(file);
  }

  function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  // -------------------------------------------------------------------------
  // 9. UI 组件与黑白主题构建
  // -------------------------------------------------------------------------
  function injectUI() {
    if (document.getElementById('aistudio-runner-root')) return;

    const style = document.createElement('style');
    style.textContent = `
      :root {
        --asr-bg: #1a1b26;
        --asr-header-bg: #16161e;
        --asr-card-bg: #24283b;
        --asr-border: #414868;
        --asr-sub-border: #2f3549;
        --asr-text: #c0caf5;
        --asr-text-muted: #7982a9;
        --asr-input-bg: #16161e;
        --asr-shadow: rgba(0,0,0,0.6);
        --asr-primary: #7aa2f7;
        --asr-primary-hover: #89b4fa;
        --asr-primary-text: #1a1b26;
        --asr-accent-bg: #3d59a1;
        --asr-accent-text: #7aa2f7;
        --asr-status-color: #a9b1d6;
        --asr-purple: #bb9af7;
        --asr-cyan: #2ac3de;
        --asr-drop-bg: rgba(122, 162, 247, 0.15);
      }

      @media (prefers-color-scheme: light) {
        :root {
          --asr-bg: #ffffff;
          --asr-header-bg: #f8fafc;
          --asr-card-bg: #f1f5f9;
          --asr-border: #cbd5e1;
          --asr-sub-border: #e2e8f0;
          --asr-text: #1e293b;
          --asr-text-muted: #64748b;
          --asr-input-bg: #ffffff;
          --asr-shadow: rgba(0,0,0,0.15);
          --asr-primary: #2563eb;
          --asr-primary-hover: #1d4ed8;
          --asr-primary-text: #ffffff;
          --asr-accent-bg: #dbeafe;
          --asr-accent-text: #1d4ed8;
          --asr-status-color: #475569;
          --asr-purple: #7c3aed;
          --asr-cyan: #0284c7;
          --asr-drop-bg: rgba(37, 99, 235, 0.12);
        }
      }

      #aistudio-runner-root {
        position: fixed;
        bottom: 85px;
        right: 24px;
        z-index: 9999999;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
        color: var(--asr-text);
      }
      #asr-toggle-pill {
        background: var(--asr-bg);
        border: 1px solid var(--asr-primary);
        color: var(--asr-primary);
        border-radius: 20px;
        padding: 9px 16px;
        cursor: pointer;
        box-shadow: 0 4px 16px var(--asr-shadow);
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        user-select: none;
        transition: all 0.2s;
      }
      #asr-toggle-pill:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px var(--asr-shadow);
      }
      #asr-panel {
        display: none;
        position: fixed;
        bottom: 140px;
        right: 24px;
        width: 420px;
        max-width: calc(100vw - 20px);
        max-height: calc(100vh - 160px);
        background: var(--asr-bg);
        border: 1px solid var(--asr-border);
        border-radius: 12px;
        box-shadow: 0 12px 36px var(--asr-shadow);
        flex-direction: column;
        overflow: hidden;
      }
      .asr-header {
        padding: 12px 16px;
        background: var(--asr-header-bg);
        border-bottom: 1px solid var(--asr-sub-border);
        display: flex;
        justify-content: space-between;
        align-items: center;
        user-select: none;
        flex-shrink: 0;
      }
      .asr-header h3 {
        margin: 0;
        font-size: 14px;
        color: var(--asr-primary);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .asr-drag-hint {
        font-size: 11px;
        color: var(--asr-text-muted);
        font-weight: normal;
        margin-left: 4px;
      }
      .asr-status-bar {
        padding: 8px 16px;
        background: var(--asr-card-bg);
        font-size: 12px;
        line-height: 1.45;
        border-bottom: 1px solid var(--asr-sub-border);
        white-space: normal;
        word-break: break-word;
        color: var(--asr-status-color);
        flex-shrink: 0;
      }
      .asr-toolbar {
        padding: 8px 14px;
        display: flex;
        gap: 6px;
        background: var(--asr-bg);
        border-bottom: 1px solid var(--asr-sub-border);
        flex-wrap: wrap;
        align-items: center;
        flex-shrink: 0;
      }
      .asr-btn {
        border: none;
        padding: 6px 10px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 500;
        transition: background 0.15s, opacity 0.15s;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .asr-btn-primary { background: var(--asr-primary); color: var(--asr-primary-text); font-weight: bold; }
      .asr-btn-primary:hover { opacity: 0.9; }
      .asr-btn-pause { background: #eab308; color: #1a1b26; font-weight: bold; }
      .asr-btn-secondary { background: var(--asr-card-bg); color: var(--asr-text); border: 1px solid var(--asr-border); }
      .asr-btn-secondary:hover { background: var(--asr-sub-border); }
      .asr-btn-accent { background: var(--asr-accent-bg); color: var(--asr-accent-text); font-weight: 600; border: 1px solid var(--asr-border); }
      .asr-btn-accent:hover { opacity: 0.9; }
      .asr-btn-danger { background: #ef4444; color: #ffffff; }
      .asr-cards-container {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        position: relative;
      }
      .asr-card {
        background: var(--asr-card-bg);
        border: 1px solid var(--asr-border);
        border-radius: 8px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
        transition: border-color 0.2s, box-shadow 0.2s;
      }
      .asr-card.running {
        border-color: var(--asr-primary);
        box-shadow: 0 0 10px rgba(122, 162, 247, 0.4);
      }
      .asr-card.success { border-color: #22c55e; }
      .asr-card.error { border-color: #ef4444; }
      .asr-card.drag-target {
        border-color: var(--asr-primary) !important;
        background: var(--asr-drop-bg) !important;
      }
      .asr-card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .asr-card-badge {
        font-size: 11px;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: 600;
      }
      .badge-pending { background: var(--asr-border); color: var(--asr-text-muted); }
      .badge-running { background: var(--asr-primary); color: var(--asr-primary-text); animation: asr-pulse 1s infinite alternate; }
      .badge-success { background: #22c55e; color: #ffffff; }
      .badge-error { background: #ef4444; color: #ffffff; }
      .asr-card-actions {
        display: flex;
        gap: 4px;
      }
      .asr-icon-btn {
        background: transparent;
        border: none;
        color: var(--asr-text-muted);
        cursor: pointer;
        font-size: 12px;
        padding: 2px 5px;
        border-radius: 4px;
      }
      .asr-icon-btn:hover { background: var(--asr-border); color: var(--asr-text); }
      .asr-card-textarea {
        width: 100%;
        min-height: 48px;
        max-height: 120px;
        background: var(--asr-input-bg);
        border: 1px solid var(--asr-sub-border);
        border-radius: 6px;
        color: var(--asr-text);
        padding: 6px;
        font-size: 12px;
        resize: vertical;
        box-sizing: border-box;
        outline: none;
      }
      .asr-card-textarea:focus { border-color: var(--asr-primary); }
      /* 卡片内附件列表 */
      .asr-card-attachments {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 2px;
      }
      .asr-att-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: var(--asr-input-bg);
        border: 1px solid var(--asr-border);
        border-radius: 6px;
        padding: 3px 6px;
        font-size: 11px;
        color: var(--asr-text);
        max-width: 100%;
      }
      .asr-att-thumb {
        width: 32px;
        height: 32px;
        object-fit: cover;
        border-radius: 4px;
        border: 1px solid var(--asr-sub-border);
      }
      .asr-att-del {
        color: #ef4444;
        cursor: pointer;
        font-weight: bold;
        margin-left: 2px;
        padding: 0 3px;
        border-radius: 3px;
      }
      .asr-att-del:hover {
        background: rgba(239, 68, 68, 0.2);
      }
      .asr-footer-cfg {
        padding: 8px 16px;
        background: var(--asr-header-bg);
        border-top: 1px solid var(--asr-sub-border);
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: var(--asr-text-muted);
        flex-shrink: 0;
      }
      .asr-footer-cfg input[type="number"] {
        width: 44px;
        background: var(--asr-input-bg);
        border: 1px solid var(--asr-border);
        color: var(--asr-text);
        border-radius: 4px;
        padding: 2px 4px;
        text-align: center;
      }
      @keyframes asr-pulse {
        0% { opacity: 0.6; }
        100% { opacity: 1; }
      }
      #asr-panel-dropzone-overlay {
        display: none;
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        background: var(--asr-drop-bg);
        backdrop-filter: blur(2px);
        border: 2px dashed var(--asr-primary);
        box-sizing: border-box;
        border-radius: 12px;
        z-index: 50;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        color: var(--asr-primary);
        font-weight: 600;
        font-size: 14px;
        pointer-events: none;
      }
      #asr-batch-modal {
        display: none;
        position: fixed;
        top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.5);
        z-index: 10000000;
        justify-content: center;
        align-items: center;
      }
      .asr-modal-content {
        background: var(--asr-bg);
        border: 1px solid var(--asr-border);
        border-radius: 12px;
        width: 480px;
        max-width: calc(100vw - 32px);
        box-sizing: border-box;
        padding: 16px;
        box-shadow: 0 10px 40px var(--asr-shadow);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .asr-drop-zone {
        border: 2px dashed var(--asr-border);
        border-radius: 8px;
        padding: 16px;
        text-align: center;
        color: var(--asr-primary);
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s;
        background: var(--asr-card-bg);
      }
      .asr-drop-zone.dragover {
        border-color: var(--asr-primary);
        background: var(--asr-drop-bg);
      }
    `;
    document.head.appendChild(style);

    const pill = dom('div', { id: 'asr-toggle-pill' }, [
      dom('span', {}, t('pillTitle')),
      dom('span', { id: 'asr-pill-counter' }, '(0/1)'),
    ]);

    // 对话存档导入文件选择器
    const filePicker = dom('input', {
      type: 'file',
      id: 'asr-file-picker',
      style: { display: 'none' },
      accept: '*/*',
    });

    // 单卡片专属附件选择器
    const cardAttachmentPicker = dom('input', {
      type: 'file',
      id: 'asr-card-file-picker',
      style: { display: 'none' },
      accept: 'image/*,.pdf,.txt,.py,.js,.json,*/*',
    });

    const header = dom('div', { className: 'asr-header', id: 'asr-panel-header' }, [
      dom('h3', {}, [
        dom('span', {}, t('panelTitle')),
        dom('span', { className: 'asr-drag-hint' }, t('dragHint')),
      ]),
      dom('button', { className: 'asr-icon-btn', id: 'asr-close-btn', style: { fontSize: '16px' } }, '✕'),
    ]);

    const dropOverlay = dom('div', { id: 'asr-panel-dropzone-overlay' }, [
      dom('div', { style: { fontSize: '28px', marginBottom: '8px' } }, '📥'),
      dom('div', {}, t('dropOverlayText')),
    ]);

    const panel = dom('div', { id: 'asr-panel' }, [
      header,
      dom('div', { className: 'asr-status-bar' }, [
        dom('span', { id: 'asr-status-text' }, t('statusReady')),
      ]),
      dom('div', { className: 'asr-toolbar' }, [
        dom('button', { className: 'asr-btn asr-btn-primary', id: 'asr-start-btn' }, t('btnStart')),
        dom('button', { className: 'asr-btn asr-btn-accent', id: 'asr-import-file-btn' }, t('btnImportFile')),
        dom('button', { className: 'asr-btn asr-btn-secondary', id: 'asr-open-batch-btn' }, t('btnPasteImport')),
        dom('button', { className: 'asr-btn asr-btn-secondary', id: 'asr-add-card-btn' }, t('btnAddCard')),
        dom('button', { className: 'asr-btn asr-btn-danger', id: 'asr-clear-btn' }, t('btnClear')),
      ]),
      dom('div', { className: 'asr-cards-container', id: 'asr-cards-list' }),
      dropOverlay,
      dom('div', { className: 'asr-footer-cfg' }, [
        dom('span', {}, t('cooldownLabel')),
        dom('input', { type: 'number', id: 'asr-cfg-delay', min: '1', max: '60', value: config.cooldownSeconds }),
        dom('span', {}, t('cooldownUnit')),
        dom('button', {
          className: 'asr-icon-btn',
          id: 'asr-reset-all-btn',
          title: t('resetAllTitle'),
          style: { marginLeft: '6px' },
        }, t('resetAllBtn')),
        dom('button', {
          className: 'asr-icon-btn',
          id: 'asr-done-all-btn',
          title: t('doneAllTitle'),
          style: { color: '#22c55e' },
        }, t('doneAllBtn')),
        dom('label', { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' } }, [
          dom('input', { type: 'checkbox', id: 'asr-cfg-sound', ...(config.soundAlert ? { checked: 'true' } : {}) }),
          t('soundLabel'),
        ]),
      ]),
    ]);

    if (panelPos && typeof panelPos.left === 'number' && typeof panelPos.top === 'number') {
      panel.style.left = `${panelPos.left}px`;
      panel.style.top = `${panelPos.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }

    const batchInput = dom('textarea', {
      id: 'asr-batch-input',
      style: {
        width: '100%',
        height: '160px',
        background: 'var(--asr-input-bg)',
        border: '1px solid var(--asr-border)',
        borderRadius: '6px',
        color: 'var(--asr-text)',
        padding: '8px',
        boxSizing: 'border-box',
        outline: 'none',
      },
      placeholder: t('modalPlaceholder'),
    });

    const dropZone = dom('div', { className: 'asr-drop-zone', id: 'asr-modal-dropzone' }, [
      dom('span', {}, t('modalDropHint')),
    ]);

    const batchModal = dom('div', { id: 'asr-batch-modal' }, [
      dom('div', { className: 'asr-modal-content' }, [
        dom('h4', { style: { margin: '0', color: 'var(--asr-primary)' } }, t('modalTitle')),
        dropZone,
        dom('p', { style: { margin: '0', fontSize: '12px', color: 'var(--asr-text-muted)' } }, [
          t('modalPasteHint'),
        ]),
        batchInput,
        dom('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } }, [
          dom('button', { className: 'asr-btn asr-btn-secondary', id: 'asr-batch-cancel' }, t('btnCancel')),
          dom('button', { className: 'asr-btn asr-btn-primary', id: 'asr-batch-confirm' }, t('btnConfirmImport')),
        ]),
      ]),
    ]);

    const root = dom('div', { id: 'aistudio-runner-root' }, [
      filePicker,
      cardAttachmentPicker,
      pill,
      panel,
      batchModal,
    ]);
    document.body.appendChild(root);

    makeDraggable(panel, header);
    bindUIEvents();
    renderCardList();
    updateUIControls();
    console.log('[AI Studio Runner] UI mounted successfully');
  }

  function bindUIEvents() {
    const pill = document.getElementById('asr-toggle-pill');
    const panel = document.getElementById('asr-panel');
    const closeBtn = document.getElementById('asr-close-btn');
    const dropOverlay = document.getElementById('asr-panel-dropzone-overlay');

    pill.addEventListener('click', () => {
      const willShow = panel.style.display !== 'flex';
      panel.style.display = willShow ? 'flex' : 'none';
      if (willShow) {
        clampPanelPosition(panel);
      }
    });

    window.addEventListener('resize', () => {
      clampPanelPosition(panel);
    });

    closeBtn.addEventListener('click', () => {
      panel.style.display = 'none';
    });

    const startBtn = document.getElementById('asr-start-btn');
    startBtn.addEventListener('click', () => {
      if (isRunning) {
        pauseQueue();
      } else {
        startQueue();
      }
    });

    const filePicker = document.getElementById('asr-file-picker');
    const importBtn = document.getElementById('asr-import-file-btn');
    importBtn.addEventListener('click', () => {
      filePicker.value = '';
      filePicker.click();
    });

    filePicker.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) readFileAndImport(file);
    });

    // -----------------------------------------------------------------------
    // 全面板拖拽对话存档文件 (严格捕获并截断冒泡)
    // -----------------------------------------------------------------------
    const stopDragLeak = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    let dragCounter = 0;
    panel.addEventListener('dragenter', (e) => {
      stopDragLeak(e);
      dragCounter++;
      dropOverlay.style.display = 'flex';
    }, true);

    panel.addEventListener('dragover', (e) => {
      stopDragLeak(e);
    }, true);

    panel.addEventListener('dragleave', (e) => {
      stopDragLeak(e);
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        dropOverlay.style.display = 'none';
      }
    }, true);

    panel.addEventListener('drop', (e) => {
      stopDragLeak(e);
      dragCounter = 0;
      dropOverlay.style.display = 'none';
      const file = e.dataTransfer?.files?.[0];
      if (file) readFileAndImport(file);
    }, true);

    pill.addEventListener('dragenter', stopDragLeak, true);
    pill.addEventListener('dragover', (e) => {
      stopDragLeak(e);
      pill.style.transform = 'scale(1.05)';
    }, true);
    pill.addEventListener('dragleave', (e) => {
      stopDragLeak(e);
      pill.style.transform = '';
    }, true);
    pill.addEventListener('drop', (e) => {
      stopDragLeak(e);
      pill.style.transform = '';
      panel.style.display = 'flex';
      clampPanelPosition(panel);
      const file = e.dataTransfer?.files?.[0];
      if (file) readFileAndImport(file);
    }, true);

    const modalDropZone = document.getElementById('asr-modal-dropzone');
    modalDropZone.addEventListener('click', () => {
      filePicker.value = '';
      filePicker.click();
    });
    modalDropZone.addEventListener('dragenter', stopDragLeak, true);
    modalDropZone.addEventListener('dragover', (e) => {
      stopDragLeak(e);
      modalDropZone.classList.add('dragover');
    }, true);
    modalDropZone.addEventListener('dragleave', (e) => {
      stopDragLeak(e);
      modalDropZone.classList.remove('dragover');
    }, true);
    modalDropZone.addEventListener('drop', (e) => {
      stopDragLeak(e);
      modalDropZone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) readFileAndImport(file);
    }, true);

    document.getElementById('asr-add-card-btn').addEventListener('click', () => {
      cards.push({ id: Date.now(), text: '', files: [], status: 'pending' });
      renderCardList();
      saveState();
    });

    document.getElementById('asr-clear-btn').addEventListener('click', () => {
      if (confirm(t('confirmClear'))) {
        pauseQueue(t('statusCleared'));
        cards = [{ id: Date.now(), text: '', files: [], status: 'pending' }];
        renderCardList();
        saveState();
      }
    });

    const delayInput = document.getElementById('asr-cfg-delay');
    delayInput.addEventListener('change', () => {
      const val = parseInt(delayInput.value, 10);
      config.cooldownSeconds = isNaN(val) || val < 1 ? 5 : val;
      saveState();
    });

    const soundInput = document.getElementById('asr-cfg-sound');
    soundInput.addEventListener('change', () => {
      config.soundAlert = soundInput.checked;
      saveState();
    });

    document.getElementById('asr-reset-all-btn').addEventListener('click', () => {
      if (isRunning) pauseQueue(t('statusPausedResetAll'));
      cards.forEach((c) => {
        c.status = 'pending';
        delete c.errorMsg;
      });
      renderCardList();
      saveState();
      updateGlobalStatus(t('statusResetAll'));
    });

    document.getElementById('asr-done-all-btn').addEventListener('click', () => {
      if (isRunning) pauseQueue(t('statusPausedDoneAll'));
      cards.forEach((c) => {
        c.status = 'success';
        delete c.errorMsg;
      });
      renderCardList();
      saveState();
      updateGlobalStatus(t('statusDoneAll'), '#22c55e');
    });

    const batchModal = document.getElementById('asr-batch-modal');
    document.getElementById('asr-open-batch-btn').addEventListener('click', () => {
      batchModal.style.display = 'flex';
      const input = document.getElementById('asr-batch-input');
      input.value = '';
      input.focus();
    });

    document.getElementById('asr-batch-cancel').addEventListener('click', () => {
      batchModal.style.display = 'none';
    });

    document.getElementById('asr-batch-confirm').addEventListener('click', () => {
      const raw = document.getElementById('asr-batch-input').value;
      const result = parseConversationData(raw, t('sourceTextPaste'));
      if (result.success) {
        applyImportedTurns(result, t('sourceTextPaste'));
        batchModal.style.display = 'none';
      } else {
        alert(result.msg || t('errUnrecognizedText'));
      }
    });
  }

  function updateUIControls() {
    const startBtn = document.getElementById('asr-start-btn');
    if (!startBtn) return;
    if (isRunning) {
      startBtn.textContent = t('btnPause');
      startBtn.className = 'asr-btn asr-btn-pause';
    } else {
      startBtn.textContent = t('btnStart');
      startBtn.className = 'asr-btn asr-btn-primary';
    }

    const completedCount = cards.filter((c) => c.status === 'success').length;
    const pillCounter = document.getElementById('asr-pill-counter');
    if (pillCounter) {
      pillCounter.textContent = `(${completedCount}/${cards.length})`;
    }
  }

  // -------------------------------------------------------------------------
  // 10. 渲染卡片列表 (含附件缩略图、Ctrl+V 截图粘贴、拖入单张卡片)
  // -------------------------------------------------------------------------
  function renderCardList() {
    const container = document.getElementById('asr-cards-list');
    if (!container) return;
    container.textContent = '';

    cards.forEach((card, index) => {
      if (!card.files) card.files = [];

      let badgeClass = 'badge-pending';
      let badgeText = t('badgePending');
      if (card.status === 'running') {
        badgeClass = 'badge-running';
        badgeText = t('badgeRunning');
      } else if (card.status === 'success') {
        badgeClass = 'badge-success';
        badgeText = t('badgeSuccess');
      } else if (card.status === 'error') {
        badgeClass = 'badge-error';
        badgeText = t('badgeError');
      }

      const textarea = dom('textarea', {
        className: 'asr-card-textarea',
        placeholder: t('cardPlaceholder'),
      }, card.text || '');

      // 1. 支持在文本框内按 Ctrl+V 粘贴截图附件
      textarea.addEventListener('paste', (e) => {
        const items = e.clipboardData?.items;
        if (items) {
          for (const item of items) {
            if (item.kind === 'file') {
              const file = item.getAsFile();
              if (file) {
                e.preventDefault();
                addFileToCard(card, file);
                return;
              }
            }
          }
        }
      });

      textarea.addEventListener('input', (e) => {
        card.text = e.target.value;
        saveState();
      });

      // 操作按键
      const btnUp = dom('button', { className: 'asr-icon-btn', title: t('titleUp') }, '↑');
      btnUp.addEventListener('click', () => {
        if (index > 0) {
          const tCard = cards[index]; cards[index] = cards[index - 1]; cards[index - 1] = tCard;
          renderCardList(); saveState();
        }
      });

      const btnDown = dom('button', { className: 'asr-icon-btn', title: t('titleDown') }, '↓');
      btnDown.addEventListener('click', () => {
        if (index < cards.length - 1) {
          const tCard = cards[index]; cards[index] = cards[index + 1]; cards[index + 1] = tCard;
          renderCardList(); saveState();
        }
      });

      // 📎 附件按钮：为单张卡片选择文件
      const btnAttach = dom('button', { className: 'asr-icon-btn', title: t('titleAttach') }, '📎');
      btnAttach.addEventListener('click', () => {
        const picker = document.getElementById('asr-card-file-picker');
        picker.value = '';
        picker.onchange = (e) => {
          const file = e.target.files?.[0];
          if (file) addFileToCard(card, file);
        };
        picker.click();
      });

      const btnReset = dom('button', {
        className: 'asr-icon-btn',
        title: t('titleReset'),
        style: card.status === 'pending' ? { opacity: '0.35' } : {},
      }, '↺');
      btnReset.addEventListener('click', () => {
        card.status = 'pending';
        delete card.errorMsg;
        renderCardList(); saveState();
      });

      const btnMarkDone = dom('button', {
        className: 'asr-icon-btn',
        title: t('titleMarkDone'),
        style: { color: '#22c55e', ...(card.status === 'success' ? { opacity: '0.35' } : {}) },
      }, '✓');
      btnMarkDone.addEventListener('click', () => {
        card.status = 'success';
        delete card.errorMsg;
        renderCardList(); saveState();
      });

      const btnDel = dom('button', { className: 'asr-icon-btn', title: t('titleDelete'), style: { color: '#ef4444' } }, '✕');
      btnDel.addEventListener('click', () => {
        cards.splice(index, 1);
        if (cards.length === 0) cards.push({ id: Date.now(), text: '', files: [], status: 'pending' });
        renderCardList(); saveState();
      });

      // 附件展示区
      let attachmentsContainer = null;
      if (card.files && card.files.length > 0) {
        const fileChips = card.files.map((f, fIdx) => {
          const isImg = f.type && f.type.startsWith('image/');
          const delBtn = dom('span', { className: 'asr-att-del', title: t('titleDeleteAtt') }, '✕');
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.files.splice(fIdx, 1);
            renderCardList();
            saveState();
          });

          return dom('div', { className: 'asr-att-chip' }, [
            isImg
              ? dom('img', { className: 'asr-att-thumb', src: f.dataUrl, alt: f.name })
              : dom('span', {}, '📄'),
            dom('span', { style: { maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, f.name),
            dom('span', { style: { color: 'var(--asr-text-muted)', fontSize: '10px' } }, `(${formatFileSize(f.size)})`),
            delBtn,
          ]);
        });
        attachmentsContainer = dom('div', { className: 'asr-card-attachments' }, fileChips);
      }

      const statusBadge = dom('span', {
        className: `asr-card-badge ${badgeClass}`,
        title: t('titleToggleBadge'),
        style: { cursor: 'pointer' },
      }, badgeText);
      statusBadge.addEventListener('click', () => {
        card.status = card.status === 'success' ? 'pending' : 'success';
        delete card.errorMsg;
        renderCardList(); saveState();
      });

      const cardEl = dom('div', { className: `asr-card ${card.status}`, id: `asr-card-item-${index}` }, [
        dom('div', { className: 'asr-card-top' }, [
          dom('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } }, [
            dom('strong', { style: { color: 'var(--asr-primary)' } }, `#${index + 1}`),
            statusBadge,
          ]),
          dom('div', { className: 'asr-card-actions' }, [btnUp, btnDown, btnAttach, btnReset, btnMarkDone, btnDel]),
        ]),
        textarea,
        attachmentsContainer,
        card.errorMsg && card.status === 'error'
          ? dom('div', { style: { fontSize: '11px', color: '#ef4444' } }, `⚠️ ${card.errorMsg}`)
          : null,
      ]);

      // 2. 支持单独往这张卡片上拖入图片/文件附件
      cardEl.addEventListener('dragenter', (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        cardEl.classList.add('drag-target');
      }, true);
      cardEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }, true);
      cardEl.addEventListener('dragleave', (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        cardEl.classList.remove('drag-target');
      }, true);
      cardEl.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        cardEl.classList.remove('drag-target');
        const file = e.dataTransfer?.files?.[0];
        if (file) addFileToCard(card, file);
      }, true);

      container.appendChild(cardEl);
    });

    updateUIControls();
    clampPanelPosition(document.getElementById('asr-panel'));
  }

  // -------------------------------------------------------------------------
  // 11. 循环检查并挂载
  // -------------------------------------------------------------------------
  let retryCount = 0;
  const initInterval = setInterval(() => {
    retryCount++;
    if (document.body) {
      clearInterval(initInterval);
      injectUI();
    } else if (retryCount > 60) {
      clearInterval(initInterval);
    }
  }, 300);
})();
