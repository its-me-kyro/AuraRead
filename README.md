<p align="center">
  <img src="assets/auraread-banner.svg" alt="AuraRead — Listen to the web, your way" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/archive/refs/heads/main.zip"><strong>⬇ Download AuraRead (ZIP)</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.8.1-8b7cff?style=for-the-badge" alt="Version 0.8.1" />
  <img src="https://img.shields.io/badge/Manifest-V3-64748b?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?style=for-the-badge&logo=javascript&logoColor=111827" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Chromium-supported-22c55e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chromium browsers" />
  <img src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/stargazers"><img src="https://img.shields.io/github/stars/its-me-kyro/AuraRead?style=social" alt="GitHub stars" /></a>
  <a href="https://github.com/its-me-kyro/AuraRead/issues"><img src="https://img.shields.io/github/issues/its-me-kyro/AuraRead?style=flat-square" alt="GitHub issues" /></a>
  <a href="https://github.com/its-me-kyro/AuraRead/commits/main"><img src="https://img.shields.io/github/last-commit/its-me-kyro/AuraRead?style=flat-square" alt="Last commit" /></a>
</p>

---

## Overview

**AuraRead** is a lightweight text-to-speech extension for Chromium-based browsers. It reads selected text and web pages aloud, with voice, speed, pitch, and playback controls.

It uses the speech voices exposed by the browser through the Chromium `chrome.tts` API. It does not require an AuraRead account, an API key, a billing method, or a separately installed speech application.

> **Voice availability:** AuraRead uses browser-provided voices. Voice quality, language coverage, and availability depend on the browser and operating system. On Linux, AuraRead works when the browser exposes compatible speech voices. This release does not bundle or automatically download Piper or other neural voice models.

## Features

- **Read selected text** from the popup or the right-click context menu.
- **Read whole pages** by extracting the main readable page content.
- **Keyboard shortcuts** for quick playback control.
- **Voice selection** from voices exposed by the browser.
- **Speech rate and pitch** controls, with saved preferences.
- **Developer reading mode** to make common programming symbols and terms easier to hear.
- **Reader tab** with sentence highlighting and click-to-seek navigation.
- **Play, pause, resume, and stop** controls in the popup and reader tab.
- **Local or online voice labels** where the browser provides that information.
- **Cross-platform Chromium support** on Windows, Linux, and macOS, subject to available browser voices.
- **No account or API key** required.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt` + `P` | Play/pause current speech. If nothing is playing, read the currently selected text. |
| `Alt` + `S` | Stop speech. |

If a shortcut conflicts with your browser or desktop environment, open your browser's extension-shortcuts page and assign another key combination.

- Chrome: `chrome://extensions/shortcuts`
- Brave: `brave://extensions/shortcuts`
- Edge: `edge://extensions/shortcuts`

## Supported browsers and platforms

AuraRead is built for Chromium-based browsers that support Manifest V3 and the `chrome.tts` API.

| Browser | Windows | Linux | macOS |
|---|---:|---:|---:|
| Google Chrome | Supported | Supported* | Supported |
| Brave | Supported | Supported* | Supported |
| Microsoft Edge | Supported | Supported* | Supported |
| Firefox | Not supported | Not supported | Not supported |

*Linux speech support depends on the voices exposed by the installed browser. AuraRead does not install Linux packages or system voices.

## Install

1. Click **[Download AuraRead (ZIP)](https://github.com/its-me-kyro/AuraRead/archive/refs/heads/main.zip)**. Your browser should start downloading the ZIP archive.
2. Extract the downloaded ZIP.
3. If you extracted it into a folder also named `AuraRead-main`, the structure may look like this:

   ```text
   AuraRead-main/          ← outer folder
   └── AuraRead-main/      ← inner extension folder
       ├── manifest.json
       ├── background.js
       ├── popup.html
       └── ...
   ```

   Open the outer `AuraRead-main` folder, then select the inner `AuraRead-main` folder that directly contains `manifest.json`.

   If your extraction program created only one `AuraRead-main` folder, select that folder instead. The correct folder always contains `manifest.json` directly inside it.

4. Open your browser's extensions page:
   - **Chrome:** [chrome://extensions](https://chrome://extensions)
   - **Brave:** [brave://extensions](https://brave://extensions)
   - **Edge:** [edge://extensions](https://edge://extensions)
5. Turn on **Developer mode**.
6. Click **Load unpacked**.
7. Select the extension folder containing `manifest.json`, then click **Select Folder** or **Open**. Do not select or upload the ZIP file itself.
8. Pin AuraRead to your browser toolbar if its icon is not visible.

## How to use

### Read selected text

1. Select text on a webpage.
2. Right-click and choose **Read with AuraRead**, or open the AuraRead popup and click **Read selection**.
3. Use the popup to pause, resume, or stop playback.

### Read a whole page

1. Open the webpage.
2. Open AuraRead.
3. Click **Whole page**.

AuraRead looks for common article and main-content containers first, then falls back to the page body. Browser-protected pages and extension-store pages cannot be read.

### Use the reader tab

1. Open AuraRead.
2. Click **Reader tab**.
3. Use the reader controls to play, pause, resume, or stop.
4. Click a paragraph to jump to that section. The current sentence is highlighted while reading.

### Developer reading

Enable **Developer reading** in the popup when listening to code, technical documentation, or text containing programming symbols. AuraRead expands selected common operators and abbreviations into spoken phrases.

## Troubleshooting

| Problem | What to try |
|---|---|
| Right-click **Read with AuraRead** does not start speech | Update to v0.8.1, check that the browser has speech voices, and try another voice in the popup. |
| No voices appear | Check your browser and operating-system speech settings, then restart the browser. |
| A voice is missing | Voice lists vary by browser, operating system, and installed speech components. |
| `Alt` + `P` or `Alt` + `S` does not work | Check the extension-shortcuts page for conflicts or assign a different shortcut. |
| The toolbar icon is not visible | Open the browser's Extensions menu and pin AuraRead. |
| A page cannot be read | Some protected pages, browser-internal pages, and extension-store pages block extension access. |

## Project structure

| File | Purpose |
|---|---|
| `manifest.json` | Manifest V3 metadata, permissions, and keyboard shortcuts |
| `background.js` | Context menu, commands, speech playback, text preparation, and reader coordination |
| `popup.html` / `popup.js` | Popup interface, voice selection, and speech settings |
| `reader.html` / `reader.js` | Reader tab, sentence highlighting, and click-to-seek controls |
| `icons/` | Extension icons |
| `assets/auraread-banner.svg` | Project banner |

## Development

AuraRead is a lightweight, vanilla JavaScript extension. No build step is required.

1. Clone or download this repository.
2. Load the repository folder containing `manifest.json` as an unpacked extension.
3. After changing extension files, reload AuraRead from the browser's extensions page.

## Contributing

Issues and pull requests are welcome. When reporting a problem, include your browser name and version, operating system, available speech voices, and clear reproduction steps.

## License

MIT. See [LICENSE](LICENSE).
