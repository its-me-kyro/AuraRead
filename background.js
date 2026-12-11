importScripts("dev-read.js");

const DEFAULT_OPTIONS = Object.freeze({
  voiceName: "",
  rate: 1,
  pitch: 1,
  volume: 1,
  devRead: false,
  codeLanguage: "auto",
  symbolLevel: "balanced",
  speakSemicolons: true,
  digitByDigit: false,
  sqlPronunciation: "sequel"
});

let state = {
  isPlaying: false,
  isPaused: false,
  sentences: [],
  currentIndex: 0,
  options: { ...DEFAULT_OPTIONS },
  readerTabId: null,
  readingId: 0,
  voiceLang: "",
  sessionId: 0,
  lastError: ""
};

chrome.runtime.onInstalled.addListener(() => createContextMenus());
chrome.runtime.onStartup.addListener(() => createContextMenus());

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "auraread-selection",
      title: "Read selected text with AuraRead",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "auraread-page",
      title: "Read this page with AuraRead",
      contexts: ["page"]
    });
  });
}

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "auraread-selection" && info.selectionText) {
    startReading(info.selectionText).catch(handleStartupError);
  } else if (info.menuItemId === "auraread-page") {
    readActivePage().catch(handleStartupError);
  }
});

chrome.commands.onCommand.addListener((command) => {
  handleCommand(command).catch(error => console.warn(`AuraRead command failed (${command}):`, error));
});

async function handleCommand(command) {
  switch (command) {
    case "play-pause":
      if (state.isPlaying) togglePlayPause();
      else if (state.sentences.length) seekTo(Math.min(state.currentIndex, state.sentences.length - 1));
      else await readActiveSelection();
      break;
    case "pause":
      pauseReading();
      break;
    case "resume":
      resumeReading();
      break;
    case "stop":
      stopReading();
      break;
    case "read-page":
      await readActivePage();
      break;
    case "read-selection":
      await readActiveSelection();
      break;
    case "open-reader":
      await openReaderTab();
      break;
    case "close-reader":
      await closeReaderTab();
      break;
    case "toggle-reader":
      await toggleReaderTab();
      break;
    case "next-sentence":
      seekTo(state.currentIndex + 1);
      break;
    case "previous-sentence":
      seekTo(Math.max(0, state.currentIndex - 1));
      break;
    case "repeat-sentence":
      seekTo(state.currentIndex);
      break;
    case "speed-up":
      await adjustSetting("rate", 0.1, 0.5, 2.5);
      break;
    case "speed-down":
      await adjustSetting("rate", -0.1, 0.5, 2.5);
      break;
    case "volume-up":
      await adjustSetting("volume", 0.1, 0, 1);
      break;
    case "volume-down":
      await adjustSetting("volume", -0.1, 0, 1);
      break;
    case "toggle-dev-read":
      await toggleOption("devRead");
      break;
    case "toggle-symbol-detail":
      await toggleSymbolLevel();
      break;
  }
}

function handleStartupError(error) {
  console.error("AuraRead playback could not start:", error);
  state.isPlaying = false;
  state.isPaused = false;
  state.lastError = error?.message || "Speech could not be started.";
  notifyReader();
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg.action !== "string") return false;

  if (msg.action === "speak") {
    startReading(msg.text, msg.options)
      .then(ok => sendResponse({ ok: !!ok, isPlaying: state.isPlaying }))
      .catch(error => {
        handleStartupError(error);
        sendResponse({ ok: false, error: error?.message || "Speech could not be started." });
      });
    return true;
  }

  if (msg.action === "stop") {
    stopReading();
    sendResponse({ ok: true });
    return false;
  }

  if (msg.action === "toggle") {
    if (state.isPlaying) togglePlayPause();
    else if (state.sentences.length) seekTo(Math.min(state.currentIndex, state.sentences.length - 1));
    else readActiveSelection().catch(handleStartupError);
    sendResponse({ ok: true, isPlaying: state.isPlaying, isPaused: state.isPaused });
    return false;
  }

  if (msg.action === "pause") {
    pauseReading();
    sendResponse({ ok: true });
    return false;
  }

  if (msg.action === "resume") {
    resumeReading();
    sendResponse({ ok: true });
    return false;
  }

  if (msg.action === "getState") {
    sendResponse({
      isPlaying: state.isPlaying,
      isPaused: state.isPaused,
      currentIndex: state.currentIndex,
      index: state.currentIndex,
      total: state.sentences.length,
      options: state.options,
      sentences: state.sentences,
      readingId: state.readingId,
      lastError: state.lastError
    });
    return false;
  }

  if (msg.action === "getVoices") {
    chrome.tts.getVoices(voices => sendResponse(Array.isArray(voices) ? voices : []));
    return true;
  }

  if (msg.action === "getSelection") {
    chrome.scripting.executeScript({
      target: { tabId: msg.tabId },
      func: () => window.getSelection()?.toString() || ""
    }).then(results => sendResponse(results?.[0]?.result || ""))
      .catch(() => sendResponse(""));
    return true;
  }

  if (msg.action === "readPage") {
    readPageInTab(msg.tabId, msg.options)
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not access this page." }));
    return true;
  }

  if (msg.action === "readActivePage") {
    readActivePage(msg.options)
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not access this page." }));
    return true;
  }

  if (msg.action === "openReaderTab") {
    openReaderTab()
      .then(() => sendResponse({ ok: true }))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not open the reader." }));
    return true;
  }

  if (msg.action === "closeReaderTab") {
    closeReaderTab()
      .then(() => sendResponse({ ok: true }))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not close the reader." }));
    return true;
  }

  if (msg.action === "toggleReaderTab") {
    toggleReaderTab()
      .then(open => sendResponse({ ok: true, open }))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not toggle the reader." }));
    return true;
  }

  if (msg.action === "seekTo") {
    seekTo(Number(msg.index));
    sendResponse({ ok: true });
    return false;
  }

  if (msg.action === "adjustRate") {
    adjustSetting("rate", Number(msg.delta) || 0, 0.5, 2.5)
      .then(() => sendResponse({ ok: true, rate: state.options.rate }));
    return true;
  }

  if (msg.action === "setOptions") {
    updateOptions(msg.options || {})
      .then(() => sendResponse({ ok: true, options: state.options }))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Could not save settings." }));
    return true;
  }

  if (msg.action === "testSpeech") {
    const sample = String(msg.text || "const message = 'Hello';\nconsole.log(message);");
    startReading(sample, msg.options || state.options)
      .then(ok => sendResponse({ ok }))
      .catch(error => sendResponse({ ok: false, error: error?.message || "Preview failed." }));
    return true;
  }

  return false;
});

async function readActiveSelection() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) return false;
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection()?.toString() || ""
    });
    const selectedText = results?.[0]?.result?.trim();
    if (selectedText) return startReading(selectedText);
    return false;
  } catch (error) {
    console.warn("AuraRead could not read the active selection:", error);
    return false;
  }
}

async function readActivePage(options = {}) {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) return { ok: false, error: "No active tab was found." };
  return readPageInTab(tab.id, options);
}

async function readPageInTab(tabId, options = {}) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: extractPage
    });
    const text = results?.[0]?.result || "";
    if (!text.trim()) return { ok: false, error: "No readable page text was found." };
    const ok = await startReading(text, options);
    return { ok };
  } catch (error) {
    return { ok: false, error: "This page is protected or does not allow extension access." };
  }
}

function extractPage() {
  const selectors = [
    "article", "main", "[role=main]", ".post-content", ".entry-content",
    ".article-body", ".article-content", ".content"
  ];
  let root = null;
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && (element.innerText || "").trim().length > 150) {
      root = element;
      break;
    }
  }
  if (!root) root = document.body;
  if (!root) return "";

  const clone = root.cloneNode(true);
  clone.querySelectorAll([
    "script", "style", "noscript", "iframe", "nav", "footer", "aside",
    "form", "button", "input", "select", "textarea", "[aria-hidden=true]",
    ".ad", ".ads", ".advertisement", ".sidebar", ".menu", ".comments",
    ".cookie", ".newsletter", ".social-share", "[role=navigation]"
  ].join(",")).forEach(element => element.remove());
  clone.querySelectorAll(":scope > header, [role=banner]").forEach(element => element.remove());

  // Convert preformatted code to explicit fences so Developer Reading can preserve and process it.
  clone.querySelectorAll("pre").forEach(pre => {
    const codeElement = pre.querySelector("code");
    const classNames = `${pre.className || ""} ${codeElement?.className || ""}`;
    const languageMatch = classNames.match(/(?:language|lang)-([a-zA-Z0-9_+#.-]+)/i);
    const language = languageMatch ? languageMatch[1] : "";
    const codeText = pre.innerText || codeElement?.textContent || "";
    pre.replaceWith(document.createTextNode(`\n\`\`\`${language}\n${codeText}\n\`\`\`\n`));
  });
  return (clone.innerText || "")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, "    ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 70000);
}

async function loadOptions() {
  const stored = await chrome.storage.sync.get(DEFAULT_OPTIONS);
  return { ...DEFAULT_OPTIONS, ...stored };
}

async function updateOptions(nextOptions) {
  const safe = {};
  for (const key of Object.keys(DEFAULT_OPTIONS)) {
    if (Object.prototype.hasOwnProperty.call(nextOptions, key)) safe[key] = nextOptions[key];
  }
  state.options = { ...state.options, ...safe };
  await chrome.storage.sync.set(safe);
  return state.options;
}

async function startReading(text, options = {}) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return false;

  const requestId = ++state.sessionId;
  chrome.tts.stop();
  state.isPlaying = false;
  state.isPaused = false;
  state.lastError = "";

  const stored = await loadOptions();
  if (requestId !== state.sessionId) return false;
  state.options = { ...stored, ...options };
  state.options.rate = clamp(Number(state.options.rate) || 1, 0.5, 2.5);
  state.options.pitch = clamp(Number(state.options.pitch) || 1, 0.5, 2);
  state.options.volume = clamp(Number(state.options.volume ?? 1), 0, 1);
  await chrome.storage.sync.set(state.options);
  if (requestId !== state.sessionId) return false;

  const voices = await new Promise(resolve => {
    try {
      chrome.tts.getVoices(list => resolve(Array.isArray(list) ? list : []));
    } catch (_error) {
      resolve([]);
    }
  });
  if (requestId !== state.sessionId) return false;

  let selectedVoice = null;
  if (state.options.voiceName) {
    selectedVoice = voices.find(voice => voice.voiceName === state.options.voiceName) || null;
    if (!selectedVoice) state.options.voiceName = "";
  }
  state.voiceLang = selectedVoice?.lang || "";

  const prepared = globalThis.AuraReadPronunciation.transform(cleanText, state.options);
  state.readingId++;
  state.sentences = splitSentences(prepared);
  state.currentIndex = 0;
  state.isPlaying = true;
  state.isPaused = false;
  state.lastError = "";
  notifyReader();

  await new Promise(resolve => setTimeout(resolve, 0));
  if (requestId !== state.sessionId) return false;
  speakNext(requestId);
  return true;
}

function splitSentences(text) {
  const segments = String(text || "").split(/(?<=[.!?])\s+|\n{2,}/u).map(part => part.trim()).filter(Boolean);
  const output = [];
  for (const segment of segments) {
    if (segment.length <= 320) {
      output.push(segment);
      continue;
    }
    const words = segment.split(/\s+/);
    let current = "";
    for (const word of words) {
      if (word.length > 280) {
        if (current) output.push(current);
        current = "";
        for (let offset = 0; offset < word.length; offset += 280) {
          const part = word.slice(offset, offset + 280);
          if (part.length === 280) output.push(part);
          else current = part;
        }
        continue;
      }
      if (current && `${current} ${word}`.length > 280) {
        output.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) output.push(current);
  }
  return output.length ? output : [String(text || "")];
}

function speakNext(sessionId = state.sessionId) {
  if (sessionId !== state.sessionId || !state.isPlaying || state.isPaused) return;
  if (state.currentIndex >= state.sentences.length) {
    state.isPlaying = false;
    state.isPaused = false;
    state.currentIndex = Math.max(0, state.sentences.length - 1);
    notifyReader();
    return;
  }

  const sentence = state.sentences[state.currentIndex];
  notifyReader();
  try {
    chrome.tts.speak(sentence, {
      voiceName: state.options.voiceName || undefined,
      lang: state.voiceLang || undefined,
      rate: state.options.rate,
      pitch: state.options.pitch,
      volume: state.options.volume,
      enqueue: false,
      onEvent: event => {
        if (sessionId !== state.sessionId) return;
        if (event.type === "start") {
          state.isPlaying = true;
          state.isPaused = false;
          state.lastError = "";
          notifyReader();
        } else if (event.type === "end") {
          state.currentIndex++;
          speakNext(sessionId);
        } else if (event.type === "error") {
          state.isPlaying = false;
          state.isPaused = false;
          state.lastError = event.errorMessage || "The selected speech voice failed.";
          notifyReader();
        } else if (event.type === "interrupted" || event.type === "cancelled") {
          if (sessionId === state.sessionId) {
            state.isPlaying = false;
            state.isPaused = false;
            notifyReader();
          }
        }
      }
    });
  } catch (error) {
    if (sessionId === state.sessionId) {
      state.isPlaying = false;
      state.isPaused = false;
      state.lastError = error?.message || "The browser could not start speech.";
      notifyReader();
    }
  }
}

function pauseReading() {
  if (!state.isPlaying || state.isPaused) return;
  chrome.tts.pause();
  state.isPaused = true;
  notifyReader();
}

function resumeReading() {
  if (!state.isPlaying || !state.isPaused) return;
  chrome.tts.resume();
  state.isPaused = false;
  notifyReader();
}

function togglePlayPause() {
  if (state.isPaused) resumeReading();
  else if (state.isPlaying) pauseReading();
}

function stopReading() {
  state.sessionId++;
  chrome.tts.stop();
  state.isPlaying = false;
  state.isPaused = false;
  state.currentIndex = 0;
  notifyReader();
}

function seekTo(index) {
  if (!Number.isInteger(index) || index < 0 || index >= state.sentences.length) return;
  state.currentIndex = index;
  state.isPlaying = true;
  state.isPaused = false;
  state.sessionId++;
  chrome.tts.stop();
  speakNext(state.sessionId);
}

async function adjustSetting(key, delta, min, max) {
  const options = await loadOptions();
  const nextValue = clamp((Number(options[key]) || 0) + delta, min, max);
  state.options = { ...options, [key]: Number(nextValue.toFixed(2)) };
  await chrome.storage.sync.set({ [key]: state.options[key] });
  if (key === "rate" && state.isPlaying && !state.isPaused) seekTo(state.currentIndex);
  notifyReader();
}

async function toggleOption(key) {
  const options = await loadOptions();
  await updateOptions({ [key]: !options[key] });
}

async function toggleSymbolLevel() {
  const options = await loadOptions();
  const levels = ["balanced", "detailed", "strict"];
  const current = levels.includes(options.symbolLevel) ? options.symbolLevel : "balanced";
  const next = levels[(levels.indexOf(current) + 1) % levels.length];
  await updateOptions({ symbolLevel: next, devRead: true });
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

async function getReaderTab() {
  const readerUrl = chrome.runtime.getURL("reader.html");
  if (state.readerTabId) {
    try {
      const current = await chrome.tabs.get(state.readerTabId);
      if (current.url === readerUrl) return current;
      state.readerTabId = null;
    } catch (_error) {
      state.readerTabId = null;
    }
  }
  const openTabs = await chrome.tabs.query({});
  const tab = openTabs.find(candidate => candidate.url === readerUrl) || null;
  if (tab?.id) state.readerTabId = tab.id;
  return tab;
}

async function openReaderTab() {
  const existing = await getReaderTab();
  if (existing?.id) {
    await chrome.tabs.update(existing.id, { active: true });
    notifyReader();
    return existing;
  }
  const tab = await chrome.tabs.create({ url: chrome.runtime.getURL("reader.html"), active: true });
  state.readerTabId = tab.id;
  setTimeout(() => notifyReader(), 350);
  return tab;
}

async function closeReaderTab() {
  const tab = await getReaderTab();
  if (tab?.id) await chrome.tabs.remove(tab.id);
  state.readerTabId = null;
}

async function toggleReaderTab() {
  const tab = await getReaderTab();
  if (tab?.id) {
    await closeReaderTab();
    return false;
  }
  await openReaderTab();
  return true;
}

function notifyReader() {
  if (!state.readerTabId) return;
  chrome.tabs.sendMessage(state.readerTabId, {
    action: "update",
    sentences: state.sentences,
    readingId: state.readingId,
    index: state.currentIndex,
    isPlaying: state.isPlaying,
    isPaused: state.isPaused,
    options: state.options,
    lastError: state.lastError
  }).catch(() => {
    // The Reader document may not have installed its listener yet. Keep the
    // tab identity; the onUpdated handler below sends the next state snapshot.
  });
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tabId === state.readerTabId && changeInfo.status === "complete" &&
      tab.url === chrome.runtime.getURL("reader.html")) {
    notifyReader();
  }
});

chrome.tabs.onRemoved.addListener(tabId => {
  if (tabId === state.readerTabId) state.readerTabId = null;
});
