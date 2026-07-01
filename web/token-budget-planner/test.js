const { calculateTokenPlan, WARNING_THRESHOLD, CRITICAL_THRESHOLD } = require("./app.js");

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
  assertEqual(normal.status, "Safe", "normal plan status");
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
  assertEqual(over.status, "Critical", "over budget status");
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

  const warningThreshold = calculateTokenPlan({
    totalBudget: "10000",
    promptTokens: String(3000),
    desiredResponseTokens: String(4000),
    reservePercent: "0",
  });
  assertEqual(warningThreshold.status, "Warning", "warning status");
  if (warningThreshold.usagePercent < WARNING_THRESHOLD || warningThreshold.usagePercent > CRITICAL_THRESHOLD) {
    throw new Error("warning status should map to 70-90% usage");
  }

  const criticalThreshold = calculateTokenPlan({
    totalBudget: "10000",
    promptTokens: String(9000),
    desiredResponseTokens: "1000",
    reservePercent: "0",
  });
  assertEqual(criticalThreshold.status, "Critical", "critical status");
  if (criticalThreshold.usagePercent <= CRITICAL_THRESHOLD) {
    throw new Error("critical status should map to >90% usage");
  }

  const negativeInput = calculateTokenPlan({
    totalBudget: "-1",
    promptTokens: "100",
    desiredResponseTokens: "100",
    reservePercent: "10",
  });
  assertEqual(negativeInput.status, "Validation error", "negative status");
  if (negativeInput.fieldErrors.totalBudget.length === 0) {
    throw new Error("expected validation message for negative budget");
  }

  console.log("PASS: token budget planner smoke tests");
}

runSmokeTests();
