const assert = require("node:assert/strict");
const { test } = require("node:test");
require("../dev-read.js");

const { transform, guessLanguage } = globalThis.AuraReadPronunciation;

test("Balanced Developer Reading announces semicolons and important operators", () => {
  const spoken = transform("const answer = value >= 10;", {
    devRead: true,
    codeLanguage: "javascript",
    symbolLevel: "balanced",
    speakSemicolons: true
  });
  assert.match(spoken, /assignment/);
  assert.match(spoken, /greater than or equal to/);
  assert.match(spoken, /semicolon/);
});

test("Strict mode speaks quotes, braces, parentheses, dots and semicolons", () => {
  const spoken = transform('console.log({name: "Kyro"});', {
    devRead: true,
    codeLanguage: "javascript",
    symbolLevel: "strict",
    speakSemicolons: true
  });
  for (const phrase of ["dot", "open parenthesis", "open brace", "colon", "double quote", "close brace", "semicolon"]) {
    assert.ok(spoken.includes(phrase), `Expected strict output to include: ${phrase}`);
  }
});

test("Detailed mode speaks more punctuation than Balanced mode", () => {
  const source = "call(item.value, other);";
  const options = { devRead: true, codeLanguage: "javascript", speakSemicolons: true };
  const balanced = transform(source, { ...options, symbolLevel: "balanced" });
  const detailed = transform(source, { ...options, symbolLevel: "detailed" });
  assert.ok(!balanced.includes("open parenthesis"));
  assert.ok(detailed.includes("open parenthesis"));
  assert.ok(detailed.includes("dot"));
});

test("Semicolon announcement can be explicitly disabled", () => {
  const spoken = transform("const answer = 42;", {
    devRead: true,
    symbolLevel: "balanced",
    speakSemicolons: false
  });
  assert.ok(!spoken.includes("semicolon"));
});

test("Fenced Python code is auto-detected and line boundaries are spoken", () => {
  const source = "```python\ndef greet(name):\n    print(name)\n```";
  assert.equal(guessLanguage(source, "auto"), "python");
  const spoken = transform(source, {
    devRead: true,
    codeLanguage: "auto",
    symbolLevel: "strict",
    speakSemicolons: true
  });
  assert.match(spoken, /line break/);
  assert.match(spoken, /indent/);
  assert.match(spoken, /open parenthesis/);
});

test("SQL pronunciation preference is applied", () => {
  const sequel = transform("SQL query", { devRead: true, sqlPronunciation: "sequel" });
  const letters = transform("SQL query", { devRead: true, sqlPronunciation: "letters" });
  assert.ok(sequel.startsWith("sequel"));
  assert.ok(letters.startsWith("S Q L"));
});

test("Digit-by-digit mode expands numeric literals", () => {
  const spoken = transform("const year = 2026;", {
    devRead: true,
    codeLanguage: "javascript",
    symbolLevel: "balanced",
    digitByDigit: true,
    speakSemicolons: true
  });
  assert.match(spoken, /2 0 2 6/);
});


test("Strict mode has spoken labels for the common programming punctuation set", () => {
  const symbols = ";:,.()[]{}< >\'\"`/\\@#$%?!_=+-*&|^~";
  const spoken = transform(symbols, { devRead: true, codeLanguage: "json", symbolLevel: "strict", speakSemicolons: true });
  for (const phrase of ["semicolon", "colon", "comma", "dot", "open parenthesis", "close parenthesis", "open bracket", "close bracket", "open brace", "close brace", "less than", "greater than", "single quote", "double quote", "backtick", "slash", "backslash", "at sign", "hash", "dollar sign", "percent", "question mark", "logical not", "underscore", "assignment", "plus", "minus", "asterisk", "ampersand", "pipe", "caret", "tilde"]) {
    assert.ok(spoken.includes(phrase), `Expected strict output to include: ${phrase}`);
  }
});


test("Developer Reading preserves underscores and markdown-like characters in code", () => {
  const spoken = transform("__init__ = value;", {
    devRead: true,
    codeLanguage: "python",
    symbolLevel: "strict",
    speakSemicolons: true
  });
  assert.ok(spoken.includes("underscore"));
  assert.ok(spoken.includes("semicolon"));
  assert.ok(spoken.includes("assignment"));
});


test("Auto-detection recognises Rust before generic let declarations", () => {
  assert.equal(guessLanguage("fn main() { let count = 3; }"), "rust");
});

test("Mixed fenced code blocks use each block's own language profile", () => {
  const spoken = transform("```javascript\nconst next = value => value;\n```\n```python\nresult = total // 2\n```", {
    devRead: true,
    codeLanguage: "auto",
    symbolLevel: "detailed",
    speakSemicolons: true
  });
  assert.match(spoken, /arrow function/);
  assert.match(spoken, /floor division/);
});

test("SQL double-dash comments receive a language-aware label", () => {
  const spoken = transform("SELECT 1; -- note", {
    devRead: true,
    codeLanguage: "sql",
    symbolLevel: "balanced",
    speakSemicolons: true
  });
  assert.match(spoken, /SQL comment marker/);
});


test("Python hash comments and decorators use coding terminology", () => {
  const spoken = transform("# explanation\n@classmethod", {
    devRead: true,
    codeLanguage: "python",
    symbolLevel: "strict"
  });
  assert.match(spoken, /comment marker/);
  assert.match(spoken, /decorator marker/);
});

test("PHP dollar signs are announced as variable markers in Strict mode", () => {
  const spoken = transform("$name = 'Kyro';", {
    devRead: true,
    codeLanguage: "php",
    symbolLevel: "strict",
    speakSemicolons: true
  });
  assert.match(spoken, /variable marker/);
});
