<p align="center">
  <img src="icons/icon128.png" alt="AuraRead microphone icon" width="96" />
</p>

<h1 align="center">AuraRead</h1>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=900&color=3B82F6&center=true&vCenter=true&width=640&lines=Select+text.+Hear+it.;Free+Windows+voices.+No+account.;Chrome%2C+Brave%2C+and+Edge." alt="AuraRead tagline" />
</p>

<p align="center">
  Free text-to-speech for the pages you are already reading.<br/>
  Select a sentence, or listen to a whole page, with the voices already on your PC.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge" alt="MIT License" />
  <img src="https://img.shields.io/badge/Manifest-V3-3b82f6?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/platform-Windows-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows only" />
  <img src="https://img.shields.io/badge/Chrome-compatible-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome" />
  <img src="https://img.shields.io/badge/Brave-compatible-FB542B?style=for-the-badge&logo=brave&logoColor=white" alt="Brave" />
  <img src="https://img.shields.io/badge/Edge-compatible-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white" alt="Edge" />
  <img src="https://img.shields.io/badge/voices-offline%20system%20TTS-111111?style=for-the-badge" alt="Offline system voices" />
  <img src="https://img.shields.io/badge/PRs-welcome-8b5cf6?style=for-the-badge" alt="PRs welcome" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-early%20build-f59e0b?style=flat-square" alt="Early build" />
  <img src="https://img.shields.io/badge/version-1.4.0-64748b?style=flat-square" alt="Version 1.4.0" />
</p>

---

## What it is

AuraRead is a small browser extension that reads web text out loud.

It uses the voices your browser already has on Windows: Microsoft David, Microsoft Zira, Google voices inside Chrome, and any other local text-to-speech voice Windows exposes. Speech stays on your machine. There is no account, no API key, and no cloud voice bill.

It is built for people who want to listen instead of stare at a long page, and for anyone who wants a simple reader with speed, pitch, and a separate reader tab.

**This build is only for Windows.** macOS and Linux are not supported here. The extension talks to Windows system voices through Chromium's text-to-speech API.

## Browsers

| Browser | Works | How you open extensions |
|---|---|---|
| Google Chrome | Yes | `chrome://extensions` |
| Brave | Yes | `brave://extensions` |
| Microsoft Edge | Yes | `edge://extensions` |
| Other Chromium browsers on Windows | Usually | their own `extensions` page |
| Firefox | No | different extension format |

You still need **Developer mode** because this repo is the unpacked source, not a Chrome Web Store listing.

## Install

1. Click **Code**, then **Download ZIP** on this GitHub page (or clone the repo).
2. Extract the ZIP. You should see `manifest.json` in the folder you extracted. Do not leave the extension inside a second nested folder.
3. Open your browser's extensions page:

   - **Chrome:** paste this in the address bar and press Enter: [chrome://extensions](chrome://extensions)
   - **Brave:** paste this in the address bar and press Enter: [brave://extensions](brave://extensions)
   - **Edge:** paste this in the address bar and press Enter: [edge://extensions](edge://extensions)

4. Turn **Developer mode** on (top right).
5. Click **Load unpacked**.
6. Select the extracted AuraRead folder (the one that contains `manifest.json`).

The microphone icon appears in the toolbar. Pin it if you do not see it.

## How to use

1. Open any page.
2. Click the AuraRead icon.
3. Pick a voice. On Windows you will usually see Microsoft David, Microsoft Zira, and other local voices. Names that say they are local work without internet.
4. Move **Speed** and **Pitch**, then leave the popup. Those values are saved.
5. Select text on the page, then either:
   - right-click and choose **Read with AuraRead**, or
   - click **Read Selection** in the popup.
6. Or click **Read Whole Page** to pull the main article text and start reading it.
7. Click **Open Reader Tab** when you want a clean full-page view. The reader opens in a **new browser tab**. It does not replace the page you were on. Click a paragraph there to jump to that line.
8. **Play / Pause** and **Stop** are in the popup and in the reader tab.

Keyboard shortcuts (you can change them in `chrome://extensions/shortcuts` or the Brave equivalent):

| Shortcut | Action |
|---|---|
| `Alt` + `P` | Play or pause |
| `Alt` + `O` | Stop |

### Dev Read

Turn **Dev Read** on when the page is code, Markdown, or full of symbols.

- Off: a checkmark is spoken as "checkmark" and a cross as "cross". Common names such as `id` and file endings are still cleaned up a bit.
- On: operators and code words are spoken more literally (`!=` as "not equal", `=>` as "arrow function", `kubectl` as "cube control", and similar).

The reader tab shows the spoken wording, so what you see matches what you hear.

## What is in the folder

| File | Role |
|---|---|
| `manifest.json` | Extension manifest (Manifest V3) |
| `background.js` | Voices, reading, pronunciations |
| `popup.html` / `popup.js` | Toolbar popup |
| `reader.html` / `reader.js` | Reader tab |
| `icons/` | Toolbar and store icons |

## Issues and pull requests

This project is early. Things break. That is expected.

I am actively fixing bugs. If something is wrong, please do not sit on it.

- If you **saw a bug**, [open an issue](../../issues/new). Say what you clicked, which browser (Chrome, Brave, or Edge), and what you expected.
- If you **want to fix a bug**, fork this repo, make the change, and open a pull request. I will review it and merge it when it is solid.
- If you **found an issue and already know the fix**, skip the long write-up if you want: fork, fix it, and open a pull request. A short note in the PR is enough. I will merge good fixes.
- Ideas for voices, reader layout, or Windows-only quirks are welcome the same way: issue or pull request.

Please keep pull requests small and say how you tested them (Load unpacked on Windows, which browser).

## License

MIT. See [LICENSE](LICENSE). You can use, change, and share this code. Keep the copyright notice.
