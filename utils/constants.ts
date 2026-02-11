/** Supported language definitions for TTS/STT/Translate */
export interface Language {
  code: string;
  label: string;
  nativeLabel: string;
  speaker: string;
}

export const LANGUAGES: Record<string, Language> = {
  'hi-IN': { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी', speaker: 'priya' },
  'mr-IN': { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी', speaker: 'priya' },
  'ta-IN': { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ்', speaker: 'kavitha' },
  'bn-IN': { code: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা', speaker: 'priya' },
  'te-IN': { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు', speaker: 'priya' },
  'kn-IN': { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speaker: 'priya' },
  'gu-IN': { code: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speaker: 'priya' },
  'ml-IN': { code: 'ml-IN', label: 'Malayalam', nativeLabel: 'മലയാളം', speaker: 'priya' },
  'pa-IN': { code: 'pa-IN', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speaker: 'priya' },
  'od-IN': { code: 'od-IN', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', speaker: 'priya' },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: LanguageCode = 'hi-IN';

/** E-commerce site URL patterns the content script matches */
export const ECOMMERCE_MATCH_PATTERNS = [
  '*://*.amazon.in/*',
  '*://*.amazon.com/*',
  '*://*.flipkart.com/*',
  '*://*.myntra.com/*',
  '*://*.meesho.com/*',
  '*://*.snapdeal.com/*',
  '*://*.ajio.com/*',
];

/** Default prompt used when no voice query is provided */
export const DEFAULT_EXTRACT_PROMPT =
  'Extract the following from this product page in a concise, shopper-friendly manner: ' +
  'product name, price, description (2-3 sentences), key features (top 5 bullet points), ' +
  'return/exchange policy, and any important terms & conditions. ' +
  'Format it as a single readable paragraph suitable for reading aloud to someone considering buying this product.';

/** Firecrawl API base URL */
export const FIRECRAWL_API_BASE = 'https://api.firecrawl.dev/v2';

/** Sarvam AI API base URL */
export const SARVAM_API_BASE = 'https://api.sarvam.ai';

/** Max characters per Sarvam Translate request */
export const TRANSLATE_CHAR_LIMIT = 1000;

/** Max characters per Sarvam TTS request */
export const TTS_CHAR_LIMIT = 500;

/** Polling interval for Firecrawl extract (ms) */
export const FIRECRAWL_POLL_INTERVAL = 2000;

/** Max polling attempts for Firecrawl extract */
export const FIRECRAWL_MAX_POLLS = 60;
