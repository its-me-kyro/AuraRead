const DEFAULT_OPTIONS = {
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
};

const $ = id => document.getElementById(id);
const voiceSelect = $("voice");
const rateEl = $("rate");
const pitchEl = $("pitch");
const volumeEl = $("volume");
const devReadEl = $("devRead");
const devSettings = $("devSettings");
const statusEl = $("status");
const playPauseBtn = $("playPause");

function setStatus(message, good = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("good", good);
}

function detectPlatform() {
  const ua = navigator.userAgent;
  if (/Linux/i.test(ua)) return "Linux";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "macOS";
  if (/Android/i.test(ua)) return "Android";
  return "Chromium";
}

$("platform").textContent = detectPlatform();

function updateOutputs() {
  $("rateVal").textContent = `${Number(rateEl.value).toFixed(1)}×`;
  $("pitchVal").textContent = Number(pitchEl.value).toFixed(1);
  $("volumeVal").textContent = `${Math.round(Number(volumeEl.value) * 100)}%`;
}

function getOptions() {
  return {
    voiceName: voiceSelect.value,
    rate: Number(rateEl.value),
    pitch: Number(pitchEl.value),
    volume: Number(volumeEl.value),
    devRead: devReadEl.checked,
    codeLanguage: $("codeLanguage").value,
    symbolLevel: $("symbolLevel").value,
    speakSemicolons: $("speakSemicolons").checked,
    digitByDigit: $("digitByDigit").checked,
    sqlPronunciation: $("sqlPronunciation").value
  };
}

let saveTimer = null;
let pendingOptions = null;

function saveOptions(immediate = false) {
  pendingOptions = getOptions();
  updateOutputs();
  devSettings.hidden = !pendingOptions.devRead;
  if (saveTimer) clearTimeout(saveTimer);
  if (immediate) {
    persistOptions();
  } else {
    saveTimer = setTimeout(persistOptions, 300);
  }
}

function persistOptions() {
  if (!pendingOptions) return;
  const options = pendingOptions;
  pendingOptions = null;
  saveTimer = null;
  chrome.storage.sync.set(options, () => {
    if (chrome.runtime.lastError) {
      setStatus("Could not save settings. Check browser storage permissions.");
      return;
    }
    chrome.runtime.sendMessage({ action: "setOptions", options }, () => {
      if (chrome.runtime.lastError) setStatus("Settings saved in browser storage.", true);
    });
  });
}

function loadVoices(savedVoice = voiceSelect.value) {
  chrome.tts.getVoices((voices = []) => {
    const keepVoice = savedVoice || "";
    voiceSelect.replaceChildren();
    const automatic = document.createElement("option");
    automatic.value = "";
    automatic.textContent = "Automatic (browser default)";
    voiceSelect.append(automatic);

    if (!voices.length) {
      voiceSelect.value = "";
      setStatus("No browser speech voices were found. Check your system speech settings.");
      return;
    }

    voices.sort((a, b) => {
      if (!!a.remote !== !!b.remote) return a.remote ? 1 : -1;
      return (a.lang || "").localeCompare(b.lang || "") || (a.voiceName || "").localeCompare(b.voiceName || "");
    });

    for (const voice of voices) {
      const option = document.createElement("option");
      option.value = voice.voiceName;
      const source = voice.remote ? "online" : "local";
      option.textContent = `${voice.voiceName} (${voice.lang || "unknown"}, ${source})`;
      voiceSelect.append(option);
    }
    voiceSelect.value = keepVoice;
    if (keepVoice && voiceSelect.value !== keepVoice) voiceSelect.value = "";
  });
}

async function loadSettings() {
  try {
    const data = await chrome.storage.sync.get(DEFAULT_OPTIONS);
    voiceSelect.dataset.savedVoice = data.voiceName || "";
    rateEl.value = data.rate;
    pitchEl.value = data.pitch;
    volumeEl.value = data.volume;
    devReadEl.checked = !!data.devRead;
    $("codeLanguage").value = data.codeLanguage || "auto";
    $("symbolLevel").value = data.symbolLevel || "balanced";
    $("speakSemicolons").checked = data.speakSemicolons !== false;
    $("digitByDigit").checked = !!data.digitByDigit;
    $("sqlPronunciation").value = data.sqlPronunciation || "sequel";
    devSettings.hidden = !devReadEl.checked;
    updateOutputs();
    loadVoices(data.voiceName || "");
  } catch (error) {
    setStatus(error?.message || "Could not load your settings.");
  }
}

function sendMessage(message, callback) {
  chrome.runtime.sendMessage(message, response => {
    if (chrome.runtime.lastError) {
      setStatus("AuraRead could not complete that action.");
      return;
    }
    callback?.(response || {});
  });
}

function updatePlaybackButton(isPlaying, isPaused) {
  const label = playPauseBtn.querySelector("span");
  if (!label) return;
  label.textContent = !isPlaying ? "Play / Pause" : isPaused ? "Resume" : "Pause";
  playPauseBtn.firstChild.textContent = !isPlaying || isPaused ? "▶ " : "Ⅱ ";
}

rateEl.addEventListener("input", () => saveOptions(false));
pitchEl.addEventListener("input", () => saveOptions(false));
volumeEl.addEventListener("input", () => saveOptions(false));
for (const slider of [rateEl, pitchEl, volumeEl]) slider.addEventListener("change", () => saveOptions(true));
voiceSelect.addEventListener("change", () => saveOptions(true));
devReadEl.addEventListener("change", () => saveOptions(true));
$("codeLanguage").addEventListener("change", () => saveOptions(true));
$("symbolLevel").addEventListener("change", () => saveOptions(true));
$("speakSemicolons").addEventListener("change", () => saveOptions(true));
$("digitByDigit").addEventListener("change", () => saveOptions(true));
$("sqlPronunciation").addEventListener("change", () => saveOptions(true));

$("speakSel").addEventListener("click", async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return setStatus("This page cannot be accessed.");
    chrome.runtime.sendMessage({ action: "getSelection", tabId: tab.id }, text => {
      if (chrome.runtime.lastError) return setStatus("This page does not allow text selection access.");
      if (!text || !text.trim()) return setStatus("Select some text on the webpage first.");
      sendMessage({ action: "speak", text, options: getOptions() }, response => {
        if (response.ok) setStatus("Reading your selection…", true);
        else setStatus(response.error || "Speech could not be started.");
      });
    });
  } catch (_error) {
    setStatus("Could not read the selected text.");
  }
});

$("speakPage").addEventListener("click", () => {
  setStatus("Preparing the page…");
  sendMessage({ action: "readActivePage", options: getOptions() }, response => {
    if (response.ok) setStatus("Reading the current webpage…", true);
    else setStatus(response.error || "No readable page text was found.");
  });
});

$("toggleReader").addEventListener("click", () => {
  sendMessage({ action: "toggleReaderTab" }, response => {
    setStatus(response.open ? "Reader tab opened." : "Reader tab closed.", true);
  });
});

playPauseBtn.addEventListener("click", () => {
  sendMessage({ action: "toggle" }, response => {
    updatePlaybackButton(!!response.isPlaying, !!response.isPaused);
    setStatus(response.isPaused ? "Paused." : response.isPlaying ? "Playback active." : "Reading selected text when available…", !!response.isPlaying);
  });
});

$("stop").addEventListener("click", () => {
  sendMessage({ action: "stop" }, () => {
    updatePlaybackButton(false, false);
    setStatus("Playback stopped.");
  });
});

$("testPronunciation").addEventListener("click", () => {
  const sample = $("previewText").value.trim();
  if (!sample) return setStatus("Enter some code or text to test first.");
  sendMessage({ action: "testSpeech", text: sample, options: getOptions() }, response => {
    if (response.ok) setStatus("Playing pronunciation test…", true);
    else setStatus(response.error || "Could not play the sample.");
  });
});

$("manageShortcuts").addEventListener("click", () => {
  chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
});

if (chrome.tts.onVoicesChanged) chrome.tts.onVoicesChanged.addListener(() => loadVoices(voiceSelect.value));

sendMessage({ action: "getState" }, response => {
  updatePlaybackButton(!!response.isPlaying, !!response.isPaused);
  if (response.isPlaying) setStatus(response.isPaused ? "Paused." : "AuraRead is reading." , true);
  else if (response.lastError) setStatus(response.lastError);
});

loadSettings();
