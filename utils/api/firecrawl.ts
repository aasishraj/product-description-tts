import {
  FIRECRAWL_API_BASE,
  FIRECRAWL_POLL_INTERVAL,
  FIRECRAWL_MAX_POLLS,
} from '../constants';

interface ExtractResponse {
  success: boolean;
  id?: string;
  status?: string;
  data?: unknown;
  error?: string;
}

/**
 * Extract product information from a URL using Firecrawl's extract API.
 * Submits an extraction job and polls until completion.
 */
export async function extractProductInfo(
  apiKey: string,
  url: string,
  prompt: string,
): Promise<string> {
  const extractId = await submitExtraction(apiKey, url, prompt);
  const result = await pollForResult(apiKey, extractId);
  return formatExtractedData(result);
}

/** Submit an extraction job to Firecrawl */
async function submitExtraction(
  apiKey: string,
  url: string,
  prompt: string,
): Promise<string> {
  const response = await fetch(`${FIRECRAWL_API_BASE}/extract`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      urls: [url],
      prompt,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firecrawl extract failed (${response.status}): ${body}`);
  }

  const data: ExtractResponse = await response.json();

  if (!data.success) {
    throw new Error(`Firecrawl extract error: ${data.error || 'Unknown error'}`);
  }

  // If data comes back immediately (completed), return it directly
  if (data.status === 'completed' && data.data) {
    return `__IMMEDIATE__${JSON.stringify(data.data)}`;
  }

  if (!data.id) {
    throw new Error('Firecrawl did not return an extraction ID');
  }

  return data.id;
}

/** Poll Firecrawl for extraction results */
async function pollForResult(apiKey: string, extractId: string): Promise<unknown> {
  // Handle immediate results
  if (extractId.startsWith('__IMMEDIATE__')) {
    return JSON.parse(extractId.replace('__IMMEDIATE__', ''));
  }

  for (let attempt = 0; attempt < FIRECRAWL_MAX_POLLS; attempt++) {
    await sleep(FIRECRAWL_POLL_INTERVAL);

    const response = await fetch(`${FIRECRAWL_API_BASE}/extract/${extractId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!response.ok) {
      throw new Error(`Firecrawl poll failed (${response.status})`);
    }

    const data: ExtractResponse = await response.json();

    if (data.status === 'completed' && data.data) {
      return data.data;
    }

    if (data.status === 'failed') {
      throw new Error(`Firecrawl extraction failed: ${data.error || 'Unknown error'}`);
    }

    // Otherwise status is 'processing' — continue polling
  }

  throw new Error('Firecrawl extraction timed out');
}

/** Convert extracted data (object/array/string) into a readable text string */
function formatExtractedData(data: unknown): string {
  if (typeof data === 'string') return data;

  if (Array.isArray(data)) {
    return data.map((item) => formatExtractedData(item)).join('\n\n');
  }

  if (typeof data === 'object' && data !== null) {
    const entries = Object.entries(data as Record<string, unknown>);
    return entries
      .map(([key, value]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

        if (Array.isArray(value)) {
          return `${label}: ${value.join(', ')}`;
        }

        return `${label}: ${String(value)}`;
      })
      .join('. ');
  }

  return String(data);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
