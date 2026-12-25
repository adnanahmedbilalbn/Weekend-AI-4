# Truth Lens

A Chrome extension that fact-checks highlighted text using Claude and live web search via SerpAPI.

Highlight any claim on a webpage, right-click **Fact-check with AI**, and a sidebar slides in with a credibility score, verdict, sources, and red flags.

## Features

- Context menu fact-check on selected text
- SerpAPI web search (top 5 results) fed into Claude for analysis
- Slide-in sidebar with score, verdict, supporting/contradicting sources
- Popup settings for API keys, headline auto-check toggle, and history (last 20 checks)
- Editorial navy + cream UI — no gimmicky gradients

## Requirements

- Google Chrome (Manifest V3)
- [Anthropic Claude API key](https://console.anthropic.com/)
- [SerpAPI key](https://serpapi.com/)

## Install (unpacked)

1. Clone or download this folder: `fact-check-extension`
2. Generate icons (first time only):
   ```bash
   node scripts/generate-icons.js
   ```
3. Open Chrome → **Extensions** → enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `fact-check-extension` folder
6. Click the Truth Lens icon in the toolbar → enter your API keys → **Save keys**

## Usage

1. Select text on any webpage
2. Right-click → **Fact-check with AI**
3. Wait for the sidebar (search + analysis usually takes a few seconds)
4. Review the credibility score, verdict, sources, and red flags

### Auto-check headlines

Enable **Auto-check headlines** in the popup. On major news sites, a **Check headline** button appears — click it to fact-check the page’s main headline.

## Project structure

```
fact-check-extension/
├── manifest.json      # MV3 config & permissions
├── background.js      # Service worker: context menu, API calls
├── content.js         # Injected sidebar UI
├── content.css        # Sidebar styles
├── popup.html         # Extension popup
├── popup.js           # Settings & history
├── popup.css          # Popup styles
├── icons/             # Extension icons (generated)
└── scripts/
    └── generate-icons.js
```

## Permissions

| Permission   | Why                                      |
|-------------|-------------------------------------------|
| `activeTab` | Access the current tab when you invoke the extension |
| `contextMenus` | “Fact-check with AI” on text selection |
| `storage`   | API keys (sync) and check history (local) |
| `scripting` | Inject sidebar on pages that need it      |

Host permissions: `api.anthropic.com`, `serpapi.com`, and all HTTP(S) pages for content scripts.

## API costs

Each check uses one SerpAPI search and one Claude API call (`claude-sonnet-4-20250514`). Monitor usage in your Anthropic and SerpAPI dashboards.

## Notes

- Fact-check results are AI-assisted, not legal or journalistic certification. Always verify important claims yourself.
- Some pages (Chrome Web Store, `chrome://` URLs) block content scripts — use a normal webpage to test.
- Keys are stored in `chrome.storage.sync` on your profile.

## License

MIT
