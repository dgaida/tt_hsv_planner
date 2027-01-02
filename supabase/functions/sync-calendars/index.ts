import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.8';
import { downloadWebcal, WebcalRateLimitError } from './webcalDownload.ts';
import { parseUploadedCalendars, requireUploadedCalendar } from './uploadedCalendars.ts';

// CORS Headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-secret',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

// Pure ICS Parsing functions for absolute self-containment in Deno
export interface IcsEvent {
  uid: string;
  dtstart: Date;
  dtend: Date;
  summary: string;
  description: string;
  location: string;
}

function unfoldLines(icsString: string): string {
  return icsString.replace(/\r?\n[ \t]/g, '');
}

// TODO - add documentation
function parseLocalDateToUtc(
  year: number,
  monthIndex: number,
  day: number,
  hour: number,
  minute: number,
  second: number
): Date {
  const utcDate = new Date(Date.UTC(year, monthIndex, day, hour, minute, second));

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(utcDate);
  const partVal = (type: string) => {
    const found = parts.find(p => p.type === type);
    return found ? parseInt(found.value, 10) : 0;
  };

  const formattedYear = partVal('year');
  const formattedMonth = partVal('month') - 1;
  const formattedDay = partVal('day');
  const formattedHour = partVal('hour');
  const formattedMinute = partVal('minute');
  const formattedSecond = partVal('second');

  const diffMs =
    Date.UTC(formattedYear, formattedMonth, formattedDay, formattedHour, formattedMinute, formattedSecond) -
    Date.UTC(year, monthIndex, day, hour, minute, second);

  return new Date(utcDate.getTime() - diffMs);
}

function parseIcsDate(value: string): Date {
  const cleanValue = value.replace(/[-:]/g, '');

  if (/^\d{8}$/.test(cleanValue)) {
    const year = parseInt(cleanValue.substring(0, 4), 10);
    const month = parseInt(cleanValue.substring(4, 6), 10) - 1;
    const day = parseInt(cleanValue.substring(6, 8), 10);
    return parseLocalDateToUtc(year, month, day, 0, 0, 0);
  }

  const dtMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/.exec(cleanValue);
  if (!dtMatch) {
    return new Date();
  }

  const year = parseInt(dtMatch[1], 10);
  const month = parseInt(dtMatch[2], 10) - 1;
  const day = parseInt(dtMatch[3], 10);
  const hour = parseInt(dtMatch[4], 10);
  const minute = parseInt(dtMatch[5], 10);
  const second = parseInt(dtMatch[6], 10);
  const isUtc = dtMatch[7] === 'Z';

  if (isUtc) {
    return new Date(Date.UTC(year, month, day, hour, minute, second));
  }

  return parseLocalDateToUtc(year, month, day, hour, minute, second);
}

function parseIcs(icsContent: string): IcsEvent[] {
  const unfolded = unfoldLines(icsContent);
  const events: IcsEvent[] = [];

  const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = veventRegex.exec(unfolded)) !== null) {
    const block = match[1];
    const lines = block.split(/\r?\n/);
    const rawLines: { key: string; val: string }[] = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;

      const rawKeyPart = line.substring(0, colonIdx);
      const val = line.substring(colonIdx + 1).trim();

      let key = rawKeyPart;
      const semiIdx = rawKeyPart.indexOf(';');
      if (semiIdx !== -1) {
        key = rawKeyPart.substring(0, semiIdx);
      }

      rawLines.push({ key: key.toUpperCase(), val });
    }

    const uid = rawLines.find(r => r.key === 'UID')?.val || '';
    const summary = rawLines.find(r => r.key === 'SUMMARY')?.val || '';
    const description = rawLines.find(r => r.key === 'DESCRIPTION')?.val || '';
    const location = rawLines.find(r => r.key === 'LOCATION')?.val || '';

    const dtstartRaw = rawLines.find(r => r.key === 'DTSTART');
    const dtendRaw = rawLines.find(r => r.key === 'DTEND');

    if (!uid || !dtstartRaw) {
      continue;
    }

    const dtstart = parseIcsDate(dtstartRaw.val);
    const dtend = dtendRaw ? parseIcsDate(dtendRaw.val) : new Date(dtstart.getTime() + 2 * 60 * 60 * 1000);

    events.push({
      uid,
      dtstart,
      dtend,
      summary,
      description,
      location: location.replace(/\\,/g, ','),
    });
  }

  return events;
}

function determineHomeAway(summary: string, teamName: string, teamShortName: string) {
  const normalizedSummary = (summary || '').replace(/\s+vs\.?\s+/gi, ' vs ');
  const vsParts = normalizedSummary.split(' vs ');

  if (vsParts.length === 2) {
    const homeCandidate = vsParts[0].trim();
    const awayCandidate = vsParts[1].trim();

    const tName = (teamName || '').toLowerCase();
    const tShortName = (teamShortName || '').toLowerCase();
    const homeLower = homeCandidate.toLowerCase();
    const awayLower = awayCandidate.toLowerCase();

    const isHomeMatched =
      homeLower.includes('heiligenhaus') ||
      homeLower.includes('heiligenhauser') ||
      (tName && homeLower.includes(tName)) ||
      (tShortName && homeLower.includes(tShortName)) ||
      (tName && tName.includes(homeLower)) ||
      (tShortName && tShortName.includes(homeLower));

    const isAwayMatched =
      awayLower.includes('heiligenhaus') ||
      awayLower.includes('heiligenhauser') ||
      (tName && awayLower.includes(tName)) ||
      (tShortName && awayLower.includes(tShortName)) ||
      (tName && tName.includes(awayLower)) ||
      (tShortName && tShortName.includes(awayLower));

    if (isHomeMatched && !isAwayMatched) {
      return { isHome: true, opponent: awayCandidate };
    } else if (isAwayMatched && !isHomeMatched) {
      return { isHome: false, opponent: homeCandidate };
    } else {
      return { isHome: true, opponent: awayCandidate };
    }
  }

  return { isHome: true, opponent: summary };
}

function extractMatchday(description: string, summary: string): number | null {
  const match = /Spieltag:?\s*(\d+)/i.exec(description) || /Spieltag:?\s*(\d+)/i.exec(summary);
  return match ? parseInt(match[1], 10) : null;
}

// Main Edge Function Handler
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const syncSecret = Deno.env.get('SYNC_SECRET') || '';

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // Authenticate Request
  const requestSecret = req.headers.get('x-sync-secret') || new URL(req.url).searchParams.get('secret');
  let isAuthorized = false;

  if (syncSecret && requestSecret === syncSecret) {
    isAuthorized = true;
  } else {
    const authHeader = req.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const userSupabase = createClient(supabaseUrl, token);
      const { data: { user }, error: userErr } = await userSupabase.auth.getUser();

      if (user && !userErr) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profile && profile.role === 'club_admin') {
          isAuthorized = true;
        }
      }
    }
  }

  if (!isAuthorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let uploadedCalendars: Record<string, unknown> | null;
  try {
    uploadedCalendars = parseUploadedCalendars(await req.text());
  } catch (bodyErr: any) {
    return new Response(JSON.stringify({ error: 'Ungültiger Request-Body: ' + bodyErr.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Record Sync Run Started
  const { data: syncRun, error: runError } = await supabase
    .from('sync_runs')
    .insert({
      status: 'pending',
      summary_text: 'Synchronisation gestartet...',
    })
    .select()
    .single();

  if (runError || !syncRun) {
    return new Response(JSON.stringify({ error: 'Could not log sync run: ' + runError?.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const syncDetails: any[] = [];
  let totalAdded = 0;
  let totalRescheduled = 0;
  let totalDeactivated = 0;
  let finalStatus = 'success';

  try {
    const { data: teams, error: teamsError } = await supabase
      .from('teams')
      .select('*')
      .eq('active', true);

    if (teamsError || !teams) {
      throw new Error('Failed to fetch teams: ' + teamsError?.message);
    }

    for (const team of teams) {
      const teamDetail = {
        teamId: team.id,
        teamName: team.name,
        status: 'success',
        added: 0,
        rescheduled: 0,
        updated: 0,
        deactivated: 0,
        error: '',
      };

      try {
        let icsText: string;
        if (uploadedCalendars) {
          icsText = requireUploadedCalendar(uploadedCalendars, team.id);
        } else {
          if (!team.webcal_url) {
            throw new Error('Webcal URL fehlt.');
          }
          const httpUrl = team.webcal_url.replace(/^webcal:\/\//i, 'https://');
          icsText = await downloadWebcal(httpUrl);
        }
        const events = parseIcs(icsText);

        const { data: existingMatches, error: matchesErr } = await supabase
          .from('matches')
          .select('*')
          .eq('team_id', team.id);

        if (matchesErr) {
          throw new Error(`Datenbankfehler beim Laden der Spiele: ${matchesErr.message}`);
        }

        const existingMap = new Map<string, any>();
        if (existingMatches) {
          for (const m of existingMatches) {
            existingMap.set(m.external_uid, m);
          }
        }

        const processedUids = new Set<string>();
        let potentialChanges = 0;
        const potentialChangeDiffs: string[] = [];

        for (const event of events) {
          let existing = existingMap.get(event.uid);

          // Fallback match detection: if external_uid doesn't match, search active matches by summary
          if (!existing && existingMatches) {
            const normSummary = (event.summary || '').trim().toLowerCase();
            const fallbackMatch = existingMatches.find(
              (m) => m.active && (m.summary || '').trim().toLowerCase() === normSummary && !processedUids.has(m.external_uid)
            );
            if (fallbackMatch) {
              existingMap.delete(fallbackMatch.external_uid);
              fallbackMatch.external_uid = event.uid;
              existingMap.set(event.uid, fallbackMatch);
              existing = fallbackMatch;
            }
          }

          processedUids.add(event.uid);
          const homeAwayInfo = determineHomeAway(event.summary, team.name, team.short_name);
          const matchday = extractMatchday(event.description, event.summary);

          if (!existing) {
            potentialChangeDiffs.push(
              `[NEU] ${event.summary} (${event.dtstart.toISOString()})`
            );
          } else {
            const oldStart = new Date(existing.dtstart).getTime();
            const newStart = event.dtstart.getTime();
            const oldEnd = new Date(existing.dtend).getTime();
            const newEnd = event.dtend.getTime();

            const dateTimeChanged = oldStart !== newStart || oldEnd !== newEnd;
            const diffReasons: string[] = [];

            if (dateTimeChanged) {
              diffReasons.push(`Termin/Uhrzeit: Alt=${existing.dtstart} -> Neu=${event.dtstart.toISOString()}`);
            }
            if (existing.summary !== event.summary) {
              diffReasons.push(`Titel: Alt="${existing.summary}" -> Neu="${event.summary}"`);
            }
            if (existing.description !== event.description) {
              diffReasons.push(`Beschreibung: Alt="${existing.description || ''}" -> Neu="${event.description || ''}"`);
            }
            if (existing.location !== event.location) {
              diffReasons.push(`Ort: Alt="${existing.location || ''}" -> Neu="${event.location || ''}"`);
            }
            if (existing.matchday !== matchday) {
              diffReasons.push(`Spieltag: Alt=${existing.matchday} -> Neu=${matchday}`);
            }
            if (existing.is_home !== homeAwayInfo.isHome) {
              diffReasons.push(`Heimspiel: Alt=${existing.is_home} -> Neu=${homeAwayInfo.isHome}`);
            }
            if (!existing.active) {
              diffReasons.push(`Status: Inaktiv -> Reaktivieren`);
            }

            if (diffReasons.length > 0) {
              potentialChanges++;
              potentialChangeDiffs.push(
                `[GEÄNDERT] ${existing.summary} (${existing.dtstart}): ${diffReasons.join(' | ')}`
              );
            }
          }
        }

        for (const [uid, existing] of existingMap.entries()) {
          if (!processedUids.has(uid) && existing.active) {
            potentialChanges++;
            potentialChangeDiffs.push(
              `[ENTFERNT/ABSAGE] ${existing.summary} (${existing.dtstart})`
            );
          }
        }

        const activeExistingMatches = Array.from(existingMap.values()).filter((m) => m.active);

        // Safety check 1: Do not deactivate matches if 0 events were parsed when active matches existed
        if (events.length === 0 && activeExistingMatches.length > 0) {
          teamDetail.status = 'warning';
          teamDetail.error = `Sicherheitssperre: 0 Termine im ICS gefunden, obwohl ${activeExistingMatches.length} aktive Spiele existieren. Inaktivierung blockiert.`;
          finalStatus = 'warning';
          syncDetails.push(teamDetail);
          continue;
        }

        // Safety check 2: If more than 2 matches would be changed or cancelled, abort all modifications
        if (potentialChanges > 2) {
          teamDetail.status = 'warning';
          teamDetail.error = `Sicherheitssperre: Mehr als 2 Spiele (${potentialChanges}) wurden angeblich geändert oder abgesagt. Aktualisierung aus Sicherheitsgründen abgebrochen. Geplante Änderungen: ${potentialChangeDiffs.join(' ; ')}`;
          (teamDetail as any).potentialChanges = potentialChangeDiffs;
          console.warn(`[SYNC-DEBUG] ${team.name}: Sicherheitssperre getriggert (${potentialChanges} Änderungen):\n` + potentialChangeDiffs.join('\n'));
          finalStatus = 'warning';
          syncDetails.push(teamDetail);
          continue;
        }

        processedUids.clear();

        for (const event of events) {
          let existing = existingMap.get(event.uid);
          if (!existing && existingMatches) {
            const normSummary = (event.summary || '').trim().toLowerCase();
            const fallbackMatch = existingMatches.find(
              (m) => m.active && (m.summary || '').trim().toLowerCase() === normSummary
            );
            if (fallbackMatch) {
              existing = fallbackMatch;
              existing.external_uid = event.uid;
              existingMap.set(event.uid, existing);
            }
          }

          processedUids.add(event.uid);

          const homeAwayInfo = determineHomeAway(event.summary, team.name, team.short_name);
          const matchday = extractMatchday(event.description, event.summary);

          if (!existing) {
            const { error: insertErr } = await supabase
              .from('matches')
              .insert({
                team_id: team.id,
                external_uid: event.uid,
                summary: event.summary,
                description: event.description,
                location: event.location,
                dtstart: event.dtstart.toISOString(),
                dtend: event.dtend.toISOString(),
                is_home: homeAwayInfo.isHome,
                matchday: matchday,
                active: true,
                version: 1,
                last_synced_at: new Date().toISOString(),
              });

            if (insertErr) {
              console.error(`Insert error match ${event.uid}:`, insertErr);
            } else {
              teamDetail.added++;
              totalAdded++;
            }
          } else {
            const oldStart = new Date(existing.dtstart).getTime();
            const newStart = event.dtstart.getTime();
            const oldEnd = new Date(existing.dtend).getTime();
            const newEnd = event.dtend.getTime();

            const dateTimeChanged = oldStart !== newStart || oldEnd !== newEnd;
            const detailsChanged =
              existing.summary !== event.summary ||
              existing.description !== event.description ||
              existing.location !== event.location ||
              existing.matchday !== matchday ||
              !existing.active;

            if (dateTimeChanged) {
              const newVersion = existing.version + 1;
              const { error: updateErr } = await supabase
                .from('matches')
                .update({
                  external_uid: event.uid,
                  summary: event.summary,
                  description: event.description,
                  location: event.location,
                  dtstart: event.dtstart.toISOString(),
                  dtend: event.dtend.toISOString(),
                  is_home: homeAwayInfo.isHome,
                  matchday: matchday,
                  active: true,
                  version: newVersion,
                  last_synced_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .eq('id', existing.id);

              if (updateErr) {
                console.error(`Update error rescheduled match ${existing.id}:`, updateErr);
              } else {
                teamDetail.rescheduled++;
                totalRescheduled++;

                await supabase
                  .from('match_changes')
                  .insert({
                    match_id: existing.id,
                    old_dtstart: existing.dtstart,
                    new_dtstart: event.dtstart.toISOString(),
                    change_type: 'date_time_changed',
                  });
              }
            } else if (detailsChanged || existing.external_uid !== event.uid) {
              const { error: updateErr } = await supabase
                .from('matches')
                .update({
                  external_uid: event.uid,
                  summary: event.summary,
                  description: event.description,
                  location: event.location,
                  is_home: homeAwayInfo.isHome,
                  matchday: matchday,
                  active: true,
                  last_synced_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .eq('id', existing.id);

              if (updateErr) {
                console.error(`Update error details match ${existing.id}:`, updateErr);
              } else {
                teamDetail.updated++;
              }
            } else {
              await supabase
                .from('matches')
                .update({ last_synced_at: new Date().toISOString() })
                .eq('id', existing.id);
            }
          }
        }

        for (const [uid, existing] of existingMap.entries()) {
          if (!processedUids.has(uid) && existing.active) {
            const { error: deacErr } = await supabase
              .from('matches')
              .update({
                active: false,
                updated_at: new Date().toISOString(),
              })
              .eq('id', existing.id);

            if (deacErr) {
              console.error(`Deactivate error match ${existing.id}:`, deacErr);
            } else {
              teamDetail.deactivated++;
              totalDeactivated++;

              await supabase
                .from('match_changes')
                .insert({
                  match_id: existing.id,
                  change_type: 'cancelled',
                });
            }
          }
        }

      } catch (teamErr: any) {
        teamDetail.status = 'failed';
        teamDetail.error = teamErr.message || 'Unbekannter Fehler';
        finalStatus = 'warning';
        if (teamErr instanceof WebcalRateLimitError) {
          (teamDetail as any).retryAfterSeconds = teamErr.retryAfterSeconds;
        }
      }

      syncDetails.push(teamDetail);
    }

    const summaryText = `Synchronisation beendet. Status: ${finalStatus}. Gesamt neue Spiele: ${totalAdded}, verschobene Spiele: ${totalRescheduled}, inaktivierte Spiele: ${totalDeactivated}.`;

    await supabase
      .from('sync_runs')
      .update({
        completed_at: new Date().toISOString(),
        status: finalStatus,
        summary_text: summaryText + ' Details: ' + JSON.stringify(syncDetails),
      })
      .eq('id', syncRun.id);

    const rateLimitDetail = syncDetails.find(detail => detail.retryAfterSeconds);
    const responseStatus = rateLimitDetail ? 429 : 200;
    const responseHeaders: Record<string, string> = {
      ...corsHeaders,
      'Content-Type': 'application/json',
    };
    if (rateLimitDetail) {
      responseHeaders['Retry-After'] = String(rateLimitDetail.retryAfterSeconds);
    }

    return new Response(JSON.stringify({
      status: finalStatus,
      message: summaryText,
      details: syncDetails,
    }), {
      status: responseStatus,
      headers: responseHeaders,
    });

  } catch (globalErr: any) {
    await supabase
      .from('sync_runs')
      .update({
        completed_at: new Date().toISOString(),
        status: 'failed',
        summary_text: 'Kritischer Synchronisationsfehler: ' + globalErr.message,
      })
      .eq('id', syncRun.id);

    return new Response(JSON.stringify({
      error: globalErr.message || 'Kritischer Synchronisationsfehler',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
