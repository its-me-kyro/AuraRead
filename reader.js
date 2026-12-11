const content = document.getElementById("content");
const progress = document.getElementById("progress");
const playPauseBtn = document.getElementById("playPause");
const readerStatus = document.getElementById("readerStatus");
let currentIndex = -1;
let totalSentences = 0;
let currentReadingId = null;

chrome.runtime.onMessage.addListener(message => {
  if (message.action !== "update") return;
  if (Array.isArray(message.sentences) && message.sentences.length) {
    if (currentReadingId !== message.readingId || totalSentences !== message.sentences.length || !content.querySelector(".block")) {
      currentReadingId = message.readingId;
      render(message.sentences, message.index || 0);
    }
    totalSentences = message.sentences.length;
  }
  currentIndex = message.index ?? currentIndex;
  updateControls(!!message.isPlaying, !!message.isPaused, message.lastError || "");
  highlight(message.isPlaying ? currentIndex : -1);
  if (message.options?.rate) readerStatus.textContent = `Speed ${Number(message.options.rate).toFixed(1)}×`;
});

function render(sentences, activeIndex) {
  content.replaceChildren();
  sentences.forEach((sentence, index) => {
    const block = document.createElement("div");
    block.className = "block";
    block.textContent = sentence;
    block.dataset.index = String(index);
    block.tabIndex = 0;
    block.setAttribute("role", "button");
    block.setAttribute("aria-label", `Read from sentence ${index + 1}`);
    block.addEventListener("click", () => send({ action: "seekTo", index }));
    block.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        send({ action: "seekTo", index });
      }
    });
    content.appendChild(block);
  });
  totalSentences = sentences.length;
  highlight(activeIndex);
}

function highlight(index) {
  const blocks = content.querySelectorAll(".block");
  blocks.forEach((block, blockIndex) => {
    block.classList.toggle("past", blockIndex < index);
    block.classList.toggle("current", blockIndex === index);
    if (blockIndex === index) block.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  if (index >= 0 && totalSentences) progress.textContent = `Sentence ${index + 1} of ${totalSentences}`;
  else if (totalSentences) progress.textContent = `${totalSentences} sentences · Ready`;
  else progress.textContent = "Ready";
}

function updateControls(isPlaying, isPaused, error) {
  playPauseBtn.textContent = !isPlaying ? "▶ Play / Resume" : isPaused ? "▶ Resume" : "Ⅱ Pause";
  if (error) readerStatus.textContent = error;
  else if (isPaused) readerStatus.textContent = "Paused";
  else if (isPlaying) readerStatus.textContent = "Reading now";
  else if (totalSentences) readerStatus.textContent = "Reading ready";
  else readerStatus.textContent = "Ready to read";
}

function send(message) {
  chrome.runtime.sendMessage(message, response => {
    if (chrome.runtime.lastError) readerStatus.textContent = "Could not connect to AuraRead.";
    else if (response?.error) readerStatus.textContent = response.error;
  });
}

document.getElementById("playPause").addEventListener("click", () => send({ action: "toggle" }));
document.getElementById("stop").addEventListener("click", () => send({ action: "stop" }));
document.getElementById("previous").addEventListener("click", () => send({ action: "seekTo", index: Math.max(0, currentIndex - 1) }));
document.getElementById("next").addEventListener("click", () => send({ action: "seekTo", index: currentIndex + 1 }));
document.getElementById("repeat").addEventListener("click", () => send({ action: "seekTo", index: Math.max(0, currentIndex) }));
document.getElementById("speedDown").addEventListener("click", () => send({ action: "adjustRate", delta: -0.1 }));
document.getElementById("speedUp").addEventListener("click", () => send({ action: "adjustRate", delta: 0.1 }));
document.getElementById("close").addEventListener("click", () => send({ action: "closeReaderTab" }));

document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches("input,textarea,select,[contenteditable=true]")) return;
  if (event.key === "Escape") {
    event.preventDefault();
    send({ action: "closeReaderTab" });
  } else if (event.code === "Space") {
    event.preventDefault();
    send({ action: "toggle" });
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    send({ action: "seekTo", index: currentIndex + 1 });
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    send({ action: "seekTo", index: Math.max(0, currentIndex - 1) });
  } else if (event.key === "Home" && totalSentences) {
    event.preventDefault();
    send({ action: "seekTo", index: 0 });
  } else if (event.key === "End" && totalSentences) {
    event.preventDefault();
    send({ action: "seekTo", index: totalSentences - 1 });
  }
});

chrome.runtime.sendMessage({ action: "getState" }, response => {
  if (chrome.runtime.lastError || !response) return;
  if (Array.isArray(response.sentences) && response.sentences.length) {
    currentReadingId = response.readingId;
    const index = response.index ?? response.currentIndex ?? 0;
    currentIndex = index;
    render(response.sentences, index);
    updateControls(!!response.isPlaying, !!response.isPaused, response.lastError || "");
    highlight(response.isPlaying ? index : -1);
  }
});
