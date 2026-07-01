(function () {
  'use strict';

  const DEFAULTS = {
    minFontSize: 16,
    maxFontSize: 28,
    minViewport: 320,
    maxViewport: 1200
  };
  const PRECISION = 4;
  const MIN_ALLOWED = 0;
  const INPUT_FIELDS = [
    { key: 'minFontSize', label: 'Minimum font size' },
    { key: 'maxFontSize', label: 'Maximum font size' },
    { key: 'minViewport', label: 'Minimum viewport width', greaterThanZero: true },
    { key: 'maxViewport', label: 'Maximum viewport width', greaterThanZero: true }
  ];

  function round4(value) {
    if (!Number.isFinite(value)) return '';
    const normalized = Math.abs(value) < 1e-12 ? 0 : value;
    return normalized.toFixed(PRECISION).replace(/\.?0+$/u, '');
  }

  function parseSingleInput(value) {
    const normalized = String(value ?? '').trim();
    if (normalized === '') {
      return Number.NaN;
    }
    return Number(normalized);
  }

  function parseInputMap(raw) {
    return {
      minFontSize: parseSingleInput(raw.minFontSize),
      maxFontSize: parseSingleInput(raw.maxFontSize),
      minViewport: parseSingleInput(raw.minViewport),
      maxViewport: parseSingleInput(raw.maxViewport)
    };
  }

  function validateInputs(values) {
    const errors = [];
    const parsed = parseInputMap(values);

    INPUT_FIELDS.forEach((field) => {
      const value = parsed[field.key];
      const label = field.label;
      const rawValue = String(values[field.key] ?? '').trim();

      if (!Number.isFinite(value)) {
        if (String(rawValue ?? '').trim() === '') {
          errors.push(`${label} cannot be empty.`);
          return;
        }
        errors.push(`${label} must be a valid number.`);
        return;
      }

      if (field.greaterThanZero && value <= MIN_ALLOWED) {
        errors.push(`${label} must be greater than 0.`);
        return;
      }
      if (value < MIN_ALLOWED) {
        errors.push(`${label} cannot be negative.`);
      }
    });

    if (!Number.isFinite(parsed.maxFontSize) || !Number.isFinite(parsed.minFontSize)) {
      return { valid: false, values: parsed, errors };
    }
    if (parsed.maxFontSize <= parsed.minFontSize) {
      errors.push('Maximum font size must be greater than minimum font size.');
    }

    if (!Number.isFinite(parsed.maxViewport) || !Number.isFinite(parsed.minViewport)) {
      return { valid: false, values: parsed, errors };
    }
    if (parsed.maxViewport <= parsed.minViewport) {
      errors.push('Maximum viewport width must be greater than minimum viewport width.');
    }

    if (parsed.maxViewport - parsed.minViewport === 0) {
      errors.push('Viewport span must not be zero.');
    }

    return {
      valid: errors.length === 0,
      values: parsed,
      errors
    };
  }

  function calculateClamp(values) {
    const {
      minFontSize: sMin,
      maxFontSize: sMax,
      minViewport: vMin,
      maxViewport: vMax
    } = values;

    const slope = (sMax - sMin) / (vMax - vMin) * 100;
    const intercept = sMin - (slope / 100) * vMin;
    const preferred = `${round4(intercept)}px + ${round4(slope)}vw`;
    return {
      slope,
      intercept,
      slopeDisplay: round4(slope),
      interceptDisplay: round4(intercept),
      preferredText: preferred,
      clampText: `clamp(${round4(sMin)}px, ${preferred}, ${round4(sMax)}px)`,
      formula: {
        slope: `(${sMax} - ${sMin}) / (${vMax} - ${vMin}) * 100 = ${round4(slope)}`,
        intercept: `${sMin} - (${round4(slope)} / 100) * ${vMin} = ${round4(intercept)}`
      }
    };
  }

  function copyWithFallback(text, options = {}) {
    const clipboardWrite = options.clipboardWrite;
    const fallbackCopy = typeof options.fallbackCopy === 'function'
      ? options.fallbackCopy
      : () => false;

    if (typeof clipboardWrite === 'function') {
      return Promise.resolve()
        .then(() => clipboardWrite(text))
        .then(() => ({ method: 'clipboard-api', text }))
        .catch(() => Promise.resolve(fallbackCopy(text)).then(() => ({ method: 'fallback', text })));
    }

    return Promise.resolve(fallbackCopy(text)).then(() => ({ method: 'fallback', text }));
  }

  function getFormElementValues(form) {
    return {
      minFontSize: form.minFontSize.value,
      maxFontSize: form.maxFontSize.value,
      minViewport: form.minViewport.value,
      maxViewport: form.maxViewport.value
    };
  }

  function setElementValue(element, value) {
    element.value = String(value);
  }

  function showStatus(message, isError = false) {
    const status = document.getElementById('statusBar');
    status.textContent = message;
    status.classList.toggle('error', isError);
  }

  function renderErrors(errors) {
    const container = document.getElementById('errors');
    if (!errors.length) {
      container.classList.add('hidden');
      container.innerHTML = '';
      return;
    }

    const list = errors.map((item) => `<div>${item}</div>`).join('');
    container.innerHTML = list;
    container.classList.remove('hidden');
  }

  function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!copied) {
      throw new Error('Fallback copy failed.');
    }
    return true;
  }

  function copyResult(clampText) {
    const copyStatus = document.getElementById('copyStatus');
    return copyWithFallback(clampText, {
      clipboardWrite: typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        navigator.clipboard.writeText
        ? (value) => navigator.clipboard.writeText(value)
        : null,
      fallbackCopy: fallbackCopyToClipboard
    }).then(({ method }) => {
      copyStatus.textContent = `Copied (${method}).`;
      return true;
    }).catch(() => {
      copyStatus.textContent = 'Copy failed.';
      return false;
    });
  }

  function fillDefaults(form) {
    setElementValue(form.minFontSize, DEFAULTS.minFontSize);
    setElementValue(form.maxFontSize, DEFAULTS.maxFontSize);
    setElementValue(form.minViewport, DEFAULTS.minViewport);
    setElementValue(form.maxViewport, DEFAULTS.maxViewport);
    return DEFAULTS;
  }

  function renderResult(validation) {
    const output = document.getElementById('clampOutput');
    const slope = document.getElementById('slopeValue');
    const intercept = document.getElementById('interceptValue');
    const formulaStatus = document.getElementById('formulaStatus');
    const formulaDetails = document.getElementById('formulaDetails');
    const values = validation.values;

    if (!validation.valid) {
      renderErrors(validation.errors);
      showStatus('Please fix validation errors before calculating.', true);
      output.textContent = 'clamp(...)';
      slope.textContent = '—';
      intercept.textContent = '—';
      formulaStatus.textContent = 'Invalid input set.';
      return;
    }

    const result = calculateClamp(validation.values);
    output.textContent = result.clampText;
    slope.textContent = `${result.slopeDisplay} vw`;
    intercept.textContent = `${result.interceptDisplay} px`;
    formulaStatus.textContent = 'Formula applied.';
    formulaDetails.textContent = `Slope formula:
${result.formula.slope}
Intercept formula:
${result.formula.intercept}
Clamp:
clamp(${round4(values.minFontSize)}px, ${result.preferredText}, ${round4(values.maxFontSize)}px)`;
    renderErrors([]);
    showStatus('Valid formula computed.', false);
  }

  function calculateAndRender() {
    const form = document.getElementById('clamp-form');
    const raw = getFormElementValues(form);
    const validation = validateInputs(raw);
    renderResult(validation);
    return validation;
  }

  function bindEvents() {
    const form = document.getElementById('clamp-form');
    const resetBtn = document.getElementById('resetBtn');
    const copyBtn = document.getElementById('copyBtn');

    form.addEventListener('input', calculateAndRender);
    resetBtn.addEventListener('click', () => {
      fillDefaults(form);
      calculateAndRender();
    });
    copyBtn.addEventListener('click', () => {
      const outputText = document.getElementById('clampOutput').textContent;
      if (!outputText || outputText === 'clamp(...)') {
        copyResult(outputText);
        return;
      }
      copyResult(outputText);
    });
  }

  function initCssClampCalculator() {
    const form = document.getElementById('clamp-form');
    if (!form) {
      return;
    }
    fillDefaults(form);
    bindEvents();
    calculateAndRender();
  }

  if (typeof window !== 'undefined') {
    window.initCssClampCalculator = initCssClampCalculator;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      DEFAULTS,
      parseInputMap,
      validateInputs,
      calculateClamp,
      round4,
      copyWithFallback,
      fillDefaults
    };
  }

})();
