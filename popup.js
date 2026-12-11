const voiceSelect = document.getElementById("voice");
const rateEl = document.getElementById("rate");
const pitchEl = document.getElementById("pitch");
const rateVal = document.getElementById("rateVal");
const pitchVal = document.getElementById("pitchVal");
const status = document.getElementById("status");
const playPauseBtn = document.getElementById("playPause");
const devReadEl = document.getElementById("devRead");

const ICONS = {
  play: '<svg data-icon="lucide:play" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 4 13 8-13 8z"/></svg>',
  pause: '<svg data-icon="lucide:pause" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'
};

function setStatus(message, ready = false) {
  status.innerHTML = `${ready ? '<span class="status-dot"></span>' : ''}${message}`;
}

function setPlaybackButton(isPlaying, isPaused) {
  if (!isPlaying) {
    playPauseBtn.innerHTML = `${ICONS.play}<span>Play / Pause</span>`;
    return;
  }
  playPauseBtn.innerHTML = isPaused
    ? `${ICONS.play}<span>Resume</span>`
    : `${ICONS.pause}<span>Pause</span>`;
}

function detectPlatform() {
  const ua = navigator.userAgent;
  if (/Linux/i.test(ua)) return "Linux";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "macOS";
  if (/Android/i.test(ua)) return "Android";
  return "Your browser";
}

document.getElementById("platform").textContent = detectPlatform();

function loadVoices() {
  chrome.tts.getVoices((voices = []) => {
    const savedVoice = voiceSelect.dataset.savedVoice || "";
    voiceSelect.replaceChildren();

    if (!voices.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No browser voices found";
      voiceSelect.append(option);
      setStatus("No speech voices are available in this browser. Check your browser's speech settings.");
      return;
    }

    voices.sort((a, b) => {
      if (!!a.remote !== !!b.remote) return a.remote ? 1 : -1;
      return (a.lang || "").localeCompare(b.lang || "") || (a.voiceName || "").localeCompare(b.voiceName || "");
    });

    const automatic = document.createElement("option");
    automatic.value = "";
    automatic.textContent = "Automatic (browser default)";
    voiceSelect.append(automatic);

    voices.forEach(voice => {
      const option = document.createElement("option");
      option.value = voice.voiceName;
      const source = voice.remote ? " · online" : " · local";
      option.textContent = `${voice.voiceName} (${voice.lang || "unknown"}${source})`;
      voiceSelect.append(option);
    });

    voiceSelect.value = savedVoice;
    if (!voiceSelect.value) voiceSelect.value = "";
    if (voices.length) setStatus(`${voices.length} browser voice${voices.length === 1 ? "" : "s"} available.`, true);
  });
}

chrome.storage.sync.get({ voiceName: "", rate: 1, pitch: 1, devRead: false }, data => {
  voiceSelect.dataset.savedVoice = data.voiceName || "";
  rateEl.value = data.rate;
  pitchEl.value = data.pitch;
  rateVal.textContent = `${Number(data.rate).toFixed(1)}×`;
  pitchVal.textContent = Number(data.pitch).toFixed(1);
  devReadEl.checked = !!data.devRead;
  loadVoices();
});

// Some browsers populate voices asynchronously after the first request.
if (chrome.tts.onVoicesChanged) chrome.tts.onVoicesChanged.addListener(loadVoices);

rateEl.addEventListener("input", () => {
  rateVal.textContent = `${Number(rateEl.value).toFixed(1)}×`;
  saveOptions();
});
pitchEl.addEventListener("input", () => {
  pitchVal.textContent = Number(pitchEl.value).toFixed(1);
  saveOptions();
});
voiceSelect.addEventListener("change", saveOptions);
devReadEl.addEventListener("change", saveOptions);

function getOptions() {
  return {
    voiceName: voiceSelect.value,
    rate: Number(rateEl.value),
    pitch: Number(pitchEl.value),
    devRead: devReadEl.checked
  };
}

function saveOptions() {
  const options = getOptions();
  chrome.storage.sync.set(options);
  chrome.runtime.sendMessage({ action: "setOptions", options });
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

document.getElementById("speakSel").addEventListener("click", async () => {
  try {
    const tab = await getActiveTab();
    if (!tab?.id) return setStatus("This page cannot be read by the extension.");
    chrome.runtime.sendMessage({ action: "getSelection", tabId: tab.id }, text => {
      if (chrome.runtime.lastError) return setStatus("Could not access the selected text on this page.");
      if (!text || !text.trim()) return setStatus("Select some text on the page first.");
      saveOptions();
      chrome.runtime.sendMessage({ action: "speak", text, options: getOptions() }, response => {
        if (chrome.runtime.lastError || !response?.ok) {
          setPlaybackButton(false, false);
          setStatus(response?.error || "Speech could not be started. Check your browser's available voices.");
          return;
        }
        setPlaybackButton(true, false);
        setStatus("Reading your selection…", true);
      });
    });
  } catch (error) {
    setStatus("Could not read this page.");
  }
});

document.getElementById("speakPage").addEventListener("click", async () => {
  try {
    const tab = await getActiveTab();
    if (!tab?.id) return setStatus("This page cannot be read by the extension.");
    setStatus("Preparing page text…");
    saveOptions();
    chrome.runtime.sendMessage({ action: "readPage", tabId: tab.id, options: getOptions() }, response => {
      if (chrome.runtime.lastError) return setStatus("Could not access this page.");
      if (response?.ok) {
        setPlaybackButton(true, false);
        setStatus("Reading the page…", true);
      } else setStatus("No readable page text was found.");
    });
  } catch (error) {
    setStatus("Could not read this page.");
  }
});

document.getElementById("openReader").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "openReaderTab" }, () => {
    if (chrome.runtime.lastError) return setStatus("Could not open the reader tab.");
    setStatus("Opening reader tab…", true);
  });
});

playPauseBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "toggle" }, response => {
    if (chrome.runtime.lastError) return setStatus("Playback control failed.");
    setPlaybackButton(!!response?.isPlaying, !!response?.isPaused);
    setStatus(response?.isPaused ? "Paused" : response?.isPlaying ? "Playing" : "Nothing is currently playing.", !!response?.isPlaying);
  });
});

document.getElementById("stop").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "stop" }, () => {
    setPlaybackButton(false, false);
    setStatus("Playback stopped.");
  });
});

chrome.runtime.sendMessage({ action: "getState" }, response => {
  if (chrome.runtime.lastError || !response) return;
  setPlaybackButton(!!response.isPlaying, !!response.isPaused);
  if (response.isPlaying) setStatus(response.isPaused ? "Paused" : "Playing", true);
});
