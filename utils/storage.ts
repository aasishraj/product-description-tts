import { storage } from 'wxt/utils/storage';
import { DEFAULT_LANGUAGE, type LanguageCode } from './constants';

/** Stored preferred language code */
export const preferredLanguage = storage.defineItem<LanguageCode>('local:preferredLanguage', {
  fallback: DEFAULT_LANGUAGE,
});
