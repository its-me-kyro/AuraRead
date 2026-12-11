const content = document.getElementById("content");
const progress = document.getElementById("progress");
const playPauseBtn = document.getElementById("playPause");
const stopBtn = document.getElementById("stop");

let currentIndex = -1;
const PLAY_ICON = '<svg data-icon="lucide:play" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 4 13 8-13 8z"/></svg>';
const PAUSE_ICON = '<svg data-icon="lucide:pause" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "update") {
    if (msg.sentences && msg.sentences.length) {
      render(msg.sentences, msg.index || 0);
    }
    currentIndex = msg.index ?? currentIndex;

    if (msg.isPlaying) {
      playPauseBtn.innerHTML = msg.isPaused ? `${PLAY_ICON}<span>Resume</span>` : `${PAUSE_ICON}<span>Pause</span>`;
      highlight(currentIndex);
    } else {
      playPauseBtn.innerHTML = `${PLAY_ICON}<span>Play / Pause</span>`;
      if (msg.index === 0) highlight(-1);
    }
  }
});

function render(sentences, activeIndex) {
  content.innerHTML = "";
  sentences.forEach((s, i) => {
    const div = document.createElement("div");
    div.className = "block";
    div.textContent = s;
    div.dataset.index = i;
    div.onclick = () => {
      chrome.runtime.sendMessage({ action: "seekTo", index: i });
    };
    content.appendChild(div);
  });
  highlight(activeIndex);
}

function highlight(index) {
  const blocks = content.querySelectorAll(".block");
  blocks.forEach((b, i) => {
    b.classList.remove("current", "past");
    if (i < index) b.classList.add("past");
    if (i === index) {
      b.classList.add("current");
      b.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
  if (index >= 0) {
    progress.textContent = `Reading ${index + 1} / ${blocks.length}`;
  } else {
    progress.textContent = "Stopped";
  }
}

playPauseBtn.onclick = () => {
  chrome.runtime.sendMessage({ action: "toggle" });
};

stopBtn.onclick = () => {
  chrome.runtime.sendMessage({ action: "stop" });
  highlight(-1);
  progress.textContent = "Stopped";
};

// Ask for current state when the page loads
chrome.runtime.sendMessage({ action: "getState" }, (res) => {
  if (res && res.total > 0) {
    // We don't have the sentences here yet — background will send update soon
  }
});
