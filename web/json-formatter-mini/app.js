const STATUS_READY = "ready";
const STATUS_FORMATTED = "formatted";
const STATUS_MINIFIED = "minified";
const STATUS_CLEARED = "cleared";
const STATUS_COPIED = "copied";
const STATUS_ERROR = "error";

const STATUS_TEXT = {
  [STATUS_READY]: "Ready",
  [STATUS_FORMATTED]: "Formatted",
  [STATUS_MINIFIED]: "Minified",
  [STATUS_CLEARED]: "Cleared",
  [STATUS_COPIED]: "Copied",
  [STATUS_ERROR]: "Parse error",
};

const STATUS_MESSAGES = {
  [STATUS_READY]: "Paste JSON and choose Format or Minify.",
  [STATUS_FORMATTED]: "Input JSON was formatted successfully.",
  [STATUS_MINIFIED]: "Input JSON was minified successfully.",
  [STATUS_CLEARED]: "Input and output were cleared.",
  [STATUS_COPIED]: "Output copied to clipboard.",
  [STATUS_ERROR]: "Invalid JSON. Check syntax and try again.",
};

function parseJson(rawValue) {
  const text = String(rawValue ?? "").trim();
  if (!text) {
    return { ok: false, error: "Input is empty; paste JSON first." };
  }

  try {
    return { ok: true, value: JSON.parse(text), raw: text };
  } catch (error) {
    return {
      ok: false,
      error: `Parse failed: ${error && error.message ? error.message : String(error)}`,
    };
  }
}

function formatJson(value, pretty = true) {
  if (value === undefined) {
    return "";
  }
  return pretty ? JSON.stringify(value, null, 2) : JSON.stringify(value);
}

function setStatus(status, customMessage = "") {
  if (typeof document === "undefined") {
    return;
  }
  const statusLabel = document.getElementById("status-label");
  const statusMessage = document.getElementById("status-message");
  if (!statusLabel || !statusMessage) {
    return;
  }

  statusLabel.className = `status status-${status}`;
  statusLabel.textContent = STATUS_TEXT[status] || status;
  statusMessage.textContent = customMessage || STATUS_MESSAGES[status] || "";
}

function copyText(text, dependency = {}) {
  if (typeof text !== "string") {
    return { ok: false, method: "none", error: "No text provided." };
  }

  if (dependency.navigator && dependency.navigator.clipboard && typeof dependency.navigator.clipboard.writeText === "function") {
    return { method: "clipboard", write: () => dependency.navigator.clipboard.writeText(text) };
  }

  if (typeof dependency.document !== "undefined") {
    return {
      method: "fallback",
      write: () => {
        const textarea = dependency.document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        dependency.document.body.appendChild(textarea);
        textarea.select();
        const copied = dependency.document.execCommand("copy");
        dependency.document.body.removeChild(textarea);
        if (!copied) {
          throw new Error("Fallback copy command returned false.");
        }
      },
    };
  }

  return { method: "unavailable", write: null };
}

async function copyOutput(dependency = {}) {
  const outputEl = typeof document !== "undefined" ? document.getElementById("json-output") : null;
  const text = outputEl ? outputEl.value : "";
  const runtimeDependency = {
    navigator: dependency.navigator !== undefined ? dependency.navigator : typeof navigator !== "undefined" ? navigator : undefined,
    document: dependency.document !== undefined ? dependency.document : (typeof document !== "undefined" ? document : undefined),
  };
  const resolver = copyText(text, runtimeDependency || {});

  if (!resolver.write) {
    setStatus(STATUS_ERROR, "Clipboard copy is unavailable in this environment.");
    return { ok: false, method: resolver.method || "none", error: "No copy strategy available." };
  }

  try {
    const result = resolver.write();
    if (result && typeof result.then === "function") {
      await result;
    }
    setStatus(STATUS_COPIED, `Output copied using ${resolver.method} method.`);
    return { ok: true, method: resolver.method };
  } catch (error) {
    setStatus(STATUS_ERROR, `Copy failed: ${error && error.message ? error.message : String(error)}.`);
    return { ok: false, method: resolver.method, error: error && error.message ? error.message : String(error) };
  }
}

async function handleFormat() {
  const inputEl = document.getElementById("json-input");
  const outputEl = document.getElementById("json-output");
  const parsed = parseJson(inputEl ? inputEl.value : "");

  if (!parsed.ok) {
    setStatus(STATUS_ERROR, parsed.error);
    return;
  }

  if (outputEl) {
    outputEl.value = formatJson(parsed.value, true);
  }
  setStatus(STATUS_FORMATTED);
}

async function handleMinify() {
  const inputEl = document.getElementById("json-input");
  const outputEl = document.getElementById("json-output");
  const parsed = parseJson(inputEl ? inputEl.value : "");

  if (!parsed.ok) {
    setStatus(STATUS_ERROR, parsed.error);
    return;
  }

  if (outputEl) {
    outputEl.value = formatJson(parsed.value, false);
  }
  setStatus(STATUS_MINIFIED);
}

function handleClear() {
  const inputEl = document.getElementById("json-input");
  const outputEl = document.getElementById("json-output");
  if (inputEl) {
    inputEl.value = "";
  }
  if (outputEl) {
    outputEl.value = "";
  }
  setStatus(STATUS_CLEARED);
}

function bindActions() {
  const formatBtn = document.getElementById("format-btn");
  const minifyBtn = document.getElementById("minify-btn");
  const clearBtn = document.getElementById("clear-btn");
  const copyBtn = document.getElementById("copy-btn");

  if (formatBtn) {
    formatBtn.addEventListener("click", handleFormat);
  }
  if (minifyBtn) {
    minifyBtn.addEventListener("click", handleMinify);
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", handleClear);
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", copyOutput);
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    setStatus(STATUS_READY);
    bindActions();
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    parseJson,
    formatJson,
    setStatus,
    copyText,
    copyOutput,
    handleFormat,
    handleMinify,
    handleClear,
    STATUS_READY,
    STATUS_FORMATTED,
    STATUS_MINIFIED,
    STATUS_CLEARED,
    STATUS_COPIED,
    STATUS_ERROR,
  };
}
