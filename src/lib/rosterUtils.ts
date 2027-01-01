/**
 * Replaces each profile's lineup data with that of one half-season.
 *
 * Only the lineup columns are copied: assignment rows have their own `id`,
 * which must never replace the player's profile id.
 */
export function applyRoundRoster(profiles: any[], assignments: any[]): any[] {
  return profiles.map((profile) => {
    const assignment = assignments.find((a) => a.player_id === profile.id);
    return {
      ...profile,
      team_number: assignment?.team_number ?? null,
      position_number: assignment?.position_number ?? null,
      ttr_points: assignment?.ttr_points ?? profile.ttr_points,
    };
  });
}
