import { describe, expect, it, vi } from 'vitest';
import { downloadWebcal, WebcalRateLimitError } from '../supabase/functions/sync-calendars/webcalDownload';
import { parseUploadedCalendars, requireUploadedCalendar } from '../supabase/functions/sync-calendars/uploadedCalendars';

const calendar = 'BEGIN:VCALENDAR\r\nEND:VCALENDAR';

describe('sync-calendars uploaded calendars', () => {
  it('falls back to downloading when no calendars are sent', () => {
    expect(parseUploadedCalendars('')).toBeNull();
    expect(parseUploadedCalendars('{}')).toBeNull();
  });

  it('rejects malformed request bodies', () => {
    expect(() => parseUploadedCalendars('not json')).toThrow();
    expect(() => parseUploadedCalendars('{"calendars":[]}')).toThrow();
  });

  it('accepts only complete calendars for a team', () => {
    const calendars = parseUploadedCalendars(JSON.stringify({
      calendars: { complete: calendar, truncated: 'BEGIN:VCALENDAR' },
    }))!;

    expect(requireUploadedCalendar(calendars, 'complete')).toBe(calendar);
    expect(() => requireUploadedCalendar(calendars, 'truncated')).toThrow();
    expect(() => requireUploadedCalendar(calendars, 'missing')).toThrow();
  });
});

describe('sync-calendars Webcal download', () => {
  it('fails fast on HTTP 429 using Retry-After', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('', {
      status: 429,
      headers: { 'Retry-After': '3' },
    }));
    const sleepFn = vi.fn().mockResolvedValue(undefined);

    await expect(downloadWebcal('https://example.test/calendar', {
      fetchFn,
      sleepFn,
    })).rejects.toMatchObject({ retryAfterSeconds: 3 });

    expect(fetchFn).toHaveBeenCalledOnce();
    expect(sleepFn).not.toHaveBeenCalled();
  });

  it('fails fast on HTTP 429 and exposes the server reset delay', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('', {
      status: 429,
      headers: { RateLimit: '"360-in-30min"; r=0; t=800' },
    }));
    const sleepFn = vi.fn().mockResolvedValue(undefined);

    await expect(downloadWebcal('https://example.test/calendar', {
      fetchFn,
      sleepFn,
    })).rejects.toMatchObject({
      name: 'WebcalRateLimitError',
      retryAfterSeconds: 800,
    } satisfies Partial<WebcalRateLimitError>);

    expect(fetchFn).toHaveBeenCalledOnce();
    expect(sleepFn).not.toHaveBeenCalled();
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
