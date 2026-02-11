import { extractProductInfo } from '@/utils/api/firecrawl';
import { speechToText, textToSpeech, translateText } from '@/utils/api/sarvam';
import { DEFAULT_EXTRACT_PROMPT, LANGUAGES } from '@/utils/constants';
import { FIRECRAWL_API_KEY, SARVAM_API_KEY, hasRequiredKeys } from '@/utils/env';
import type {
  AudioReadyMessage,
  BackgroundMessage,
  ContentMessage,
  ErrorMessage,
  StatusUpdateMessage,
} from '@/utils/messages';
import { preferredLanguage } from '@/utils/storage';

export default defineBackground(() => {
  console.log('[ProductTTS] Background service worker started');

  browser.runtime.onMessage.addListener(
    (message: ContentMessage, sender: browser.Runtime.MessageSender) => {
      const tabId = sender.tab?.id;

      switch (message.type) {
        case 'SCRAPE_AND_SPEAK':
          if (tabId) handleScrapeAndSpeak(tabId, message.url);
          return;

        case 'ASK_AND_SPEAK':
          if (tabId) handleAskAndSpeak(tabId, message.url, message.audioBase64);
          return;
      }
    },
  );
});

// ─── Handlers ───────────────────────────────────────────────────────────────

/**
 * Handle "Listen to Description" flow:
 * 1. Scrape product page with default prompt
 * 2. Translate to target language
 * 3. Convert to speech
 * 4. Send audio back
 */
async function handleScrapeAndSpeak(tabId: number, url: string): Promise<void> {
  try {
    validateKeys();
    const language = await preferredLanguage.getValue();

    // Step 1: Scrape product info
    sendStatus(tabId, 'scraping', 'Reading the product page...');
    const productInfo = await extractProductInfo(FIRECRAWL_API_KEY, url, DEFAULT_EXTRACT_PROMPT);

    // Step 2: Translate and speak
    await translateAndSpeak(tabId, language, productInfo);
  } catch (error) {
    sendError(tabId, error);
  }
}

/**
 * Handle "Ask a Question" flow:
 * 1. Transcribe voice query
 * 2. Scrape product page with the transcribed query
 * 3. Translate to target language
 * 4. Convert to speech
 * 5. Send audio back
 */
async function handleAskAndSpeak(
  tabId: number,
  url: string,
  audioBase64: string,
): Promise<void> {
  try {
    validateKeys();
    const language = await preferredLanguage.getValue();

    // Step 1: Transcribe voice query
    sendStatus(tabId, 'transcribing', 'Understanding your question...');
    const transcript = await speechToText(SARVAM_API_KEY, audioBase64, language);

    if (!transcript || transcript.trim().length === 0) {
      throw new Error('Could not understand the voice query. Please try again.');
    }

    // Step 2: Scrape product page with the user's query
    const prompt = `Based on this user question: "${transcript}", ` +
      `extract the relevant information from the product page. ` +
      `Answer the question concisely in 2-4 sentences, suitable for reading aloud.`;

    sendStatus(tabId, 'scraping', 'Finding the answer on the page...');
    const productInfo = await extractProductInfo(FIRECRAWL_API_KEY, url, prompt);

    // Step 3: Translate and speak
    await translateAndSpeak(tabId, language, productInfo);
  } catch (error) {
    sendError(tabId, error);
  }
}

// ─── Shared Pipeline ────────────────────────────────────────────────────────

async function translateAndSpeak(
  tabId: number,
  language: string,
  text: string,
): Promise<void> {
  const lang = LANGUAGES[language];
  const speaker = lang?.speaker || 'priya';

  // Step: Translate to target language
  sendStatus(tabId, 'translating', `Translating to ${lang?.label || language}...`);
  const translatedText = await translateText(SARVAM_API_KEY, text, language);

  // Step: Generate audio
  sendStatus(tabId, 'generating_audio', 'Generating audio...');
  const audioBase64 = await textToSpeech(SARVAM_API_KEY, translatedText, language, speaker);

  // Step: Send audio to content script
  const audioMsg: AudioReadyMessage = {
    type: 'AUDIO_READY',
    audioBase64,
    originalText: text,
    translatedText,
  };
  sendToTab(tabId, audioMsg);
}

// ─── Utilities ──────────────────────────────────────────────────────────────

function validateKeys(): void {
  if (!hasRequiredKeys()) {
    throw new Error('API keys are missing. Rebuild the extension with a .env file containing VITE_FIRECRAWL_API_KEY and VITE_SARVAM_API_KEY.');
  }
}

function sendStatus(tabId: number, status: StatusUpdateMessage['status'], message: string): void {
  sendToTab(tabId, { type: 'STATUS_UPDATE', status, message });
}

function sendError(tabId: number, error: unknown): void {
  const message = error instanceof Error ? error.message : 'An unexpected error occurred';
  console.error('[ProductTTS] Error:', message);
  const errorMsg: ErrorMessage = { type: 'ERROR', message };
  sendToTab(tabId, errorMsg);
}

function sendToTab(tabId: number, message: BackgroundMessage): void {
  browser.tabs.sendMessage(tabId, message).catch((err) => {
    console.warn('[ProductTTS] Could not send message to tab:', err);
  });
}
