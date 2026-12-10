const content = document.getElementById("content");
const progress = document.getElementById("progress");
const playPauseBtn = document.getElementById("playPause");
const stopBtn = document.getElementById("stop");

let currentIndex = -1;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "update") {
    if (msg.sentences && msg.sentences.length) {
      render(msg.sentences, msg.index || 0);
    }
    currentIndex = msg.index ?? currentIndex;

    if (msg.isPlaying) {
      playPauseBtn.textContent = msg.isPaused ? "▶ Resume" : "⏸ Pause";
      highlight(currentIndex);
    } else {
      playPauseBtn.textContent = "▶ Play / Pause";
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
