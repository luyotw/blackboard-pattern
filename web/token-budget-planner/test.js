const { calculateTokenPlan, TIGHT_THRESHOLD } = require("./app.js");

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (got ${actual}, expected ${expected})`);
  }
}

function assertApproxEqual(actual, expected, delta, message) {
  const diff = Math.abs(actual - expected);
  if (diff > delta) {
    throw new Error(`${message} (got ${actual}, expected ${expected}, diff ${diff})`);
  }
}

function runSmokeTests() {
  const normal = calculateTokenPlan({
    totalBudget: "100000",
    promptTokens: "25000",
    desiredResponseTokens: "8000",
    reservePercent: "10",
  });
  assertEqual(normal.status, "Ready", "normal plan status");
  assertEqual(normal.fieldErrors.totalBudget, "", "normal total field error");
  assertEqual(normal.fieldErrors.reservePercent, "", "normal reserve field error");
  assertApproxEqual(normal.reserve, 10000, 1e-9, "reserve calc");
  assertApproxEqual(normal.remaining, 57000, 1e-9, "remaining calc");
  assertApproxEqual(normal.usagePercent, 36.666666666666664, 1e-9, "usage percent");

  const over = calculateTokenPlan({
    totalBudget: "10000",
    promptTokens: "7000",
    desiredResponseTokens: "5000",
    reservePercent: "10",
  });
  assertEqual(over.status, "Over budget", "over budget status");
  assertApproxEqual(over.remaining, -3000, 1e-9, "over budget remaining");

  const invalid = calculateTokenPlan({
    totalBudget: "",
    promptTokens: "abc",
    desiredResponseTokens: "100",
    reservePercent: "10",
  });
  assertEqual(invalid.status, "Validation error", "invalid status");
  if (invalid.fieldErrors.totalBudget.length === 0 || invalid.fieldErrors.promptTokens.length === 0) {
    throw new Error("expected validation messages for invalid fields");
  }

  const zeroWorkBudget = calculateTokenPlan({
    totalBudget: "1000",
    promptTokens: "10",
    desiredResponseTokens: "0",
    reservePercent: "100",
  });
  assertEqual(zeroWorkBudget.status, "Validation error", "zero work budget status");

  const tightThreshold = calculateTokenPlan({
    totalBudget: "10000",
    promptTokens: String(3000),
    desiredResponseTokens: String(4000),
    reservePercent: "0",
  });
  assertEqual(tightThreshold.status, "Tight", "tight status");
  if (tightThreshold.usagePercent < TIGHT_THRESHOLD) {
    throw new Error("tight usage percent below threshold");
  }

  console.log("PASS: token budget planner smoke tests");
}

runSmokeTests();
