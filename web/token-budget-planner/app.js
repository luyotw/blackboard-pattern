const DEFAULT_PLAN_INPUTS = {
  totalBudget: 100000,
  promptTokens: 25000,
  desiredResponseTokens: 8000,
  reservePercent: 10,
};

const TIGHT_THRESHOLD = 70;

function formatNumber(value) {
  return Math.round(value).toLocaleString();
}

function formatPercent(value) {
  return `${value.toFixed(2)}%`;
}

function parseNumericInput(rawValue) {
  const trimmed = String(rawValue).trim();
  if (trimmed.length === 0) {
    return { value: 0, valid: false, message: "Required field is empty; treated as 0." };
  }

  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { value: 0, valid: false, message: "Use a numeric value (for example 1200)." };
  }

  return { value: num, valid: true, message: "" };
}

function calculateTokenPlan(inputs) {
  const totalBudget = parseNumericInput(inputs.totalBudget);
  const promptTokens = parseNumericInput(inputs.promptTokens);
  const desiredResponseTokens = parseNumericInput(inputs.desiredResponseTokens);
  const reservePercent = parseNumericInput(inputs.reservePercent);

  const fieldErrors = {
    totalBudget: totalBudget.message,
    promptTokens: promptTokens.message,
    desiredResponseTokens: desiredResponseTokens.message,
    reservePercent: reservePercent.message,
  };

  const total = totalBudget.value;
  const prompt = promptTokens.value;
  const response = desiredResponseTokens.value;
  const reservePercentValue = reservePercent.value;

  const reserve = total * (reservePercentValue / 100);
  const workBudget = total - reserve;
  const used = prompt + response;
  const remaining = total - reserve - used;
  const usagePercent = workBudget > 0 ? (used / workBudget) * 100 : 0;

  const allValidNumbers = totalBudget.valid && promptTokens.valid && desiredResponseTokens.valid && reservePercent.valid;

  let status = "Validation error";
  let statusMessage = "Please correct the inputs.";
  let statusClass = "status-error";

  if (allValidNumbers) {
    if (workBudget <= 0) {
      if (reservePercentValue > 100) {
        statusMessage = "Reserve percentage cannot be above 100.";
      } else if (reservePercentValue < 0) {
        statusMessage = "Reserve percentage cannot be below 0.";
      } else if (total < 0) {
        statusMessage = "Total budget cannot be below 0.";
      } else {
        statusMessage = "Work budget is zero; no room for prompt/response tokens.";
      }
    } else if (remaining < 0) {
      status = "Over budget";
      statusClass = "status-over";
      statusMessage = "Remaining tokens after reserve are negative. Request exceeds budget.";
    } else if (usagePercent >= TIGHT_THRESHOLD) {
      status = "Tight";
      statusClass = "status-tight";
      statusMessage = `Usage has reached ${formatPercent(usagePercent)} of available work budget.`;
    } else {
      status = "Ready";
      statusClass = "status-ready";
      statusMessage = "Budget inputs are valid and within configured limits.";
    }
  }

  return {
    total,
    prompt,
    response,
    reservePercent: reservePercentValue,
    reserve,
    workBudget,
    used,
    remaining,
    usagePercent,
    status,
    statusMessage,
    statusClass,
    fieldErrors,
    allValidNumbers,
  };
}

function render(plan) {
  const statusEl = document.getElementById("status");
  const statusMessage = document.getElementById("status-message");
  const reserveTokens = document.getElementById("reserve-tokens");
  const usedTokens = document.getElementById("used-tokens");
  const remainingTokens = document.getElementById("remaining-tokens");
  const usagePercent = document.getElementById("usage-percent");
  const formulaList = document.getElementById("formula-list");

  statusEl.textContent = plan.status;
  statusEl.className = `status ${plan.statusClass}`;
  statusMessage.textContent = plan.statusMessage;

  reserveTokens.textContent = formatNumber(plan.reserve);
  usedTokens.textContent = formatNumber(plan.used);
  remainingTokens.textContent = formatNumber(plan.remaining);
  usagePercent.textContent = formatPercent(plan.usagePercent);

  document.getElementById("total-budget-error").textContent = plan.fieldErrors.totalBudget || "";
  document.getElementById("prompt-tokens-error").textContent = plan.fieldErrors.promptTokens || "";
  document.getElementById("response-tokens-error").textContent = plan.fieldErrors.desiredResponseTokens || "";
  document.getElementById("reserve-percent-error").textContent = plan.fieldErrors.reservePercent || "";

  const formulas = [
    `Reserve = ${formatNumber(plan.total)} × (${plan.reservePercent} / 100) = ${formatNumber(plan.reserve)}`,
    `Used = ${formatNumber(plan.prompt)} + ${formatNumber(plan.response)} = ${formatNumber(plan.used)}`,
    `Remaining = ${formatNumber(plan.total)} - ${formatNumber(plan.reserve)} - ${formatNumber(plan.used)} = ${formatNumber(plan.remaining)}`,
    plan.workBudget > 0
      ? `Usage % = (${formatNumber(plan.used)} / ${formatNumber(plan.workBudget)}) × 100 = ${formatPercent(plan.usagePercent)}`
      : `Usage % = (${formatNumber(plan.used)} / 0) × 100 = 0%`,
  ];

  formulaList.innerHTML = formulas
    .map((item) => `<li>${item}</li>`)
    .join("");
}

function readInputs() {
  return {
    totalBudget: document.getElementById("total-budget").value,
    promptTokens: document.getElementById("prompt-tokens").value,
    desiredResponseTokens: document.getElementById("response-tokens").value,
    reservePercent: document.getElementById("reserve-percent").value,
  };
}

function recalc() {
  const plan = calculateTokenPlan(readInputs());
  render(plan);
}

function applyDefaults() {
  document.getElementById("total-budget").value = String(DEFAULT_PLAN_INPUTS.totalBudget);
  document.getElementById("prompt-tokens").value = String(DEFAULT_PLAN_INPUTS.promptTokens);
  document.getElementById("response-tokens").value = String(DEFAULT_PLAN_INPUTS.desiredResponseTokens);
  document.getElementById("reserve-percent").value = String(DEFAULT_PLAN_INPUTS.reservePercent);
  recalc();
}

function bind() {
  const form = document.getElementById("planner-form");
  form.addEventListener("input", () => recalc());
  document.getElementById("reset-btn").addEventListener("click", applyDefaults);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    bind();
    recalc();
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calculateTokenPlan,
    DEFAULT_PLAN_INPUTS,
    TIGHT_THRESHOLD,
  };
}
