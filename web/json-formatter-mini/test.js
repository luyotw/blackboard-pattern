const {
  parseJson,
  formatJson,
  copyText,
  STATUS_READY,
  STATUS_FORMATTED,
  STATUS_MINIFIED,
} = require("./app.js");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (got ${actual}, expected ${expected})`);
  }
}

function testParseFormatMinify() {
  const raw = '{"a":1,"b":[1,2],"c":{"k":"v"}}';
  const parsed = parseJson(raw);
  assert(parsed.ok, "valid JSON should parse");
  assertEqual(parsed.value.a, 1, "parsed value should include a");
  assertEqual(formatJson(parsed.value, true), '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ],\n  "c": {\n    "k": "v"\n  }\n}', "format output should be pretty JSON");
  assertEqual(formatJson(parsed.value, false), '{"a":1,"b":[1,2],"c":{"k":"v"}}', "minify output should be compact JSON");

  assertEqual(formatJson(false, true), "false", "format should support booleans");
  assertEqual(formatJson(0, false), "0", "minify should support numbers");
}

function testInvalidJson() {
  const parsed = parseJson('{ "a": 1, }');
  assert(!parsed.ok, "invalid JSON should not parse");
  assert(parsed.error.includes("Parse failed"), "parse error should mention failure");
}

function testEmptyJsonParse() {
  const parsed = parseJson("");
  assert(!parsed.ok, "empty input should be parse error");
}

function testCopyStrategyFallback() {
  let calledClipboard = 0;
  let calledFallback = 0;

  const copyByClipboard = copyText("{\"a\":1}", {
    navigator: {
      clipboard: {
        writeText() {
          calledClipboard += 1;
        },
      },
    },
  });

  assertEqual(copyByClipboard.method, "clipboard", "clipboard strategy should be selected");
  assertEqual(typeof copyByClipboard.write, "function", "clipboard strategy should expose write function");

  const copyByFallback = copyText("{\"a\":1}", {
    document: {
      createElement() {
        return {
          value: "",
          setAttribute() {},
          style: {},
          select() {
            calledFallback += 1;
          },
        };
      },
      body: {
        appendChild() {},
        removeChild() {},
      },
      execCommand(command) {
        calledFallback += 1;
        return command === "copy";
      },
    },
  });

  assertEqual(copyByFallback.method, "fallback", "fallback strategy should be selected");

  const unavailable = copyText("{\"a\":1}", {});
  assertEqual(unavailable.method, "unavailable", "unavailable copy should be explicit");
}

function runSmokeTests() {
  testParseFormatMinify();
  testInvalidJson();
  testEmptyJsonParse();
  testCopyStrategyFallback();

  assert(STATUS_READY, "status constant should exist");
  assert(STATUS_FORMATTED, "status constant should exist");
  assert(STATUS_MINIFIED, "status constant should exist");

  console.log("PASS: json formatter mini smoke tests");
}

runSmokeTests();
