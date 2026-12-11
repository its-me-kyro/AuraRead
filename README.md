<p align="center">
  <img src="assets/auraread-banner.svg" alt="AuraRead banner" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/releases/latest/download/AuraRead-v0.8.1-final.zip">
    <img src="https://img.shields.io/badge/Download-AuraRead-8b7cff?style=for-the-badge" alt="Download AuraRead" />
  </a>
  <a href="https://github.com/its-me-kyro/AuraRead/releases">
    <img src="https://img.shields.io/badge/Releases-View-64748b?style=for-the-badge" alt="View releases" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.8.1-8b7cff?style=for-the-badge" alt="Version 0.8.1" />
  <img src="https://img.shields.io/badge/Manifest-V3-64748b?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?style=for-the-badge&logo=javascript&logoColor=111827" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Chromium-Compatible-22c55e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chromium compatible" />
  <img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/stargazers">
    <img src="https://img.shields.io/github/stars/its-me-kyro/AuraRead?style=social" alt="GitHub stars" />
  </a>
  <a href="https://github.com/its-me-kyro/AuraRead/issues">
    <img src="https://img.shields.io/github/issues/its-me-kyro/AuraRead?style=flat-square" alt="GitHub issues" />
  </a>
  <a href="https://github.com/its-me-kyro/AuraRead/commits/main">
    <img src="https://img.shields.io/github/last-commit/its-me-kyro/AuraRead?style=flat-square" alt="Last commit" />
  </a>
</p>

---

## About AuraRead

**AuraRead** is a lightweight text-to-speech browser extension that turns web content into speech. Select text, read entire pages, or listen to programming-related content with Developer Reading mode.

Built with JavaScript and the Chrome Extensions Manifest V3 platform, AuraRead provides simple playback controls and customizable speech settings.

No account, API key, subscription, or billing method is required.

## Download

**Recommended: Download AuraRead from [GitHub Releases](https://github.com/its-me-kyro/AuraRead/releases/latest).**

1. Open the [Latest Release](https://github.com/its-me-kyro/AuraRead/releases/latest).
2. Find the **Assets** section.
3. Download `AuraRead-v0.8.1-final.zip`.
4. Extract the downloaded ZIP file.
5. Follow the installation instructions below.

> **Important:** Download the packaged ZIP from the release's **Assets** section. GitHub also provides automatically generated **Source code (zip)** files. Those are not the packaged extension.

[**Download AuraRead v0.8.1**](https://github.com/its-me-kyro/AuraRead/releases/latest/download/AuraRead-v0.8.1-final.zip)

## Features

### Reading

- **Selected text:** Read highlighted text directly from a webpage.
- **Right-click integration:** Use the "Read with AuraRead" context-menu option.
- **Whole-page reading:** Extract and read the main content of a webpage.
- **Reader tab:** Open content in a dedicated reading interface.
- **Sentence highlighting:** Follow the current sentence while listening.
- **Click-to-seek:** Click a paragraph to jump to that section.

### Playback controls

- Play and pause speech.
- Resume paused playback.
- Stop speech immediately.
- Keyboard shortcuts for quick access.
- Playback controls in the popup and Reader tab.

### Voice customization

- Choose from voices provided by the browser.
- Adjust speech speed.
- Adjust speech pitch.
- Save speech preferences.

### Developer Reading

Developer Reading helps make programming-related text easier to listen to by expanding supported programming symbols and abbreviations into spoken phrases.

Useful for:

- JavaScript and TypeScript
- HTML and CSS
- Programming tutorials
- Technical documentation
- Code snippets and operator-heavy text

### Other features

- Modern popup interface.
- Lightweight JavaScript implementation.
- Animated SVG project banner.
- Chromium-based browser compatibility.
- No separate speech application required.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt + P` | Play/Pause. If idle, read the selected text. |
| `Alt + S` | Stop speech. |

If a shortcut conflicts with another application or browser shortcut, you can change it from your browser's extension-shortcuts settings.

- **Chrome:** `chrome://extensions/shortcuts`
- **Brave:** `brave://extensions/shortcuts`
- **Edge:** `edge://extensions/shortcuts`

## Compatibility

AuraRead is designed for Chromium-based browsers supporting Manifest V3 and the `chrome.tts` API.

| Browser | Windows | Linux | macOS |
| --- | --- | --- | --- |
| Google Chrome | Supported | Supported* | Supported |
| Brave | Supported | Supported* | Supported |
| Microsoft Edge | Supported | Supported* | Supported |
| Firefox | Not supported | Not supported | Not supported |
| Safari | Not supported | Not supported | Not supported |

**Platform note:** AuraRead uses voices exposed by the browser and operating system. Voice availability, languages, and quality vary by platform.

Linux users may need to configure speech voices through their browser or operating system. AuraRead does not install system packages or download neural voice models automatically.

## Installation

### 1. Download AuraRead

Download the packaged ZIP from the [latest GitHub Release](https://github.com/its-me-kyro/AuraRead/releases/latest).

Alternatively, use the direct download link:

[**Download AuraRead v0.8.1**](https://github.com/its-me-kyro/AuraRead/releases/latest/download/AuraRead-v0.8.1-final.zip)

### 2. Extract the ZIP

Extract the downloaded archive.

Depending on your extraction program, you may see a nested folder structure:

```text
AuraRead-main/
└── AuraRead-main/
    ├── manifest.json
    ├── background.js
    ├── popup.html
    ├── popup.js
    ├── reader.html
    ├── reader.js
    ├── icons/
    └── assets/
```

If you see two `AuraRead-main` folders, open the inner folder.

**Important:** Select the folder that directly contains `manifest.json`.

If you only see one `AuraRead-main` folder, select that one.

### 3. Load the extension

1. Open your browser's extensions page:
   - [Chrome](https://chrome://extensions)
   - [Brave](https://brave://extensions)
   - [Edge](https://edge://extensions)
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the extracted extension folder containing `manifest.json`.
5. Click **Select Folder** or **Open**.

Do not select the ZIP file itself.

### 4. Pin AuraRead

Open your browser's Extensions menu and pin AuraRead to the toolbar for quick access.

## How to use

### Read selected text

1. Select text on a webpage.
2. Right-click the selected text.
3. Choose **Read with AuraRead**.
4. AuraRead starts reading the selected text.

You can also open the popup and use **Read selection**.

### Read an entire webpage

1. Open the webpage you want to listen to.
2. Open AuraRead.
3. Click **Whole page**.

AuraRead attempts to extract the main readable content of the page.

Some browser-protected pages, extension pages, and restricted websites cannot be accessed.

### Use the Reader tab

1. Open the AuraRead popup.
2. Select **Reader tab**.
3. Use the playback controls.
4. Follow the highlighted sentence.
5. Click a paragraph to jump to that section.

### Enable Developer Reading

1. Open AuraRead.
2. Find **Developer reading**.
3. Enable it.
4. Select programming-related text and start reading.

Developer Reading expands supported programming symbols and abbreviations to make technical text easier to understand when spoken.

## Troubleshooting

| Problem | Possible solution |
| --- | --- |
| No speech is heard | Check whether your browser exposes available speech voices. |
| No voices appear | Check your browser and operating-system speech settings, then restart the browser. |
| Right-click reading does not start | Check the selected text and available voices. Try starting playback from the popup. |
| Keyboard shortcuts do not work | Check for shortcut conflicts in your browser's extension-shortcuts settings. |
| Toolbar icon is missing | Open the Extensions menu and pin AuraRead. |
| A webpage cannot be read | Some protected or browser-internal pages block extension access. |
| A voice is missing | Available voices depend on your browser, operating system, and installed speech components. |

## Project structure

| File or folder | Description |
| --- | --- |
| `manifest.json` | Extension metadata, permissions, and keyboard shortcuts |
| `background.js` | Background service worker, context menu, speech, and playback coordination |
| `popup.html` | Main popup interface |
| `popup.js` | Popup controls, voice selection, and settings |
| `reader.html` | Dedicated Reader tab interface |
| `reader.js` | Reader functionality and sentence navigation |
| `icons/` | Extension icons |
| `assets/` | Project graphics and SVG banner |

## Development

AuraRead uses vanilla JavaScript and Chrome Extensions Manifest V3.

No separate build step is required for the current project.

1. Clone the repository.
2. Open your browser's extensions page.
3. Enable Developer mode.
4. Select **Load unpacked**.
5. Choose the project directory containing `manifest.json`.

After modifying files, reload the extension from the browser's extensions page.

## Contributing

Contributions, bug reports, and suggestions are welcome.

If you report a problem, please include:

- Browser and version.
- Operating system.
- Available speech voices.
- Steps to reproduce the issue.
- Any relevant error messages.

## License

AuraRead is released under the **MIT License**.

See [LICENSE](LICENSE) for details.

---

<p align="center">
  Made with care by <a href="https://github.com/its-me-kyro">@its-me-kyro</a>
</p>