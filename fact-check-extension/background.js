const CONTEXT_MENU_ID = "truth-lens-fact-check";
const HISTORY_LIMIT = 20;
const CLAUDE_MODEL = "claude-sonnet-4-20250514";

const SYSTEM_PROMPT =
  "You are a rigorous fact-checker. Be skeptical but fair. Never be politically biased.";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: "Fact-check with AI",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !tab?.id) return;

  const selectedText = info.selectionText?.trim();
  if (!selectedText) return;

  await runFactCheck(tab.id, {
    claim: selectedText,
    pageUrl: tab.url || "",
    pageTitle: tab.title || "",
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "RUN_FACT_CHECK") {
    const tabId = sender.tab?.id ?? message.tabId;
    if (!tabId) {
      sendResponse({ ok: false, error: "No active tab." });
      return true;
    }

    runFactCheck(tabId, {
      claim: message.claim,
      pageUrl: message.pageUrl || sender.tab?.url || "",
      pageTitle: message.pageTitle || sender.tab?.title || "",
    })
      .then(() => sendResponse({ ok: true }))
      .catch((error) =>
        sendResponse({ ok: false, error: error.message || String(error) })
      );

    return true;
  }

  if (message.type === "GET_SETTINGS") {
    chrome.storage.sync.get(["claudeApiKey", "serpApiKey", "autoCheckHeadlines"], (data) => {
      sendResponse({
        claudeApiKey: data.claudeApiKey || "",
        serpApiKey: data.serpApiKey || "",
        autoCheckHeadlines: Boolean(data.autoCheckHeadlines),
      });
    });
    return true;
  }
});

async function runFactCheck(tabId, { claim, pageUrl, pageTitle }) {
  await ensureContentScript(tabId);
  await sendToTab(tabId, { type: "FACT_CHECK_LOADING", claim });

  try {
    const keys = await getApiKeys();
    if (!keys.claudeApiKey) throw new Error("Add your Claude API key in the extension popup.");
    if (!keys.serpApiKey) throw new Error("Add your SerpAPI key in the extension popup.");

    const searchResults = await searchWeb(claim, keys.serpApiKey);
    const result = await analyzeWithClaude({
      claim,
      pageUrl,
      pageTitle,
      searchResults,
      apiKey: keys.claudeApiKey,
    });

    const historyEntry = {
      id: crypto.randomUUID(),
      claim,
      pageUrl,
      pageTitle,
      credibilityScore: result.credibilityScore,
      verdict: result.verdict,
      checkedAt: new Date().toISOString(),
    };

    await saveHistoryEntry(historyEntry);

    await sendToTab(tabId, {
      type: "FACT_CHECK_RESULT",
      claim,
      pageUrl,
      pageTitle,
      result,
    });
  } catch (error) {
    await sendToTab(tabId, {
      type: "FACT_CHECK_ERROR",
      claim,
      error: error.message || "Fact-check failed.",
    });
  }
}

function getApiKeys() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["claudeApiKey", "serpApiKey"], (data) => {
      resolve({
        claudeApiKey: data.claudeApiKey || "",
        serpApiKey: data.serpApiKey || "",
      });
    });
  });
}

async function searchWeb(query, apiKey) {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("q", `"${query}"`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("num", "5");
  url.searchParams.set("engine", "google");

  const response = await fetch(url.toString());
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`SerpAPI error (${response.status}): ${body.slice(0, 200)}`);
  }

  const data = await response.json();
  const organic = data.organic_results || [];

  return organic.slice(0, 5).map((item) => ({
    title: item.title || "Untitled",
    url: item.link || "",
    snippet: item.snippet || "",
  }));
}

async function analyzeWithClaude({ claim, pageUrl, pageTitle, searchResults, apiKey }) {
  const searchBlock = searchResults.length
    ? searchResults
        .map(
          (r, i) =>
            `${i + 1}. ${r.title}\n   URL: ${r.url}\n   Snippet: ${r.snippet}`
        )
        .join("\n\n")
    : "No search results returned.";

  const userPrompt = `Fact-check this claim: '${claim}'
Context — it appeared on: ${pageUrl} (${pageTitle})
Here are web search results about this topic:
${searchBlock}

Return JSON only (no markdown fences):
{
  "credibilityScore": (0-100, where 100=fully verified, 0=false),
  "verdict": "true"|"mostly-true"|"unverified"|"misleading"|"false",
  "reasoning": (2-3 sentences),
  "supportingSources": [{"title", "url", "snippet"}] (max 3),
  "contradictingSources": [{"title", "url", "snippet"}] (max 3),
  "whatsMissing": (what important context does this claim omit? 2-3 sentences),
  "redFlags": [array of specific red-flag phrases or logical fallacies found]
}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Claude API error (${response.status}): ${body.slice(0, 300)}`);
  }

  const data = await response.json();
  const textBlock = data.content?.find((block) => block.type === "text");
  if (!textBlock?.text) throw new Error("Claude returned an empty response.");

  return parseFactCheckJson(textBlock.text);
}

function parseFactCheckJson(raw) {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }

  const parsed = JSON.parse(cleaned);

  const verdicts = ["true", "mostly-true", "unverified", "misleading", "false"];
  if (!verdicts.includes(parsed.verdict)) parsed.verdict = "unverified";

  parsed.credibilityScore = Math.max(0, Math.min(100, Number(parsed.credibilityScore) || 0));
  parsed.reasoning = String(parsed.reasoning || "");
  parsed.whatsMissing = String(parsed.whatsMissing || "");
  parsed.redFlags = Array.isArray(parsed.redFlags) ? parsed.redFlags.map(String) : [];
  parsed.supportingSources = normalizeSources(parsed.supportingSources).slice(0, 3);
  parsed.contradictingSources = normalizeSources(parsed.contradictingSources).slice(0, 3);

  return parsed;
}

function normalizeSources(sources) {
  if (!Array.isArray(sources)) return [];
  return sources
    .filter((s) => s && (s.url || s.title))
    .map((s) => ({
      title: String(s.title || "Source"),
      url: String(s.url || ""),
      snippet: String(s.snippet || ""),
    }));
}

async function saveHistoryEntry(entry) {
  const { factCheckHistory = [] } = await chrome.storage.local.get("factCheckHistory");
  const updated = [entry, ...factCheckHistory].slice(0, HISTORY_LIMIT);
  await chrome.storage.local.set({ factCheckHistory: updated });
}

async function ensureContentScript(tabId) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await chrome.tabs.sendMessage(tabId, { type: "PING" });
      return;
    } catch {
      await delay(150);
    }
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"],
    });
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ["content.css"],
    });
    await chrome.tabs.sendMessage(tabId, { type: "PING" });
  } catch {
    throw new Error("Could not reach this page. Try refreshing and selecting text again.");
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendToTab(tabId, message) {
  return chrome.tabs.sendMessage(tabId, message);
}
