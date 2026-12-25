const VERDICT_LABELS = {
  true: "True",
  "mostly-true": "Mostly true",
  unverified: "Unverified",
  misleading: "Misleading",
  false: "False",
};

const claudeInput = document.getElementById("claude-key");
const serpInput = document.getElementById("serp-key");
const saveBtn = document.getElementById("save-keys");
const saveStatus = document.getElementById("save-status");
const autoCheckToggle = document.getElementById("auto-check");
const historyList = document.getElementById("history-list");

document.addEventListener("DOMContentLoaded", () => {
  loadSettings();
  loadHistory();
});

saveBtn.addEventListener("click", saveSettings);
autoCheckToggle.addEventListener("change", saveSettings);

function loadSettings() {
  chrome.storage.sync.get(["claudeApiKey", "serpApiKey", "autoCheckHeadlines"], (data) => {
    claudeInput.value = data.claudeApiKey || "";
    serpInput.value = data.serpApiKey || "";
    autoCheckToggle.checked = Boolean(data.autoCheckHeadlines);
  });
}

function saveSettings() {
  const payload = {
    claudeApiKey: claudeInput.value.trim(),
    serpApiKey: serpInput.value.trim(),
    autoCheckHeadlines: autoCheckToggle.checked,
  };

  chrome.storage.sync.set(payload, () => {
    showStatus("Saved.");
  });
}

function showStatus(message) {
  saveStatus.textContent = message;
  setTimeout(() => {
    if (saveStatus.textContent === message) saveStatus.textContent = "";
  }, 2200);
}

function loadHistory() {
  chrome.storage.local.get(["factCheckHistory"], (data) => {
    const history = data.factCheckHistory || [];
    renderHistory(history);
  });
}

function renderHistory(history) {
  if (!history.length) {
    historyList.innerHTML = '<li class="history-empty">No checks yet.</li>';
    return;
  }

  historyList.innerHTML = history
    .map((entry) => {
      const date = formatDate(entry.checkedAt);
      const verdict = VERDICT_LABELS[entry.verdict] || "Unverified";
      const scoreClass =
        entry.credibilityScore > 70
          ? "score-high"
          : entry.credibilityScore >= 40
            ? "score-mid"
            : "score-low";

      return `
        <li class="history-item">
          <div class="history-top">
            <span class="history-score ${scoreClass}">${entry.credibilityScore}</span>
            <span class="history-verdict">${escapeHtml(verdict)}</span>
            <time class="history-date">${date}</time>
          </div>
          <p class="history-claim">${escapeHtml(truncate(entry.claim, 120))}</p>
          ${
            entry.pageUrl
              ? `<a class="history-link" href="${escapeAttr(entry.pageUrl)}" target="_blank" rel="noopener">${escapeHtml(truncate(entry.pageTitle || entry.pageUrl, 48))}</a>`
              : ""
          }
        </li>`;
    })
    .join("");
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function truncate(text, max) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max) + "…" : text;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.factCheckHistory) {
    renderHistory(changes.factCheckHistory.newValue || []);
  }
});
