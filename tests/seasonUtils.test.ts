import { describe, expect, it } from 'vitest';
import { getDefaultRosterRound, getDefaultSeasonRound, getMatchRosterRound } from '../src/lib/seasonUtils';

describe('season defaults', () => {
  it('uses the second round from December 24 through May', () => {
    expect(getDefaultSeasonRound(new Date(2027, 11, 24))).toBe('second');
    expect(getDefaultSeasonRound(new Date(2027, 4, 31))).toBe('second');
  });

  it('uses the first round from June 1 through December 23', () => {
    expect(getDefaultSeasonRound(new Date(2027, 5, 1))).toBe('first');
    expect(getDefaultSeasonRound(new Date(2027, 11, 23))).toBe('first');
  });

  it('maps the UI default to roster round values', () => {
    expect(getDefaultRosterRound(new Date(2027, 11, 24))).toBe('rr');
    expect(getDefaultRosterRound(new Date(2027, 5, 1))).toBe('vr');
  });

  it('resolves the roster round of a match by matchday, then by date', () => {
    const dtstart = '2027-02-12T18:00:00.000Z';
    expect(getMatchRosterRound({ matchday: 9, dtstart })).toBe('vr');
    expect(getMatchRosterRound({ matchday: 10, dtstart })).toBe('rr');
    expect(getMatchRosterRound({ matchday: null, dtstart })).toBe('rr');
  });
});
