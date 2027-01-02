/**
 * Reads calendars sent by scripts/sync_calendars.py, keyed by team ID.
 * Returns null for an empty body, in which case the function downloads the calendars itself.
 */
export function parseUploadedCalendars(body: string): Record<string, unknown> | null {
  if (!body.trim()) return null;

  const payload = JSON.parse(body);
  if (payload?.calendars === undefined) return null;

  const { calendars } = payload;
  if (!calendars || typeof calendars !== 'object' || Array.isArray(calendars)) {
    throw new Error('"calendars" muss ein Objekt sein.');
  }
  return calendars;
}

export function requireUploadedCalendar(calendars: Record<string, unknown>, teamId: string): string {
  const content = calendars[teamId];
  if (
    typeof content !== 'string' ||
    !content.includes('BEGIN:VCALENDAR') ||
    !content.includes('END:VCALENDAR')
  ) {
    throw new Error('Kein gültiger Kalender übermittelt.');
  }
  return content;
}
