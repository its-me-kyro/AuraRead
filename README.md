<p align="center">
  <img src="assets/auraread-banner.svg" alt="AuraRead banner" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/releases/latest/download/AuraRead-v0.8.2-final.zip">
    <img src="https://img.shields.io/badge/Download-AuraRead-8b7cff?style=for-the-badge" alt="Download AuraRead" />
  </a>
  <a href="https://github.com/its-me-kyro/AuraRead/releases">
    <img src="https://img.shields.io/badge/Releases-View-64748b?style=for-the-badge" alt="View releases" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.8.2-8b7cff?style=for-the-badge" alt="Version 0.8.2" />
  <img src="https://img.shields.io/badge/Manifest-V3-64748b?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?style=for-the-badge&logo=javascript&logoColor=111827" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Chromium-Compatible-22c55e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chromium compatible" />
  <img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="https://github.com/its-me-kyro/AuraRead/stargazers"><img src="https://img.shields.io/github/stars/its-me-kyro/AuraRead?style=social" alt="GitHub stars" /></a>
  <a href="https://github.com/its-me-kyro/AuraRead/issues"><img src="https://img.shields.io/github/issues/its-me-kyro/AuraRead?style=flat-square" alt="GitHub issues" /></a>
  <a href="https://github.com/its-me-kyro/AuraRead/commits/main"><img src="https://img.shields.io/github/last-commit/its-me-kyro/AuraRead?style=flat-square" alt="Last commit" /></a>
</p>

---

## About AuraRead

**AuraRead** is a lightweight, keyboard-first text-to-speech browser extension. Read selected text or a whole webpage, follow along in a dedicated Reader tab, and listen to programming documentation and code with Developer Reading.

AuraRead uses the browser's built-in `chrome.tts` speech interface. It does not require an AuraRead account, API key, subscription, or separate desktop application. Available voices and their quality depend on the browser and operating system.

## Download

**Download the packaged extension from [GitHub Releases](https://github.com/its-me-kyro/AuraRead/releases/latest).**

1. Open the [latest release](https://github.com/its-me-kyro/AuraRead/releases/latest).
2. Find the **Assets** section.
3. Download `AuraRead-v0.8.2-final.zip`.
4. Extract the ZIP file.
5. Load the extracted folder that directly contains `manifest.json` (installation steps below).

> **Important:** Download the packaged ZIP from the release's **Assets** section. GitHub also creates automatic **Source code (zip)** and **Source code (tar.gz)** downloads. Those are repository snapshots, not the prepared release package.

[**Download AuraRead v0.8.2**](https://github.com/its-me-kyro/AuraRead/releases/latest/download/AuraRead-v0.8.2-final.zip)

## What's new in v0.8.2

### Keyboard-first reading

- Read the current webpage with `Alt + R`; the popup does not need to be opened.
- Play or pause with `Alt + P`. When idle, this shortcut attempts to read the selected text.
- Stop immediately with `Alt + S`.
- Open or close the Reader tab with `Alt + Shift + R`.
- Assign additional commands for selection reading, Reader tab controls, sentence navigation, repeat, speed, volume, and Developer Reading.

### Developer Reading overhaul

Developer Reading now has configurable pronunciation detail:

| Level | Behaviour |
| --- | --- |
| **Balanced** | Speaks important operators and syntax markers. Semicolons are announced by default. |
| **Detailed** | Speaks operators and most common punctuation, including brackets, braces, parentheses, commas, colons and dots. |
| **Strict** | Speaks every supported programming symbol, including quotes, backticks, slashes, brackets, braces, operators and punctuation. |

Additional controls:

- **Programming-language profiles:** Auto detect, JavaScript, TypeScript, HTML, CSS, Python, JSON, SQL, Bash/Shell, Rust, C, C++, C#, Java, Go, PHP, Ruby, Swift and Kotlin.
- **Always announce semicolons:** Enabled by default, including in Balanced mode. It can be switched off in Developer Reading settings.
- **Digit-by-digit numbers:** Optionally read numbers one digit at a time.
- **SQL pronunciation:** Choose “Sequel” or “S - Q - L”.
- **Pronunciation test:** Enter a code sample and hear it using the current Developer Reading settings.
- **Code preservation:** Markdown fenced code blocks and inline code are retained for speech instead of being discarded as formatting.

The pronunciation engine covers common programming operators and punctuation, including `;`, `:`, `,`, `.`, `()`, `[]`, `{}`, quotes, backticks, `\\`, `@`, `#`, `$`, `%`, `_`, `|`, `===`, `!==`, `=>`, `->`, `?.`, `??`, `&&`, `||`, `++`, `--`, `+=`, `**`, shift operators and scope separators. The exact speech output depends on the selected level and the installed TTS voice.

Examples of the spoken labels include:

| Code token | Developer Reading label |
| --- | --- |
| `;` | Semicolon |
| `===` / `!==` | Strictly equals / strictly not equals |
| `=>` | Arrow function (lambda arrow in Java and C#) |
| `?.` / `??` | Optional chaining / nullish coalescing |
| `&&` / `||` | Logical and / logical or |
| `++` / `--` | Increment / decrement (SQL `--` is a comment marker) |
| Python `//` | Floor division |
| JavaScript `//` | Line comment marker |
| `()` / `[]` / `{}` | Open and close parentheses / brackets / braces |

The labels are pronunciation hints, not a parser or compiler. Language detection is heuristic; choose a language manually when a snippet is ambiguous.

### Reader tab controls

- Sentence highlighting and click-to-seek.
- Previous and next sentence controls.
- Repeat the current sentence.
- Increase or decrease speech speed.
- Close the Reader tab from its toolbar or with `Escape`.
- In the Reader tab, use `Space` for play/pause, `Left` and `Right` arrows to navigate, `Home` to jump to the first sentence, and `End` to jump to the last sentence.

### Voice controls

- Select an available browser voice.
- Adjust speed, pitch and volume.
- Saved preferences are used for future reading sessions.

## Keyboard shortcuts

### Default shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt + P` | Play/Pause; when idle, read selected text |
| `Alt + S` | Stop reading |
| `Alt + R` | Read the current webpage |
| `Alt + Shift + R` | Open or close the AuraRead Reader tab |

### Additional assignable commands

AuraRead also registers commands that can be assigned manually from the browser's extension-shortcuts page:

| Command | Action |
| --- | --- |
| Pause | Pause speech |
| Resume | Resume speech |
| Read selection | Read the selected text |
| Open Reader | Open or focus the Reader tab |
| Close Reader | Close the Reader tab |
| Next sentence | Skip to the next sentence |
| Previous sentence | Go to the previous sentence |
| Repeat sentence | Repeat the current sentence |
| Speed up / Speed down | Change speech speed |
| Volume up / Volume down | Change speech volume |
| Toggle Developer Reading | Enable or disable Developer Reading |
| Toggle symbol detail | Cycle Balanced, Detailed and Strict |

Chrome allows an extension to provide up to four suggested default shortcuts. Other registered commands can be assigned by the user from the browser's shortcut manager. See the [Chrome Commands API documentation](https://developer.chrome.com/docs/extensions/reference/api/commands) for details.

Open the shortcut manager:

- **Chrome:** `chrome://extensions/shortcuts`
- **Brave:** `brave://extensions/shortcuts`
- **Edge:** `edge://extensions/shortcuts`

The browser or operating system may reserve certain key combinations. You can choose another shortcut in the manager when a conflict occurs.

## How to use AuraRead

### Read selected text

1. Select text on a webpage.
2. Right-click the selection.
3. Choose **Read selected text with AuraRead**.

You can also open AuraRead and press **Read selected text**, or assign a shortcut to the **Read selection** command.

### Read a whole webpage without opening the popup

1. Open the webpage.
2. Press `Alt + R`, or right-click the page and choose **Read this page with AuraRead**.
3. AuraRead extracts the main readable content and starts speech.

You can also use **Read whole page** in the popup. Browser-internal pages, extension pages, protected pages and some restricted sites cannot be accessed.

### Use the Reader tab

Open the Reader tab from the popup or press `Alt + Shift + R`. The same shortcut closes it when it is already open. Start reading a selection or webpage to display the text. The current sentence is highlighted, and you can click any sentence to jump to it.

### Configure Developer Reading

1. Open the AuraRead popup.
2. Enable **Developer Reading**.
3. Choose a programming-language profile or use **Auto detect**.
4. Choose Balanced, Detailed or Strict symbol pronunciation.
5. Keep **Always announce semicolons** enabled to hear semicolons in every Developer Reading level.
6. Use **Speak sample** to test a code snippet with the selected voice and settings.

Strict mode is intended for code where punctuation matters. It can sound slower and more mechanical because it speaks punctuation explicitly.

## Compatibility

AuraRead is designed for Chromium-based browsers that support Manifest V3, the `chrome.tts` API, and the required extension APIs.

| Browser | Support |
| --- | --- |
| Google Chrome | Supported |
| Brave | Supported |
| Microsoft Edge | Supported |
| Firefox | Not currently supported |
| Safari | Not currently supported |

Voice availability, language support and voice quality vary by platform. Linux users may need to configure speech voices through their browser or operating system. AuraRead does not install speech engines or download voice models.

## Installation

### 1. Download and extract

Download `AuraRead-v0.8.2-final.zip` from the [latest GitHub Release](https://github.com/its-me-kyro/AuraRead/releases/latest), then extract it.

Open the extracted `AuraRead-v0.8.2` folder. It should directly contain `manifest.json`, `background.js`, `dev-read.js`, and the other project files.

### 2. Load the extension

1. Open your browser's extensions page:
   - [Chrome](https://chrome://extensions)
   - [Brave](https://brave://extensions)
   - [Edge](https://edge://extensions)
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the extracted AuraRead folder containing `manifest.json`.
5. Confirm the selection.

Do not select the ZIP file itself.

### 3. Pin AuraRead

Open the browser's Extensions menu and pin AuraRead to the toolbar for quick access.

## Project structure

| File or folder | Purpose |
| --- | --- |
| `manifest.json` | Extension metadata, permissions and keyboard commands |
| `background.js` | Service worker, context menus, page extraction, TTS and playback state |
| `dev-read.js` | Developer Reading terminology and symbol-pronunciation engine |
| `popup.html` | Popup interface and settings |
| `popup.js` | Voice selection, controls, preferences and preview |
| `reader.html` | Dedicated Reader tab interface |
| `reader.js` | Sentence display, highlighting, navigation and Reader controls |
| `tests/` | Node.js tests for Developer Reading transformations |
| `icons/` | Extension icons |
| `assets/` | Project graphics and SVG banner |

## Development

AuraRead uses vanilla JavaScript and Chrome Extensions Manifest V3. No build step or package installation is required.

1. Clone or download the repository.
2. Open the folder containing `manifest.json` in your editor.
3. Load that folder as an unpacked extension.
4. After changing extension files, reload AuraRead from the browser's extensions page.

Run the pronunciation-engine tests with Node.js:

```bash
node --test tests/dev-read.test.js
```

Before submitting a change, check JavaScript syntax and validate `manifest.json`.

## Troubleshooting

| Problem | Possible solution |
| --- | --- |
| No speech is heard | Check that the browser has at least one available speech voice and that system audio is working. |
| The voice list is empty | Check browser and operating-system speech settings, then reopen the popup. |
| A shortcut does not work | Check the extension shortcut manager for conflicts and assign another combination. |
| A webpage cannot be read | Some protected, browser-internal and extension pages block script access. |
| A code symbol is not spoken | Select Detailed or Strict. Confirm that Developer Reading is enabled and that the symbol is supported by the pronunciation engine. |
| A code term sounds unusual | Try another available voice or change the SQL pronunciation setting. Voice engines pronounce terms differently. |
| The Reader tab is missing | Use the Reader button or `Alt + Shift + R` to reopen it. |

## License

AuraRead is released under the [MIT License](LICENSE).
