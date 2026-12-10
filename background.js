let state = {
  isPlaying: false,
  isPaused: false,
  sentences: [],
  currentIndex: 0,
  options: {
    rate: 1.0,
    pitch: 1.0,
    voiceName: "",
    devRead: false
  },
  readerTabId: null
};

// Pronunciations
const BASE = {
  "id": "ID", "ids": "IDs", "uuid": "U U ID",
  "url": "U R L", "api": "A P I", "http": "H T T P", "https": "H T T P S",
  "json": "jason", "yaml": "yamel", "yml": "yamel",
  "html": "H T M L", "css": "C S S", "js": "J S", "ts": "T S", "py": "pie",
  "sql": "sequel", "db": "D B", "ui": "U I", "os": "O S",
  "macos": "mac O S", "ios": "i O S",
  "c#": "C sharp", ".net": "dot net",
  "kubectl": "cube control", "k8s": "kates",
  "nginx": "engine x", "redis": "rediss",
  "github": "git hub", "npm": "N P M",
  ".py": "dot pie", ".js": "dot J S", ".ts": "dot T S",
  ".json": "dot jason", ".md": "dot M D",
  "readme.md": "readme M D"
};

const NORMAL_SYMBOLS = {
  "→": "arrow", "←": "left arrow", "↑": "up arrow", "↓": "down arrow",
  "✓": "checkmark", "✔": "checkmark", "✅": "checkmark",
  "✗": "cross", "✘": "cross", "❌": "cross",
  "★": "star", "⭐": "star",
  "©": "copyright", "®": "registered", "™": "trademark",
  "…": " ", "—": " dash ", "–": " dash "
};

const DEV_SYMBOLS = {
  "→": "arrow", "=>": "arrow function", "->": "returns",
  "✓": "check", "✅": "yes", "✗": "no", "❌": "no",
  "===": "strict equal", "!==": "strict not equal",
  "==": "equal", "!=": "not equal",
  "&&": "and", "||": "or",
  "++": "plus plus", "--": "minus minus"
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "auraread-selection",
    title: "Read with AuraRead",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "auraread-selection" && info.selectionText) {
    // Just speak — do NOT auto open reader
    startReading(info.selectionText, null);
  }
});

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "play-pause") togglePlayPause();
  else if (cmd === "stop") stopReading();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "speak") {
    startReading(msg.text, null, msg.options);
    sendResponse({ ok: true });
  }
  else if (msg.action === "stop") {
    stopReading();
    sendResponse({ ok: true });
  }
  else if (msg.action === "toggle") {
    togglePlayPause();
    sendResponse({ ok: true, isPlaying: state.isPlaying, isPaused: state.isPaused });
  }
  else if (msg.action === "getState") {
    sendResponse({
      isPlaying: state.isPlaying,
      isPaused: state.isPaused,
      currentIndex: state.currentIndex,
      total: state.sentences.length,
      options: state.options
    });
  }
  else if (msg.action === "getVoices") {
    chrome.tts.getVoices(v => sendResponse(v));
    return true;
  }
  else if (msg.action === "getSelection") {
    chrome.scripting.executeScript({
      target: { tabId: msg.tabId },
      func: () => window.getSelection().toString()
    }).then(r => sendResponse(r[0]?.result || ""));
    return true;
  }
  else if (msg.action === "readPage") {
    chrome.scripting.executeScript({
      target: { tabId: msg.tabId },
      func: extractPage
    }).then(r => {
      const text = r[0]?.result || "";
      if (text.trim()) {
        startReading(text, null, msg.options);
        sendResponse({ ok: true });
      } else {
        sendResponse({ ok: false });
      }
    });
    return true;
  }
  else if (msg.action === "openReaderTab") {
    openReaderTab();
    sendResponse({ ok: true });
  }
  else if (msg.action === "seekTo") {
    if (msg.index >= 0 && msg.index < state.sentences.length) {
      state.currentIndex = msg.index;
      state.isPaused = false;
      state.isPlaying = true;
      chrome.tts.stop();
      speakNext();
    }
    sendResponse({ ok: true });
  }
  else if (msg.action === "setOptions") {
    Object.assign(state.options, msg.options || {});
    chrome.storage.sync.set(state.options);
    sendResponse({ ok: true });
  }
  return true;
});

function extractPage() {
  const selectors = ["article", "main", "[role=main]", ".post-content", ".entry-content", ".article-body", ".content"];
  let root = null;
  for (const s of selectors) {
    const el = document.querySelector(s);
    if (el && el.innerText && el.innerText.length > 150) {
      root = el;
      break;
    }
  }
  if (!root) root = document.body;

  const clone = root.cloneNode(true);
  clone.querySelectorAll("script,style,noscript,iframe,nav,footer,header,aside,form,button,input,.ad,.ads,.sidebar,.menu,.comments").forEach(e => e.remove());
  return (clone.innerText || "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 70000);
}

function applyPronunciations(text, devRead) {
  let t = text;
  const dict = { ...BASE, ...(devRead ? DEV_SYMBOLS : NORMAL_SYMBOLS) };
  const keys = Object.keys(dict).sort((a, b) => b.length - a.length);

  for (const key of keys) {
    const spoken = dict[key];
    const flags = /[A-Z]/.test(key) ? "g" : "gi";
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|[^\\w])(${escaped})(?=[^\\w]|$)`, flags);
    t = t.replace(re, (_, pre) => pre + spoken);
  }

  if (devRead) {
    t = t
      .replace(/=>/g, " arrow function ")
      .replace(/->/g, " returns ")
      .replace(/===/g, " strict equal ")
      .replace(/!==/g, " strict not equal ")
      .replace(/==/g, " equal ")
      .replace(/!=/g, " not equal ")
      .replace(/&&/g, " and ")
      .replace(/\|\|/g, " or ");
  }

  t = t
    .replace(/```[\s\S]*?```/g, " code block ")
    .replace(/`([^`]+)`/g, " $1 ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "");

  return t.replace(/\s{2,}/g, " ").trim();
}

function splitSentences(text) {
  const parts = text.split(/\n+/);
  const out = [];
  for (const p of parts) {
    const cleaned = p.trim();
    if (!cleaned) continue;
    const matches = cleaned.match(/[^.!?]+[.!?]+[\])'"]*|.+$/g);
    if (matches) matches.forEach(m => { const s = m.trim(); if (s) out.push(s); });
    else out.push(cleaned);
  }
  return out.length ? out : [text];
}

async function startReading(text, tabId, options = {}) {
  // Load latest settings
  const stored = await chrome.storage.sync.get({
    voiceName: "",
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    devRead: false
  });

  state.options = {
    voiceName: options.voiceName || stored.voiceName || undefined,
    rate: Number(options.rate ?? stored.rate) || 1.0,
    pitch: Number(options.pitch ?? stored.pitch) || 1.0,
    volume: Number(options.volume ?? stored.volume) || 1.0,
    devRead: !!(options.devRead ?? stored.devRead)
  };

  // Persist
  chrome.storage.sync.set(state.options);

  const prepared = applyPronunciations(text, state.options.devRead);
  state.sentences = splitSentences(prepared);
  state.currentIndex = 0;
  state.isPlaying = true;
  state.isPaused = false;

  // Notify reader tab if open
  notifyReader();

  speakNext();
}

function speakNext() {
  if (!state.isPlaying || state.isPaused) return;
  if (state.currentIndex >= state.sentences.length) {
    stopReading();
    return;
  }

  const sentence = state.sentences[state.currentIndex];
  notifyReader();

  chrome.tts.speak(sentence, {
    voiceName: state.options.voiceName || undefined,
    rate: state.options.rate,
    pitch: state.options.pitch,
    volume: state.options.volume,
    enqueue: false,
    onEvent: (e) => {
      if (e.type === "end" || e.type === "error") {
        state.currentIndex++;
        speakNext();
      }
    }
  });
}

function pauseReading() {
  if (state.isPlaying && !state.isPaused) {
    chrome.tts.pause();
    state.isPaused = true;
    notifyReader();
  }
}
function resumeReading() {
  if (state.isPlaying && state.isPaused) {
    chrome.tts.resume();
    state.isPaused = false;
    notifyReader();
  }
}
function togglePlayPause() {
  if (!state.isPlaying) return;
  if (state.isPaused) resumeReading();
  else pauseReading();
}
function stopReading() {
  chrome.tts.stop();
  state.isPlaying = false;
  state.isPaused = false;
  state.currentIndex = 0;
  notifyReader();
}

function notifyReader() {
  if (state.readerTabId) {
    chrome.tabs.sendMessage(state.readerTabId, {
      action: "update",
      sentences: state.sentences,
      index: state.currentIndex,
      isPlaying: state.isPlaying,
      isPaused: state.isPaused
    }).catch(() => {
      state.readerTabId = null;
    });
  }
}

async function openReaderTab() {
  // Re-use existing reader tab if possible
  if (state.readerTabId) {
    try {
      const tab = await chrome.tabs.get(state.readerTabId);
      if (tab) {
        chrome.tabs.update(state.readerTabId, { active: true });
        notifyReader();
        return;
      }
    } catch (e) {
      state.readerTabId = null;
    }
  }

  const tab = await chrome.tabs.create({
    url: chrome.runtime.getURL("reader.html"),
    active: true
  });
  state.readerTabId = tab.id;

  // Give the page a moment to load then send data
  setTimeout(() => notifyReader(), 400);
}

// Clean up when reader tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === state.readerTabId) {
    state.readerTabId = null;
  }
});
