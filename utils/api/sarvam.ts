import { SARVAM_API_BASE, TRANSLATE_CHAR_LIMIT, TTS_CHAR_LIMIT } from '../constants';

// ─── Translate ──────────────────────────────────────────────────────────────

interface TranslateResponse {
  translated_text: string;
}

/**
 * Translate text from English to the target language using Sarvam Translate API.
 * Automatically chunks long texts to respect character limits.
 */
export async function translateText(
  apiKey: string,
  text: string,
  targetLanguage: string,
): Promise<string> {
  const chunks = splitTextIntoChunks(text, TRANSLATE_CHAR_LIMIT);
  const translatedChunks = await Promise.all(
    chunks.map((chunk) => translateChunk(apiKey, chunk, targetLanguage)),
  );
  return translatedChunks.join(' ');
}

async function translateChunk(
  apiKey: string,
  text: string,
  targetLanguage: string,
): Promise<string> {
  const response = await fetch(`${SARVAM_API_BASE}/translate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      input: text,
      source_language_code: 'en-IN',
      target_language_code: targetLanguage,
      mode: 'formal',
      enable_preprocessing: true,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sarvam Translate failed (${response.status}): ${body}`);
  }

  const data: TranslateResponse = await response.json();
  return data.translated_text;
}

// ─── Text-to-Speech ─────────────────────────────────────────────────────────

/**
 * Convert text to speech using Sarvam TTS streaming endpoint.
 * Returns the audio as a base64-encoded string (audio/mpeg).
 * Automatically chunks long texts.
 */
export async function textToSpeech(
  apiKey: string,
  text: string,
  targetLanguage: string,
  speaker: string,
): Promise<string> {
  const chunks = splitTextIntoChunks(text, TTS_CHAR_LIMIT);
  const audioBuffers = await Promise.all(
    chunks.map((chunk) => ttsChunk(apiKey, chunk, targetLanguage, speaker)),
  );

  // Concatenate all audio buffers
  const totalLength = audioBuffers.reduce((sum, buf) => sum + buf.byteLength, 0);
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const buf of audioBuffers) {
    combined.set(new Uint8Array(buf), offset);
    offset += buf.byteLength;
  }

  return arrayBufferToBase64(combined.buffer);
}

async function ttsChunk(
  apiKey: string,
  text: string,
  targetLanguage: string,
  speaker: string,
): Promise<ArrayBuffer> {
  const response = await fetch(`${SARVAM_API_BASE}/text-to-speech`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      inputs: [text],
      target_language_code: targetLanguage,
      speaker,
      model: 'bulbul:v3',
      enable_preprocessing: true,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sarvam TTS failed (${response.status}): ${body}`);
  }

  const data = await response.json();

  if (!data.audios || data.audios.length === 0) {
    throw new Error('Sarvam TTS returned no audio');
  }

  // The API returns base64-encoded audio; decode it to an ArrayBuffer
  const binaryString = atob(data.audios[0]);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// ─── Speech-to-Text ─────────────────────────────────────────────────────────

interface STTResponse {
  transcript: string;
  language_code?: string;
}

/**
 * Transcribe audio using Sarvam Speech-to-Text REST API.
 * Accepts a base64-encoded audio string (from a recorded blob).
 */
export async function speechToText(
  apiKey: string,
  audioBase64: string,
  languageCode: string = 'unknown',
): Promise<string> {
  // Convert base64 to Blob for multipart upload
  const binaryString = atob(audioBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const audioBlob = new Blob([bytes], { type: 'audio/webm' });

  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');
  formData.append('model', 'saaras:v3');
  formData.append('language_code', languageCode);

  const response = await fetch(`${SARVAM_API_BASE}/speech-to-text`, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
    },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sarvam STT failed (${response.status}): ${body}`);
  }

  const data: STTResponse = await response.json();
  return data.transcript;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Split text into chunks at sentence boundaries, respecting a character limit */
function splitTextIntoChunks(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];

  const sentences = text.match(/[^.!?।]+[.!?।]+/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (current.length + sentence.length > maxChars && current.length > 0) {
      chunks.push(current.trim());
      current = '';
    }
    current += sentence;
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }

  return chunks;
}

/** Convert an ArrayBuffer to a base64 string */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
