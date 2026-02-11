/** Build-time environment variables for API keys (via Vite's import.meta.env) */

export const FIRECRAWL_API_KEY = import.meta.env.VITE_FIRECRAWL_API_KEY ?? '';
export const SARVAM_API_KEY = import.meta.env.VITE_SARVAM_API_KEY ?? '';

export function hasRequiredKeys(): boolean {
  return FIRECRAWL_API_KEY.length > 0 && SARVAM_API_KEY.length > 0;
}
