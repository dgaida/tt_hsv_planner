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
      is_regular: assignment?.is_regular ?? false,
    };
  });
}

/** Whether the player was marked as regular player of this team in the given assignments. */
export function isRegularInTeam(assignments: any[] | null, playerId: string, teamNumber: number): boolean {
  return (assignments || []).some((a) => a.player_id === playerId && a.team_number === teamNumber && a.is_regular);
}

export const DEFAULT_TEAM_SIZE = 4;

/** Number of players a team needs per match ("Mannschaftsstärke"). */
export function getTeamSize(team?: { team_size?: number | null } | null): number {
  return team?.team_size ?? DEFAULT_TEAM_SIZE;
}

/**
 * Fills the places up to the team size that have no confirmation yet with
 * regular players who have not answered. All other players keep their order.
 *
 * `ordered` must already be sorted, with confirmed players first.
 */
export function fillWithRegulars<T>(
  ordered: T[],
  teamSize: number,
  isConfirmed: (player: T) => boolean,
  isUnansweredRegular: (player: T) => boolean
): T[] {
  const confirmed = ordered.filter(isConfirmed);
  const openPlaces = Math.max(0, teamSize - confirmed.length);
  const regulars = ordered.filter(isUnansweredRegular).slice(0, openPlaces);
  const rest = ordered.filter((p) => !confirmed.includes(p) && !regulars.includes(p));
  return [...confirmed, ...regulars, ...rest];
}
