import { describe, expect, it, vi } from 'vitest';
import { downloadWebcal } from '../supabase/functions/sync-calendars/webcalDownload';

const calendar = 'BEGIN:VCALENDAR\r\nEND:VCALENDAR';

describe('sync-calendars Webcal download', () => {
  it('retries HTTP 429 using Retry-After and then succeeds', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response('', {
        status: 429,
        headers: { 'Retry-After': '3' },
      }))
      .mockResolvedValueOnce(new Response(calendar));
    const sleepFn = vi.fn().mockResolvedValue(undefined);

    await expect(downloadWebcal('https://example.test/calendar', {
      fetchFn,
      sleepFn,
    })).resolves.toBe(calendar);

    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(sleepFn).toHaveBeenCalledWith(3_000);
  });

  it('caps long rate-limit reset delays and reports exhausted retries', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('', {
      status: 429,
      headers: { RateLimit: '"360-in-30min"; r=0; t=800' },
    }));
    const sleepFn = vi.fn().mockResolvedValue(undefined);

    await expect(downloadWebcal('https://example.test/calendar', {
      fetchFn,
      sleepFn,
      maxAttempts: 2,
      maxRetryDelayMs: 10_000,
    })).rejects.toThrow('Webcal-Download nach 2 Versuchen fehlgeschlagen: HTTP 429');

    expect(sleepFn).toHaveBeenCalledOnce();
    expect(sleepFn).toHaveBeenCalledWith(10_000);
  });

  it('does not retry non-transient HTTP errors', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('', { status: 404 }));
    const sleepFn = vi.fn().mockResolvedValue(undefined);

    await expect(downloadWebcal('https://example.test/calendar', {
      fetchFn,
      sleepFn,
    })).rejects.toThrow('HTTP 404');

    expect(fetchFn).toHaveBeenCalledOnce();
    expect(sleepFn).not.toHaveBeenCalled();
  });
});
