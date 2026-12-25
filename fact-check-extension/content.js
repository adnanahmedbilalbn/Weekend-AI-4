(async function () {
  if (globalThis.__TRUTH_LENS__) return;
  globalThis.__TRUTH_LENS__ = true;

const NEWS_HOSTS = [
  "nytimes.com",
  "washingtonpost.com",
  "theguardian.com",
  "bbc.com",
  "bbc.co.uk",
  "cnn.com",
  "foxnews.com",
  "reuters.com",
  "apnews.com",
  "npr.org",
  "politico.com",
  "bloomberg.com",
  "wsj.com",
  "economist.com",
  "aljazeera.com",
  "cbc.ca",
  "abc.net.au",
  "news.yahoo.com",
  "huffpost.com",
  "time.com",
  "newsweek.com",
  "theatlantic.com",
  "vox.com",
  "axios.com",
  "ft.com",
];

const SIDEBAR_ID = "truth-lens-sidebar";
const HEADLINE_CHIP_ID = "truth-lens-headline-chip";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "PING") {
    sendResponse({ ok: true });
    return;
  }

  if (message.type === "FACT_CHECK_LOADING") {
    openSidebar();
    renderLoading(message.claim);
  }

  if (message.type === "FACT_CHECK_RESULT") {
    openSidebar();
    renderResult(message);
    resetHeadlineChip();
  }

  if (message.type === "FACT_CHECK_ERROR") {
    openSidebar();
    renderError(message.claim, message.error);
    resetHeadlineChip();
  }
});

function resetHeadlineChip() {
  const chip = document.getElementById(HEADLINE_CHIP_ID);
  if (!chip) return;
  chip.disabled = false;
  chip.textContent = "Check headline";
}

initAutoCheckHeadlines();

function initAutoCheckHeadlines() {
  chrome.storage.sync.get(["autoCheckHeadlines"], (data) => {
    if (!data.autoCheckHeadlines || !isNewsSite()) return;
    showHeadlineChip();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !changes.autoCheckHeadlines) return;
    if (changes.autoCheckHeadlines.newValue && isNewsSite()) {
      showHeadlineChip();
    } else {
      removeHeadlineChip();
    }
  });
}

function isNewsSite() {
  const host = location.hostname.replace(/^www\./, "");
  return NEWS_HOSTS.some((h) => host === h || host.endsWith("." + h));
}

function getHeadlineText() {
  const h1 = document.querySelector("article h1, main h1, [role='main'] h1, h1");
  return h1?.textContent?.trim() || "";
}

function showHeadlineChip() {
  if (document.getElementById(HEADLINE_CHIP_ID)) return;

  const headline = getHeadlineText();
  if (!headline || headline.length < 12) return;

  const chip = document.createElement("button");
  chip.id = HEADLINE_CHIP_ID;
  chip.type = "button";
  chip.className = "tl-headline-chip";
  chip.textContent = "Check headline";
  chip.title = "Fact-check this page headline with Truth Lens";
  chip.addEventListener("click", () => {
    chip.disabled = true;
    chip.textContent = "Checking…";
    chrome.runtime.sendMessage({
      type: "RUN_FACT_CHECK",
      claim: headline,
      pageUrl: location.href,
      pageTitle: document.title,
    });
  });

  document.body.appendChild(chip);
}

function removeHeadlineChip() {
  document.getElementById(HEADLINE_CHIP_ID)?.remove();
}

function openSidebar() {
  let sidebar = document.getElementById(SIDEBAR_ID);
  if (!sidebar) {
    sidebar = document.createElement("aside");
    sidebar.id = SIDEBAR_ID;
    sidebar.className = "tl-sidebar";
    sidebar.innerHTML = `
      <header class="tl-sidebar-header">
        <div class="tl-brand">
          <span class="tl-brand-mark">TL</span>
          <span class="tl-brand-name">Truth Lens</span>
        </div>
        <button type="button" class="tl-close" aria-label="Close sidebar">&times;</button>
      </header>
      <div class="tl-sidebar-body"></div>
    `;
    document.body.appendChild(sidebar);

    sidebar.querySelector(".tl-close").addEventListener("click", closeSidebar);
    requestAnimationFrame(() => sidebar.classList.add("tl-open"));
  } else {
    sidebar.classList.add("tl-open");
  }

  document.body.classList.add("tl-sidebar-active");
  return sidebar;
}

function closeSidebar() {
  const sidebar = document.getElementById(SIDEBAR_ID);
  if (sidebar) sidebar.classList.remove("tl-open");
  document.body.classList.remove("tl-sidebar-active");
}

function getBodyEl() {
  return document.querySelector(`#${SIDEBAR_ID} .tl-sidebar-body`);
}

function renderLoading(claim) {
  const body = getBodyEl();
  if (!body) return;

  body.innerHTML = `
    <p class="tl-claim-label">Checking claim</p>
    <blockquote class="tl-claim">${escapeHtml(truncate(claim, 280))}</blockquote>
    <div class="tl-loading">
      <div class="tl-spinner"></div>
      <p>Searching the web and analyzing sources…</p>
    </div>
  `;
}

function renderError(claim, error) {
  const body = getBodyEl();
  if (!body) return;

  body.innerHTML = `
    <p class="tl-claim-label">Claim</p>
    <blockquote class="tl-claim">${escapeHtml(truncate(claim, 280))}</blockquote>
    <div class="tl-error">
      <strong>Could not complete fact-check</strong>
      <p>${escapeHtml(error)}</p>
    </div>
  `;
}

function renderResult({ claim, pageUrl, result }) {
  const body = getBodyEl();
  if (!body) return;

  const score = result.credibilityScore;
  const scoreClass = score > 70 ? "tl-score-high" : score >= 40 ? "tl-score-mid" : "tl-score-low";
  const verdictLabel = formatVerdict(result.verdict);

  body.innerHTML = `
    <p class="tl-claim-label">Claim</p>
    <blockquote class="tl-claim">${escapeHtml(truncate(claim, 280))}</blockquote>

    <div class="tl-score-row">
      <div class="tl-score-circle ${scoreClass}" aria-label="Credibility score ${score}">
        <span class="tl-score-number">${score}</span>
        <span class="tl-score-caption">/ 100</span>
      </div>
      <div class="tl-verdict-wrap">
        <span class="tl-verdict-badge tl-verdict-${result.verdict}">${escapeHtml(verdictLabel)}</span>
        <p class="tl-reasoning">${escapeHtml(result.reasoning)}</p>
      </div>
    </div>

    <div class="tl-columns">
      <section class="tl-column">
        <h3>Supporting</h3>
        ${renderSources(result.supportingSources)}
      </section>
      <section class="tl-column">
        <h3>Contradicting</h3>
        ${renderSources(result.contradictingSources)}
      </section>
    </div>

    <section class="tl-section">
      <h3>What's missing</h3>
      <p>${escapeHtml(result.whatsMissing)}</p>
    </section>

    ${
      result.redFlags?.length
        ? `<section class="tl-section tl-red-flags">
            <h3>Red flags</h3>
            <ul>${result.redFlags.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
          </section>`
        : ""
    }

    ${
      pageUrl
        ? `<p class="tl-source-page">Checked in context of <a href="${escapeAttr(pageUrl)}" target="_blank" rel="noopener">this page</a></p>`
        : ""
    }
  `;
}

function renderSources(sources) {
  if (!sources?.length) {
    return '<p class="tl-empty">None identified.</p>';
  }

  return `<ul class="tl-source-list">
    ${sources
      .map(
        (s) => `
      <li>
        <a href="${escapeAttr(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a>
        ${s.snippet ? `<p>${escapeHtml(truncate(s.snippet, 160))}</p>` : ""}
      </li>`
      )
      .join("")}
  </ul>`;
}

function formatVerdict(verdict) {
  const labels = {
    true: "True",
    "mostly-true": "Mostly true",
    unverified: "Unverified",
    misleading: "Misleading",
    false: "False",
  };
  return labels[verdict] || "Unverified";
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

})();