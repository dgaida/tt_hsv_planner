export type SeasonRound = 'first' | 'second';
export type RosterRound = 'vr' | 'rr';

/**
 * Returns the round that should be selected for the current calendar date.
 * The second round starts on December 24; the first round starts on June 1.
 */
export function getDefaultSeasonRound(date = new Date()): SeasonRound {
  const month = date.getMonth();
  const day = date.getDate();

  const isSecondRound = month === 11 && day >= 24 || month <= 4;
  return isSecondRound ? 'second' : 'first';
}

export function getDefaultRosterRound(date = new Date()): RosterRound {
  return getDefaultSeasonRound(date) === 'second' ? 'rr' : 'vr';
}
