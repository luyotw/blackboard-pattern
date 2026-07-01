'use strict';

const assert = require('assert');
const {
  DEFAULTS,
  validateInputs,
  calculateClamp,
  fillDefaults,
  copyWithFallback
} = require('./app.js');

function makeValidation(values) {
  const result = validateInputs(values);
  if (!result.valid) {
    throw new Error(`Validation failed unexpectedly: ${result.errors.join(' | ')}`);
  }
  return result.values;
}

function testCalculation() {
  const values = makeValidation({
    minFontSize: 20,
    maxFontSize: 32,
    minViewport: 400,
    maxViewport: 1024
  });
  const result = calculateClamp(values);

  assert.strictEqual(result.slopeDisplay, '1.9231');
  assert.strictEqual(result.interceptDisplay, '12.3077');
  assert.strictEqual(result.clampText, 'clamp(20px, 12.3077px + 1.9231vw, 32px)');
  assert.ok(result.formula.slope.includes('(32 - 20) / (1024 - 400) * 100 = 1.9231'));
}

function testValidation() {
  const reversedSizes = validateInputs({
    minFontSize: 24,
    maxFontSize: 24,
    minViewport: 320,
    maxViewport: 1200
  });
  assert.strictEqual(reversedSizes.valid, false);
  assert.ok(
    reversedSizes.errors.includes('Maximum font size must be greater than minimum font size.')
  );

  const reversedViewport = validateInputs({
    minFontSize: 16,
    maxFontSize: 30,
    minViewport: 1200,
    maxViewport: 600
  });
  assert.strictEqual(reversedViewport.valid, false);
  assert.ok(
    reversedViewport.errors.includes('Maximum viewport width must be greater than minimum viewport width.')
  );

  const notNumbers = validateInputs({
    minFontSize: 'abc',
    maxFontSize: 30,
    minViewport: 320,
    maxViewport: 1200
  });
  assert.strictEqual(notNumbers.valid, false);
  assert.ok(notNumbers.errors.includes('Minimum font size must be a valid number.'));

  const blankInput = validateInputs({
    minFontSize: '',
    maxFontSize: 28,
    minViewport: 320,
    maxViewport: 1200
  });
  assert.strictEqual(blankInput.valid, false);
  assert.ok(blankInput.errors.includes('Minimum font size cannot be empty.'));

  const blankWhitespaceInput = validateInputs({
    minFontSize: '  ',
    maxFontSize: 28,
    minViewport: 320,
    maxViewport: 1200
  });
  assert.strictEqual(blankWhitespaceInput.valid, false);
  assert.ok(blankWhitespaceInput.errors.includes('Minimum font size cannot be empty.'));

  const zeroMinViewport = validateInputs({
    minFontSize: 16,
    maxFontSize: 28,
    minViewport: 0,
    maxViewport: 1200
  });
  assert.strictEqual(zeroMinViewport.valid, false);
  assert.ok(zeroMinViewport.errors.includes('Minimum viewport width must be greater than 0.'));

  const zeroMaxViewport = validateInputs({
    minFontSize: 16,
    maxFontSize: 28,
    minViewport: 320,
    maxViewport: 0
  });
  assert.strictEqual(zeroMaxViewport.valid, false);
  assert.ok(zeroMaxViewport.errors.includes('Maximum viewport width must be greater than 0.'));
}

async function testResetDefaults() {
  const mockForm = {
    minFontSize: { value: '' },
    maxFontSize: { value: '' },
    minViewport: { value: '' },
    maxViewport: { value: '' }
  };

  fillDefaults(mockForm);
  assert.strictEqual(mockForm.minFontSize.value, String(DEFAULTS.minFontSize));
  assert.strictEqual(mockForm.maxFontSize.value, String(DEFAULTS.maxFontSize));
  assert.strictEqual(mockForm.minViewport.value, String(DEFAULTS.minViewport));
  assert.strictEqual(mockForm.maxViewport.value, String(DEFAULTS.maxViewport));
}

async function testCopyFallbackLogic() {
  const calls = [];
  const clipboardWrite = async (text) => {
    calls.push('clipboard');
    return text;
  };
  const fallback = (text) => {
    calls.push('fallback');
    return text;
  };

  const usedClipboard = await copyWithFallback('clamp(1px, 2px + 3vw, 4px)', {
    clipboardWrite,
    fallbackCopy: fallback
  });
  assert.strictEqual(usedClipboard.method, 'clipboard-api');

  const failedClipboard = await copyWithFallback('clamp(1px, 2px + 3vw, 4px)', {
    clipboardWrite: async () => {
      throw new Error('clipboard blocked');
    },
    fallbackCopy: fallback
  });
  assert.strictEqual(failedClipboard.method, 'fallback');

  const fallbackOnly = await copyWithFallback('clamp(1px, 2px + 3vw, 4px)', {
    fallbackCopy: fallback
  });
  assert.strictEqual(fallbackOnly.method, 'fallback');

  assert.ok(calls.includes('clipboard'));
  assert.ok(calls.includes('fallback'));
}

async function run() {
  console.log('Running CSS clamp calculator checks...');
  testCalculation();
  testValidation();
  await testResetDefaults();
  await testCopyFallbackLogic();
  console.log('All checks passed.');
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
