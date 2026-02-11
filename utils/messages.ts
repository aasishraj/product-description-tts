/**
 * Message types for communication between content script and background.
 */

// ─── Content → Background ───────────────────────────────────────────────────

export interface ScrapeAndSpeakMessage {
  type: 'SCRAPE_AND_SPEAK';
  url: string;
}

export interface AskAndSpeakMessage {
  type: 'ASK_AND_SPEAK';
  url: string;
  audioBase64: string;
}

export type ContentMessage = ScrapeAndSpeakMessage | AskAndSpeakMessage;

// ─── Background → Content ───────────────────────────────────────────────────

export interface StatusUpdateMessage {
  type: 'STATUS_UPDATE';
  status: 'scraping' | 'transcribing' | 'translating' | 'generating_audio' | 'playing' | 'idle';
  message: string;
}

export interface AudioReadyMessage {
  type: 'AUDIO_READY';
  audioBase64: string;
  originalText: string;
  translatedText: string;
}

export interface ErrorMessage {
  type: 'ERROR';
  message: string;
}

export type BackgroundMessage = StatusUpdateMessage | AudioReadyMessage | ErrorMessage;
