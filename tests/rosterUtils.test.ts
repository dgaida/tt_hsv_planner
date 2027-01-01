import { describe, expect, it } from 'vitest';
import { applyRoundRoster, fillWithRegulars, getTeamSize, isRegularInTeam } from '../src/lib/rosterUtils';

describe('rosterUtils', () => {
  it('uses a team size of 4 unless the team defines another one', () => {
    expect(getTeamSize(undefined)).toBe(4);
    expect(getTeamSize({})).toBe(4);
    expect(getTeamSize({ team_size: 6 })).toBe(6);
  });

  it('takes the regular player mark from the assignment of the round', () => {
    const [a, b] = applyRoundRoster([{ id: 'a' }, { id: 'b' }], [{ player_id: 'a', is_regular: true }]);
    expect([a.is_regular, b.is_regular]).toEqual([true, false]);
  });

  it('keeps the mark only for the same team', () => {
    const assignments = [{ player_id: 'a', team_number: 1, is_regular: true }];
    expect(isRegularInTeam(assignments, 'a', 1)).toBe(true);
    expect(isRegularInTeam(assignments, 'a', 2)).toBe(false);
    expect(isRegularInTeam(null, 'a', 1)).toBe(false);
  });

  describe('fillWithRegulars', () => {
    const fill = (players: string[], size: number) =>
      fillWithRegulars(players, size, (p) => p.startsWith('yes'), (p) => p.startsWith('regular'));

    it('fills only the open places with regular players', () => {
      expect(fill(['yes1', 'yes2', 'open1', 'regular1', 'open2', 'regular2', 'regular3'], 4))
        .toEqual(['yes1', 'yes2', 'regular1', 'regular2', 'open1', 'open2', 'regular3']);
    });

    it('keeps the order once the team is complete', () => {
      const complete = ['yes1', 'yes2', 'yes3', 'yes4', 'open1', 'regular1'];
      expect(fill(complete, 4)).toEqual(complete);
    });
  });
});
