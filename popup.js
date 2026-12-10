const voiceSelect = document.getElementById("voice");
const rateEl = document.getElementById("rate");
const pitchEl = document.getElementById("pitch");
const rateVal = document.getElementById("rateVal");
const pitchVal = document.getElementById("pitchVal");
const status = document.getElementById("status");
const playPauseBtn = document.getElementById("playPause");
const devReadEl = document.getElementById("devRead");

chrome.tts.getVoices(voices => {
  voices.sort((a, b) => {
    if (a.remote !== b.remote) return a.remote ? 1 : -1;
    return (a.lang || "").localeCompare(b.lang || "") || (a.voiceName || "").localeCompare(b.voiceName || "");
  });
  voices.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v.voiceName;
    opt.textContent = `${v.voiceName} (${v.lang || "?"})`;
    voiceSelect.appendChild(opt);
  });

  chrome.storage.sync.get(["voiceName", "rate", "pitch", "devRead"], data => {
    if (data.voiceName) voiceSelect.value = data.voiceName;
    if (data.rate) {
      rateEl.value = data.rate;
      rateVal.textContent = data.rate;
    }
    if (data.pitch) {
      pitchEl.value = data.pitch;
      pitchVal.textContent = data.pitch;
    }
    if (data.devRead) devReadEl.checked = true;
  });
});

rateEl.oninput = () => {
  rateVal.textContent = rateEl.value;
  saveOptions();
};
pitchEl.oninput = () => {
  pitchVal.textContent = pitchEl.value;
  saveOptions();
};
voiceSelect.onchange = saveOptions;
devReadEl.onchange = saveOptions;

function getOptions() {
  return {
    voiceName: voiceSelect.value,
    rate: parseFloat(rateEl.value),
    pitch: parseFloat(pitchEl.value),
    devRead: devReadEl.checked
  };
}

function saveOptions() {
  const opts = getOptions();
  chrome.storage.sync.set(opts);
  chrome.runtime.sendMessage({ action: "setOptions", options: opts });
}

document.getElementById("speakSel").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.runtime.sendMessage({ action: "getSelection", tabId: tab.id }, text => {
    if (!text || !text.trim()) {
      status.textContent = "No text selected";
      return;
    }
    saveOptions();
    chrome.runtime.sendMessage({ action: "speak", text, options: getOptions() });
    status.textContent = "Reading…";
  });
};

document.getElementById("speakPage").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  status.textContent = "Extracting…";
  saveOptions();
  chrome.runtime.sendMessage({
    action: "readPage",
    tabId: tab.id,
    options: getOptions()
  }, res => {
    status.textContent = res?.ok ? "Reading page…" : "Could not extract text";
  });
};

document.getElementById("openReader").onclick = () => {
  chrome.runtime.sendMessage({ action: "openReaderTab" });
  status.textContent = "Opening reader tab…";
};

playPauseBtn.onclick = () => {
  chrome.runtime.sendMessage({ action: "toggle" }, res => {
    if (res?.isPaused) {
      playPauseBtn.textContent = "▶ Resume";
      status.textContent = "Paused";
    } else if (res?.isPlaying) {
      playPauseBtn.textContent = "⏸ Pause";
      status.textContent = "Playing";
    }
  });
};

document.getElementById("stop").onclick = () => {
  chrome.runtime.sendMessage({ action: "stop" });
  playPauseBtn.textContent = "▶ Play/Pause";
  status.textContent = "Stopped";
};

chrome.runtime.sendMessage({ action: "getState" }, res => {
  if (res?.isPlaying) {
    playPauseBtn.textContent = res.isPaused ? "▶ Resume" : "⏸ Pause";
  }
});
