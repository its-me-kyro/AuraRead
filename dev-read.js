/* AuraRead pronunciation engine. No dependencies; safe to run in an MV3 service worker. */
(() => {
  "use strict";

  const COMMON_TERMS = {
    "uuid": "U U I D", "api": "A P I", "apis": "A P I s", "cli": "C L I",
    "gui": "G U I", "ide": "I D E", "ides": "I D E s", "dom": "D O M",
    "url": "U R L", "uri": "U R I", "http": "H T T P", "https": "H T T P S",
    "html": "H T M L", "css": "C S S", "xml": "X M L", "json": "jay-sun",
    "yaml": "yam-ul", "yml": "yam-ul", "toml": "tom-ul", "js": "JavaScript",
    "jsx": "J S X", "ts": "TypeScript", "tsx": "T S X", "sql": "sequel",
    "npm": "N P M", "npx": "N P X", "pnpm": "P N P M", "github": "GitHub",
    "gitlab": "GitLab", "oauth": "oh-auth", "ssh": "S S H", "tcp": "T C P",
    "udp": "U D P", "dns": "D N S", "sdk": "S D K", "jwt": "J W T",
    "regex": "rej-ex", "utf-8": "U T F eight", "utf8": "U T F eight", "ascii": "ask-ee",
    "stdin": "standard input", "stdout": "standard output", "stderr": "standard error",
    "cwd": "current working directory", "env": "environment", "dotenv": "dot env",
    "wasm": "waz-em", "webassembly": "web assembly", "cpu": "C P U", "gpu": "G P U",
    "ram": "ram", "ui": "U I", "ux": "U X", "os": "O S", "macos": "Mac O S",
    "ios": "I O S", "k8s": "Kubernetes", "kubectl": "cube control", "nginx": "engine X",
    "redis": "red-iss", "postgresql": "Postgres Q L", "postgres": "Postgres",
    "mysql": "My S Q L", "sqlite": "S Q L lite", "node.js": "Node J S",
    "c#": "C sharp", "c++": "C plus plus", ".net": "dot net"
  };

  const OPERATORS = {
    "<!--": "HTML comment start",
    "-->": "HTML comment end",
    ">>>=": "unsigned right shift assignment",
    "<=>": "spaceship comparison",
    "??=": "nullish coalescing assignment",
    "&&=": "logical and assignment",
    "||=": "logical or assignment",
    "**=": "exponentiation assignment",
    "<<=": "left shift assignment",
    ">>=": "right shift assignment",
    "...": "spread",
    "===": "strictly equals",
    "!==": "strictly not equals",
    "?.": "optional chaining",
    "??": "nullish coalescing",
    "=>": "arrow function",
    "->": "arrow",
    "->*": "pointer to member operator",
    ".*": "pointer to member operator",
    "/*": "block comment start",
    "*/": "block comment end",
    "//": "double slash",
    "==": "equals",
    "!=": "not equals",
    "<>": "not equals",
    "<=": "less than or equal to",
    ">=": "greater than or equal to",
    "&&": "logical and",
    "||": "logical or",
    "++": "increment",
    "--": "decrement",
    "**": "exponentiation",
    "<<": "left shift",
    ">>>": "unsigned right shift",
    ">>": "right shift",
    "+=": "plus equals",
    "-=": "minus equals",
    "*=": "times equals",
    "/=": "divided by equals",
    "%=": "modulo equals",
    "&=": "bitwise and equals",
    "|=": "bitwise or equals",
    "^=": "bitwise xor equals",
    "::": "scope resolution",
    ":=": "assignment operator",
    "..=": "inclusive range",
    "..": "range",
    "?:": "ternary operator",
    "=": "assignment",
    "!": "logical not",
    "+": "plus",
    "-": "minus",
    "*": "asterisk",
    "/": "slash",
    "%": "percent",
    "&": "ampersand",
    "|": "pipe",
    "^": "caret",
    "~": "tilde"
  };

  const PUNCTUATION = {
    ";": "semicolon", ":": "colon", ",": "comma", ".": "dot",
    "(": "open parenthesis", ")": "close parenthesis",
    "[": "open bracket", "]": "close bracket",
    "{": "open brace", "}": "close brace",
    "<": "less than", ">": "greater than",
    "'": "single quote", '"': "double quote", "`": "backtick",
    "\\": "backslash", "@": "at sign", "#": "hash",
    "$": "dollar sign", "?": "question mark", "!": "exclamation mark",
    "_": "underscore", "=": "equals", "+": "plus", "-": "minus",
    "*": "asterisk", "/": "slash", "%": "percent", "&": "ampersand",
    "|": "pipe", "^": "caret", "~": "tilde"
  };

  const ALWAYS_SPOKEN = new Set([";", "===", "!==", "==", "!=", "<>", "<=", ">=", "=>", "->", "&&", "||", "??", "?.", "=", "+=", "-=", "++", "--", "!"]);
  const MOST_SPOKEN = new Set([",", ".", ":", "(", ")", "[", "]", "{", "}", "<", ">", "?", "!", "...", "**", "::", ":="]);

  function guessLanguage(text, preferred = "auto") {
    if (preferred && preferred !== "auto") return preferred;
    const sample = String(text || "");
    const fence = sample.match(/```\s*([a-zA-Z0-9_+#.-]+)/);
    if (fence) {
      const aliases = {
        javascript: "javascript", js: "javascript", mjs: "javascript", cjs: "javascript",
        typescript: "typescript", ts: "typescript", tsx: "typescript", jsx: "javascript",
        python: "python", py: "python", html: "html", htm: "html", css: "css",
        json: "json", sql: "sql", sh: "bash", bash: "bash", zsh: "bash",
        rust: "rust", rs: "rust", c: "c", h: "c", cc: "cpp", cpp: "cpp", cxx: "cpp",
        csharp: "csharp", cs: "csharp", java: "java", go: "go", php: "php",
        ruby: "ruby", rb: "ruby", swift: "swift", kotlin: "kotlin", kt: "kotlin"
      };
      const tagged = aliases[fence[1].toLowerCase()];
      if (tagged) return tagged;
    }
    if (/^\s*#!/.test(sample) || /\b(export PATH|set -[a-z]|fi\s*$|then\s*$)/m.test(sample)) return "bash";
    if (/\b(def|elif|lambda|None|self)\b|\bprint\s*\(/.test(sample)) return "python";
    if (/\b(fn|impl|pub|let mut|use std::|crate::)\b/.test(sample)) return "rust";
    if (/\b(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE|ALTER TABLE)\b/i.test(sample)) return "sql";
    if (/<\?php|\$[A-Za-z_][A-Za-z0-9_]*\s*(?:->|=)|\bfunction\s+[A-Za-z_]/i.test(sample)) return "php";
    if (/\b(package main|func\s+\w+|fmt\.Print)/.test(sample)) return "go";
    if (/\b(using System;|namespace [A-Za-z]|Console\.Write|public static void main)/.test(sample)) {
      return /using System;|Console\.Write|namespace [A-Za-z]/.test(sample) ? "csharp" : "java";
    }
    if (/#include\s*[<"]|std::|std\.cout|cout\s*<</.test(sample)) return "cpp";
    if (/\b(public static void main|System\.out\.println)/.test(sample)) return "java";
    if (/<\/?[A-Za-z][^>]*>|<!DOCTYPE\s+html/i.test(sample)) return "html";
    if (/(?:^|[}\n])\s*[.#]?[A-Za-z][\w.#:-]*\s*\{\s*(?:[a-z-]+\s*:|$)/m.test(sample)) return "css";
    if (/\b(interface|type|enum)\s+\w+|\b(const|let|var)\s+\w+|console\.log|\?\./.test(sample)) return "javascript";
    if (/\b(class|def)\s+\w+|\bputs\s+/.test(sample)) return "ruby";
    return "javascript";
  }

  function expandTerms(text, language, settings) {
    let result = text;
    const terms = { ...COMMON_TERMS };
    const sqlMode = settings.sqlPronunciation || "sequel";
    terms.sql = sqlMode === "letters" ? "S Q L" : "sequel";
    if (language === "python") {
      terms.py = "Python";
    }
    const keys = Object.keys(terms).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(^|[^A-Za-z0-9_])(${escaped})(?=$|[^A-Za-z0-9_])`, "gi");
      result = result.replace(re, (_match, prefix) => prefix + terms[key]);
    }
    return result;
  }

  function cleanMarkdown(source, preserveSymbols = false) {
    const blocks = [];
    let text = String(source || "").replace(/\r\n?/g, "\n");
    text = text.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (_m, info, code) => {
      const index = blocks.length;
      blocks.push({ type: "block", info: String(info || "").trim(), text: code });
      return `\n\u0001AURACODE${index}\u0002\n`;
    });
    if (!preserveSymbols) {
      text = text.replace(/`([^`\n]+)`/g, (_m, code) => {
        const index = blocks.length;
        blocks.push({ type: "inline", info: "", text: code });
        return `\u0001AURACODE${index}\u0002`;
      });
      text = text
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^\s*>\s?/gm, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/_([^_]+)_/g, "$1")
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)");
    }
    return { text, blocks };
  }

  function shouldSpeak(token, level, speakSemicolons) {
    if (token === ";") return speakSemicolons;
    if (level === "strict") return true;
    if (level === "detailed") return Object.prototype.hasOwnProperty.call(OPERATORS, token) || ALWAYS_SPOKEN.has(token) || MOST_SPOKEN.has(token);
    if (level === "balanced") return ALWAYS_SPOKEN.has(token);
    return ALWAYS_SPOKEN.has(token);
  }

  function applySymbols(text, level, language, settings) {
    const keys = Object.keys(OPERATORS).sort((a, b) => b.length - a.length);
    const punctuationLevel = level || "balanced";
    const speakSemicolons = settings.speakSemicolons !== false;
    let result = "";
    let i = 0;
    while (i < text.length) {
      let found = null;
      for (const token of keys) {
        if (text.startsWith(token, i) && shouldSpeak(token, punctuationLevel, speakSemicolons)) {
          found = token;
          break;
        }
      }
      if (found) {
        let phrase = OPERATORS[found];
        if (found === "=>" && (language === "java" || language === "csharp")) phrase = "lambda arrow";
        if (found === "..." && language === "python") phrase = "ellipsis";
        if (found === "->" && (language === "python" || language === "rust")) phrase = "return type arrow";
        if (found === "->" && language === "php") phrase = "object access operator";
        if (found === ":=" && language === "python") phrase = "walrus operator";
        if (found === ":=" && language === "go") phrase = "short variable declaration";
        if (found === "::" && language === "rust") phrase = "path separator";
        if (found === "::" && language === "java") phrase = "method reference operator";
        if (found === "//" && language === "python") phrase = "floor division";
        if (found === "//" && ["javascript", "typescript", "java", "c", "cpp", "csharp", "go", "rust", "php"].includes(language)) phrase = "line comment marker";
        if (found === "--" && language === "sql") phrase = "SQL comment marker";
        result += ` ${phrase} `;
        i += found.length;
        continue;
      }
      const character = text[i];
      if (PUNCTUATION[character] && shouldSpeak(character, punctuationLevel, speakSemicolons)) {
        let phrase = PUNCTUATION[character];
        if (character === "#" && ["python", "bash", "ruby"].includes(language)) phrase = "comment marker";
        if (character === "@" && ["python", "javascript", "typescript"].includes(language)) phrase = "decorator marker";
        if (character === "@" && language === "java") phrase = "annotation marker";
        if (character === "@" && language === "csharp") phrase = "attribute marker";
        if (character === "$" && language === "php") phrase = "variable marker";
        result += ` ${phrase} `;
      } else {
        result += character;
      }
      i++;
    }
    return result;
  }

  function speakNumbers(text, enabled) {
    if (!enabled) return text;
    return text.replace(/\b\d+(?:\.\d+)?\b/g, value => value.replace(".", " point ").replace(/\d/g, digit => `${digit} `).trim());
  }

  function describeCodeLayout(code) {
    const lines = String(code || "").replace(/\r\n?/g, "\n").split("\n");
    let previousIndent = 0;
    return lines.map((line, index) => {
      const leading = (line.match(/^[ \t]*/) || [""])[0];
      const indent = leading.replace(/\t/g, "    ").length;
      let prefix = "";
      if (index > 0 && indent > previousIndent) prefix = " indent ".repeat(Math.min(4, Math.ceil((indent - previousIndent) / 4)));
      else if (index > 0 && indent < previousIndent) prefix = " dedent ".repeat(Math.min(4, Math.ceil((previousIndent - indent) / 4)));
      previousIndent = indent;
      return `${prefix}${line.trim()}`;
    }).join(" line break ");
  }

  function transform(input, options = {}) {
    const source = String(input || "");
    if (!source.trim()) return "";
    const devRead = !!options.devRead;
    const parsed = cleanMarkdown(source, devRead);
    const language = guessLanguage(source, options.codeLanguage || "auto");
    let text = parsed.text;

    // Read fenced and inline code spans as actual content. Markdown fences themselves are not code.
    for (let index = 0; index < parsed.blocks.length; index++) {
      const block = parsed.blocks[index];
      let codeText = block.text;
      const blockLanguage = devRead && block.type === "block"
        ? guessLanguage(`\`\`\`${block.info}\n${codeText}\n\`\`\``, options.codeLanguage || "auto")
        : language;
      if (devRead && block.type === "block") codeText = describeCodeLayout(codeText);
      else if (block.type === "inline") codeText = codeText.replace(/[ \t]{2,}/g, " ").trim();
      if (devRead) {
        codeText = expandTerms(codeText, blockLanguage, options);
        codeText = speakNumbers(codeText, !!options.digitByDigit);
        codeText = applySymbols(codeText, options.symbolLevel || "balanced", blockLanguage, options);
      }
      const spoken = block.type === "block" ? ` code block starts ${codeText} code block ends ` : ` ${codeText} `;
      text = text.replace(`\u0001AURACODE${index}\u0002`, spoken);
    }

    if (devRead) {
      text = expandTerms(text, language, options);
      text = speakNumbers(text, !!options.digitByDigit);
      text = applySymbols(text, options.symbolLevel || "balanced", language, options);
    }

    return text
      .replace(/[\t ]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  globalThis.AuraReadPronunciation = Object.freeze({ transform, guessLanguage });
})();
