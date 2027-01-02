export interface WebcalDownloadOptions {
  fetchFn?: typeof fetch;
  sleepFn?: (milliseconds: number) => Promise<void>;
  maxAttempts?: number;
  maxRetryDelayMs?: number;
}

export class WebcalRateLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super(`Webcal-Download fehlgeschlagen: HTTP 429; erneuter Versuch in ${retryAfterSeconds} Sekunden`);
    this.name = 'WebcalRateLimitError';
  }
}

const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_MAX_RETRY_DELAY_MS = 20_000;
const DEFAULT_RATE_LIMIT_RETRY_SECONDS = 15 * 60;

function retryDelayFromHeaders(response: Response): number | null {
  const retryAfter = response.headers.get('retry-after');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);

    const retryDate = Date.parse(retryAfter);
    if (Number.isFinite(retryDate)) return Math.max(0, retryDate - Date.now());
  }

  const rateLimit = response.headers.get('ratelimit');
  const resetMatch = rateLimit?.match(/(?:^|;)\s*t=(\d+)/i);
  return resetMatch ? Number(resetMatch[1]) * 1000 : null;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 408 || status >= 500;
}

export async function downloadWebcal(
  url: string,
  options: WebcalDownloadOptions = {},
): Promise<string> {
  const fetchFn = options.fetchFn ?? fetch;
  const sleepFn = options.sleepFn ?? ((milliseconds) =>
    new Promise(resolve => setTimeout(resolve, milliseconds)));
  const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const maxRetryDelayMs = options.maxRetryDelayMs ?? DEFAULT_MAX_RETRY_DELAY_MS;
  let lastError = '';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetchFn(url, {
        headers: {
          Accept: 'text/calendar, text/plain;q=0.9, */*;q=0.1',
          'User-Agent': 'TT-HSV-Planner/1.0 calendar-sync',
        },
      });

      if (response.ok) {
        const content = await response.text();
        if (!content.includes('BEGIN:VCALENDAR')) {
          throw new Error('Antwort enthält keinen gültigen iCalendar.');
        }
        return content;
      }

      lastError = `HTTP ${response.status}`;
      if (response.status === 429) {
        const serverDelay = retryDelayFromHeaders(response);
        const retryAfterSeconds = Math.ceil(
          (serverDelay ?? DEFAULT_RATE_LIMIT_RETRY_SECONDS * 1000) / 1000,
        );
        throw new WebcalRateLimitError(retryAfterSeconds);
      }
      if (!isRetryableStatus(response.status) || attempt === maxAttempts) break;

      const exponentialDelay = 2 ** (attempt - 1) * 2_000;
      await sleepFn(Math.min(exponentialDelay, maxRetryDelayMs));
    } catch (error) {
      if (error instanceof WebcalRateLimitError) throw error;
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt === maxAttempts) break;
      await sleepFn(Math.min(2 ** (attempt - 1) * 2_000, maxRetryDelayMs));
    }
  }

  throw new Error(`Webcal-Download nach ${maxAttempts} Versuchen fehlgeschlagen: ${lastError}`);
}
