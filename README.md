# Product Voice

A browser extension that reads e-commerce product descriptions aloud in Indian regional languages — helping Tier-2/3 city users understand exactly what they're buying.

Built with [WXT](https://wxt.dev) + Vue 3.

## How It Works

1. User visits a product page (Amazon, Flipkart, Myntra, etc.)
2. A floating speaker button appears in the bottom-right corner
3. **Listen to Description** — scrapes the page via Firecrawl, translates via Sarvam, and plays TTS audio
4. **Ask a Question** — speak a question in your language, get a spoken answer about the product

## Setup

```bash
bun install
cp .env.example .env
```

Fill in your API keys in `.env`:

```
VITE_FIRECRAWL_API_KEY=fc-your-key-here
VITE_SARVAM_API_KEY=your-sarvam-key-here
```

Get keys from [Firecrawl](https://firecrawl.dev) (page scraping) and [Sarvam AI](https://sarvam.ai) (STT, translation, TTS).

## Development

```bash
bun run dev          # Chrome
bun run dev:firefox  # Firefox
```

Load the extension, pick a language in the popup, and visit any supported e-commerce site.

## Build

```bash
bun run build          # Chrome
bun run build:firefox  # Firefox
```

Output goes to `.output/chrome-mv3/` (or `firefox-mv2/`).

## Project Structure

```
utils/
  constants.ts          # Languages, match patterns, API config
  env.ts                # Build-time API keys (from .env)
  storage.ts            # Typed extension storage (language pref)
  messages.ts           # Content ↔ Background message types
  audio.ts              # AudioRecorder + playback helpers
  api/
    firecrawl.ts        # Firecrawl extract API client
    sarvam.ts           # Sarvam STT, Translate, TTS clients

entrypoints/
  background.ts         # Orchestrates scrape → translate → TTS pipeline
  content/
    index.ts            # Shadow DOM content script entry
    App.vue             # Floating widget UI
    style.css           # Widget styles
  popup/
    App.vue             # Settings page (language selector)
    style.css           # Popup styles
```

## Supported Languages

Hindi, Marathi, Tamil, Bengali, Telugu, Kannada, Gujarati, Malayalam, Punjabi, Odia.
