import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TeamTabView from '../src/components/TeamTabView';
import { supabase } from '../src/lib/supabaseClient';
import { syncTeamCalendar } from '../src/lib/syncEngine';

vi.mock('../src/lib/supabaseClient', () => {
  return {
    supabase: {
      from: vi.fn(),
    },
  };
});

vi.mock('../src/lib/syncEngine', () => {
  return {
    syncTeamCalendar: vi.fn().mockResolvedValue({
      status: 'success',
      teamId: 'team-123',
      teamName: 'Erwachsene I',
      message: 'Mock sync success',
      added: 0,
      updated: 0,
      rescheduled: 0,
      deactivated: 0,
    }),
  };
});

describe('TeamTabView', () => {
  const mockTeamId = 'team-123';
  const mockUserId = 'user-456';

  const mockTeam = { id: 'team-123', name: 'Erwachsene I' };

  const mockMatches = [
    {
      id: 'm-1',
      team_id: mockTeamId,
      summary: 'Erwachsene I vs TV Klaswipper',
      dtstart: '2027-08-12T18:00:00.000Z',
      is_home: true,
      active: true,
      version: 1,
      matchday: 1,
    },
  ];

  const mockUserAv = [
    { id: 'av-123', match_id: 'm-1', player_id: mockUserId, response: 'yes', comment: 'Let\'s go', version_responded: 1, profiles: { name: 'Max' } },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('queries sync_runs and displays last successful sync run date and type', async () => {
    const mockSyncRun = {
      id: 'run-99',
      started_at: '2026-08-10T10:00:00.000Z',
      completed_at: '2026-08-10T10:05:00.000Z',
      status: 'success',
      summary_text: 'Synchronisation beendet. Status: success.',
    };

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: mockSyncRun, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Letzte erfolgreiche Aktualisierung am/)).toBeTruthy();
      expect(screen.getByText(/\(automatisch\)/)).toBeTruthy();
    });
  });

  it('displays warning text when last sync run status is warning', async () => {
    const mockSyncRun = {
      id: 'run-100',
      started_at: '2026-09-20T11:11:00.000Z',
      completed_at: '2026-09-20T11:11:05.000Z',
      status: 'warning',
      summary_text: 'Synchronisation beendet. Status: warning.',
    };

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: mockSyncRun, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Warnung bei letzter Aktualisierung am/)).toBeTruthy();
      expect(screen.getByText(/⚠️/)).toBeTruthy();
    });
  });

  it('hides "Aktuelle Rückmeldungen:" for player role and displays it for team_manager role', async () => {
    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    const { rerender } = render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="player"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
      expect(screen.queryByText('Aktuelle Rückmeldungen:')).toBeNull();
    });

    rerender(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Aktuelle Rückmeldungen:')).toBeTruthy();
    });
  });

  it('loads and renders team matches and user votes', async () => {
    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="player"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
      expect(screen.getByText(/gegen TV Klaswipper/)).toBeTruthy();
    });

    const jaBtn = screen.getByRole('button', { name: /Ja/ });
    expect(jaBtn).toBeTruthy();
  });

  it('correctly prioritizes lineup: yes > no response > maybe > no', async () => {
    const mockProfiles = [
      { id: 'p-1', name: 'Player A', team_number: 1, position_number: 1, role: 'player' },
      { id: 'p-2', name: 'Player B', team_number: 1, position_number: 2, role: 'player' },
      { id: 'p-3', name: 'Player C', team_number: 1, position_number: 3, role: 'player' },
      { id: 'p-4', name: 'Player D', team_number: 1, position_number: 4, role: 'player' },
      { id: 'p-5', name: 'Player E', team_number: 1, position_number: 5, role: 'player' },
      { id: 'p-6', name: 'Player F', team_number: 1, position_number: 6, role: 'player' },
    ];

    const mockAvs = [
      { id: 'av-1', match_id: 'm-1', player_id: 'p-1', response: 'no', version_responded: 1, profiles: { name: 'Player A' } },
      { id: 'av-2', match_id: 'm-1', player_id: 'p-2', response: 'maybe', version_responded: 1, profiles: { name: 'Player B' } },
      { id: 'av-3', match_id: 'm-1', player_id: 'p-3', response: 'yes', version_responded: 1, profiles: { name: 'Player C' } },
      // Player D has no RSVP
      { id: 'av-5', match_id: 'm-1', player_id: 'p-5', response: 'yes', version_responded: 1, profiles: { name: 'Player E' } },
      { id: 'av-6', match_id: 'm-1', player_id: 'p-6', response: 'no', version_responded: 1, profiles: { name: 'Player F' } },
    ];

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: mockProfiles, error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockAvs, error: null }).then(onFulfilled);
        });
      }
      // Like the real table, each assignment has its own id besides player_id.
      if (table === 'roster_assignments') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({
            data: mockProfiles.map((p) => ({
              id: `assignment-${p.id}`,
              player_id: p.id,
              round: 'vr',
              team_number: p.team_number,
              position_number: p.position_number,
            })),
            error: null,
          }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="sportwart"
        isClubAdmin={false}
      />
    );

    // Wait for the tab to load and render the matches and lineups
    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
      const lineupSection = screen.getByText(/👥 Aufstellung/).closest('.w-full');
      expect(lineupSection).toBeTruthy();

      // The responses must still be matched to their players in the dropdowns
      const selected = Array.from(lineupSection!.querySelectorAll('select')).map((s) => s.value);
      expect(selected.filter((value) => value === 'yes')).toHaveLength(2);

      // Players in Priorities 1, 2, 3, and 4 should be in the top 5 lineup
      expect(lineupSection!.textContent).toContain('Player C'); // Priority 1 (yes)
      expect(lineupSection!.textContent).toContain('Player E'); // Priority 1 (yes)
      expect(lineupSection!.textContent).toContain('Player D'); // Priority 2 (no response)
      expect(lineupSection!.textContent).toContain('Player B'); // Priority 3 (maybe)
      expect(lineupSection!.textContent).toContain('Player A'); // Priority 4 (no) - 5th player (Ersatzspieler)

      // Player F (Priority 4, position 6, "Nein") should not be in the top 5 lineup because Player A (position 1) has higher ranking
      expect(lineupSection!.textContent).not.toContain('Player F');
    });
  });

  it('hides the Aktualisieren button for player role and does not trigger syncTeamCalendar', async () => {
    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="player"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
    });

    const refreshBtn = screen.queryByRole('button', { name: /🔄 Aktualisieren/ });
    expect(refreshBtn).toBeNull();

    expect(syncTeamCalendar).not.toHaveBeenCalled();
  });

  it('calls syncTeamCalendar when a team manager clicks Aktualisieren', async () => {
    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockUserAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
    });

    const refreshBtn = screen.getByRole('button', { name: /🔄 Aktualisieren/ });
    expect(refreshBtn).toBeTruthy();

    fireEvent.click(refreshBtn);

    await waitFor(() => {
      expect(screen.getByText(/Erfolgreich synchronisiert! Neue Spiele: 0/)).toBeTruthy();
    });

    expect(syncTeamCalendar).toHaveBeenCalledWith(expect.anything(), mockTeamId);
  });

  it('deletes availability record when switching back to "Keine Antwort" in lineup dropdown', async () => {
    const mockProfiles = [
      { id: mockUserId, name: 'Max', team_number: 1, position_number: 1, role: 'team_manager' },
    ];
    const mockAvs = [
      { id: 'av-123', match_id: 'm-1', player_id: mockUserId, response: 'yes', version_responded: 1, profiles: { name: 'Max' } },
    ];

    const deleteMock = vi.fn().mockImplementation(() => ({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    }));

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: deleteMock,
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: mockProfiles, error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockAvs, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
    });

    const selectElem = screen.getByDisplayValue('Ja');
    expect(selectElem).toBeTruthy();

    fireEvent.change(selectElem, { target: { value: '' } });

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalled();
    });
  });

  it('displays simultaneous match confirmation notice when player has confirmed another team match at the same time', async () => {
    const mockConflictingAv = [
      {
        id: 'av-other',
        match_id: 'm-other',
        player_id: mockUserId,
        response: 'yes',
        version_responded: 1,
        matches: {
          id: 'm-other',
          team_id: 'team-999',
          dtstart: '2027-08-12T18:30:00.000Z', // within 1 hr of 18:00
          active: true,
          version: 1,
          teams: { name: 'Erwachsene II' },
        },
      },
    ];

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockConflictingAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="player"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Kannst du bei diesem Spiel mitspielen \(du hast bereits bei Mannschaft Erwachsene II zugesagt\)\?/)
      ).toBeTruthy();
    });
  });

  it('renders recent changes banner for team manager when previousLoginAt is provided', async () => {
    const mockRecentAv = [
      {
        id: 'av-recent-1',
        match_id: 'm-1',
        player_id: 'p-2',
        response: 'no',
        updated_at: '2026-08-10T12:00:00.000Z',
        profiles: { name: 'Erika Muster' },
        matches: { summary: 'Erwachsene I vs TV Klaswipper', is_home: true, dtstart: '2026-08-12T18:00:00.000Z' },
      },
    ];

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        neq: vi.fn().mockImplementation(() => queryMock),
        gt: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.order = vi.fn().mockResolvedValue({ data: mockRecentAv, error: null });
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockRecentAv, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
        previousLoginAt="2026-08-01T00:00:00.000Z"
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Rückmeldungs-Änderungen seit deinem letzten Login/)).toBeTruthy();
      expect(screen.getByText(/Erika Muster/)).toBeTruthy();
      expect(screen.getByText(/abgesagt/)).toBeTruthy();
    });

    // Dismiss banner
    const dismissBtn = screen.getByRole('button', { name: /Gelesen \/ Ausblenden/ });
    fireEvent.click(dismissBtn);

    expect(screen.queryByText(/Rückmeldungs-Änderungen seit deinem letzten Login/)).toBeNull();
  });

  it('supports "Ja als Ersatz" option in lineup dropdown and ranks "yes_sub" in substitute position behind "yes"', async () => {
    const mockProfiles = [
      { id: mockUserId, name: 'Max', team_number: 1, position_number: 1, role: 'team_manager' },
      { id: 'p-1', name: 'Player A', team_number: 1, position_number: 1, role: 'player' },
      { id: 'p-2', name: 'Player B', team_number: 1, position_number: 2, role: 'player' },
      { id: 'p-3', name: 'Player C', team_number: 1, position_number: 3, role: 'player' },
      { id: 'p-4', name: 'Player D', team_number: 1, position_number: 4, role: 'player' },
      { id: 'p-5', name: 'Player E', team_number: 1, position_number: 5, role: 'player' },
    ];

    // 4 players (A, B, C, D) answered 'yes', but C was set to 'yes_sub' (Ja als Ersatz).
    // So regular 'yes' players: A, B, D, E.
    // 'yes_sub' player C will be placed in position 5 (Ersatz)!
    const mockAvs = [
      { id: 'av-1', match_id: 'm-1', player_id: 'p-1', response: 'yes', version_responded: 1, profiles: { name: 'Player A' } },
      { id: 'av-2', match_id: 'm-1', player_id: 'p-2', response: 'yes', version_responded: 1, profiles: { name: 'Player B' } },
      { id: 'av-3', match_id: 'm-1', player_id: 'p-3', response: 'yes_sub', version_responded: 1, profiles: { name: 'Player C' } },
      { id: 'av-4', match_id: 'm-1', player_id: 'p-4', response: 'yes', version_responded: 1, profiles: { name: 'Player D' } },
      { id: 'av-5', match_id: 'm-1', player_id: 'p-5', response: 'yes', version_responded: 1, profiles: { name: 'Player E' } },
    ];

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: vi.fn().mockImplementation(() => queryMock),
        update: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: mockProfiles, error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: mockAvs, error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
      const lineupSection = screen.getByText(/👥 Aufstellung/).closest('.w-full');
      expect(lineupSection).toBeTruthy();

      // Top 4 playing positions: Player A, Player B, Player D, Player E
      // 5th position (Ersatz): Player C (because response = yes_sub)
      expect(lineupSection!.textContent).toContain('Player A');
      expect(lineupSection!.textContent).toContain('Player B');
      expect(lineupSection!.textContent).toContain('Player D');
      expect(lineupSection!.textContent).toContain('Player E');
      expect(lineupSection!.textContent).toContain('Player C');
    });

    // Check that 'Ja als Ersatz' is present in dropdown options
    const options = screen.getAllByRole('option', { name: 'Ja als Ersatz' });
    expect(options.length).toBeGreaterThan(0);
  });

  it('renders past matches compactly by default and toggles expand/minimize', async () => {
    const pastMatch = {
      id: 'm-past',
      team_id: mockTeamId,
      summary: 'Erwachsene I vs TV Klaswipper III',
      dtstart: '2025-09-12T18:00:00.000Z',
      is_home: true,
      active: true,
      version: 1,
      matchday: 2,
    };

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? [pastMatch] : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: [], error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="player"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/🏠 Heimspiel gegen TV Klaswipper III/)).toBeTruthy();
      expect(screen.getByRole('button', { name: /Details anzeigen/ })).toBeTruthy();
      // Lineup section should not be visible when compact
      expect(screen.queryByText(/👥 Aufstellung/)).toBeNull();
    });

    // Click "Details anzeigen"
    const expandBtn = screen.getByRole('button', { name: /Details anzeigen/ });
    fireEvent.click(expandBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Minimieren/ })).toBeTruthy();
      expect(screen.getByText(/👥 Aufstellung/)).toBeTruthy();
    });

    // Click "Minimieren"
    const minimizeBtn = screen.getByRole('button', { name: /Minimieren/ });
    fireEvent.click(minimizeBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Details anzeigen/ })).toBeTruthy();
      expect(screen.queryByText(/👥 Aufstellung/)).toBeNull();
    });
  });

  it('handles voting and comment saving', async () => {
    const mockProfiles = [
      { id: mockUserId, name: 'Max Mustermann', team_number: 1, position_number: 1, role: 'team_manager' },
      { id: 'p-2', name: 'Erika Muster', team_number: 1, position_number: 2, role: 'player' },
    ];

    const insertMock = vi.fn().mockImplementation(() => ({
      select: vi.fn().mockImplementation(() => ({
        single: vi.fn().mockResolvedValue({
          data: { id: 'av-new', match_id: 'm-1', player_id: mockUserId, response: 'yes', comment: 'Test Comment', version_responded: 1 },
          error: null,
        }),
      })),
    }));

    const updateMock = vi.fn().mockImplementation(() => ({
      select: vi.fn().mockImplementation(() => ({
        single: vi.fn().mockResolvedValue({
          data: { id: 'av-123', match_id: 'm-1', player_id: mockUserId, response: 'yes', comment: 'Test Comment', version_responded: 1 },
          error: null,
        }),
      })),
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    }));

    const fromMock = vi.fn().mockImplementation((table: string) => {
      const queryMock: any = {
        eq: vi.fn().mockImplementation(() => queryMock),
        in: vi.fn().mockImplementation(() => queryMock),
        order: vi.fn().mockImplementation(() => queryMock),
        limit: vi.fn().mockImplementation(() => queryMock),
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockImplementation(() => Promise.resolve({ data: null, error: null })),
        select: vi.fn().mockImplementation(() => queryMock),
        delete: vi.fn().mockImplementation(() => queryMock),
        insert: insertMock,
        update: updateMock,
        then: vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        }),
      };

      if (table === 'teams') {
        queryMock.order = vi.fn().mockResolvedValue({ data: [mockTeam], error: null });
        queryMock.single = vi.fn().mockResolvedValue({ data: mockTeam, error: null });
      }
      if (table === 'matches') {
        let activeVal = true;
        queryMock.eq = vi.fn().mockImplementation((col, val) => {
          if (col === 'active') activeVal = val;
          return queryMock;
        });
        queryMock.order = vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: activeVal ? mockMatches : [], error: null });
        });
      }
      if (table === 'profiles') {
        queryMock.single = vi.fn().mockResolvedValue({ data: { id: mockUserId, name: 'Max Mustermann', team_number: 1 }, error: null });
        queryMock.order = vi.fn().mockResolvedValue({ data: mockProfiles, error: null });
      }
      if (table === 'availabilities') {
        queryMock.then = vi.fn().mockImplementation((onFulfilled) => {
          return Promise.resolve({ data: [], error: null }).then(onFulfilled);
        });
      }

      return queryMock;
    });

    vi.mocked(supabase.from).mockImplementation(fromMock as any);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <TeamTabView
        teamId={mockTeamId}
        userId={mockUserId}
        userRole="team_manager"
        isClubAdmin={false}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Erwachsene I/)).toBeTruthy();
    });

    // 1. Click Ja button
    const jaBtn = screen.getByRole('button', { name: /Ja/ });
    fireEvent.click(jaBtn);
    await waitFor(() => {
      expect(insertMock).toHaveBeenCalled();
    });

    // 2. Type comment and click Speichern
    const commentInput = screen.getByPlaceholderText(/Bemerkung/);
    fireEvent.change(commentInput, { target: { value: 'Test Comment' } });

    const saveCommentBtn = screen.getByRole('button', { name: /Speichern/ });
    fireEvent.click(saveCommentBtn);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining('Bemerkung'));
    });

    // Verify reorder buttons ▲ / ▼ are not present
    expect(screen.queryByTitle('Nach oben')).toBeNull();
    expect(screen.queryByTitle('Nach unten')).toBeNull();
  });

  describe('with a different team in the second round', () => {
    const teams = [{ ...mockTeam, active: true }, { id: 'team-2', name: 'Erwachsene II', active: true }];
    // Registered for team 1 in the first round (legacy profile) and for team 2 in the second
    const profiles = [
      { id: mockUserId, name: 'Max Mustermann', team_number: 1, position_number: 1 },
      { id: 'p-2', name: 'Erika Beispiel', team_number: 1, position_number: 2 },
    ];
    const assignments = [
      { player_id: mockUserId, round: 'vr', team_number: 1, position_number: 1 },
      { player_id: 'p-2', round: 'vr', team_number: 1, position_number: 2 },
      { player_id: mockUserId, round: 'rr', team_number: 2, position_number: 1 },
      { player_id: 'p-2', round: 'rr', team_number: 2, position_number: 2 },
    ];
    const match = (id: string, team_id: string, matchday: number) => ({
      id, team_id, matchday, summary: `${id} vs Gegner`, dtstart: '2099-02-12T18:00:00.000Z',
      is_home: true, active: true, version: 1,
    });

    // Minimal in-memory table that applies eq filters; returns the recorded updates
    const mockTables = (tables: Record<string, any[]>) => {
      const updates: { table: string; values: any; filters: Record<string, any> }[] = [];
      vi.mocked(supabase.from).mockImplementation(((table: string) => {
        const filters: Record<string, any> = {};
        let values: any = null;
        const rows = () => (tables[table] || []).filter((row) =>
          Object.entries(filters).every(([key, value]) => row[key] === value));
        const query: any = {
          eq: (key: string, value: any) => { filters[key] = value; return query; },
          update: (v: any) => { values = v; return query; },
          single: async () => ({ data: rows()[0] || null, error: null }),
          maybeSingle: async () => ({ data: rows()[0] || null, error: null }),
          then: (resolve: any, reject: any) => {
            if (values) updates.push({ table, values, filters });
            return Promise.resolve({ data: values ? null : rows(), error: null }).then(resolve, reject);
          },
        };
        for (const method of ['select', 'in', 'order', 'limit', 'gt', 'gte', 'neq']) query[method] = () => query;
        return query;
      }) as any);
      return updates;
    };

    it.each([
      ['second', 10, 'av-team-1'],
      ['first', 1, 'av-team-2'],
    ] as const)('keeps the registered team when resolving conflicts in the %s round', async (round, matchday, declined) => {
      const m1 = match('m-1', mockTeamId, matchday);
      const m2 = match('m-2', 'team-2', matchday);
      const yes = { player_id: mockUserId, response: 'yes', version_responded: 1, updated_at: '2027-01-01T10:00:00.000Z' };
      const updates = mockTables({
        teams, profiles, roster_assignments: assignments, matches: [m1, m2],
        availabilities: [
          { ...yes, id: 'av-team-1', match_id: 'm-1', matches: m1 },
          { ...yes, id: 'av-team-2', match_id: 'm-2', matches: m2 },
        ],
      });

      render(<TeamTabView teamId={mockTeamId} selectedRound={round} userId={mockUserId} userRole="player" isClubAdmin={false} />);

      await waitFor(() => expect(updates.length).toBeGreaterThan(0));
      expect(updates.map((u) => [u.filters.id, u.values.response])).toEqual([[declined, 'no']]);
    });

    it('lets a team manager edit the players of their second-round team', async () => {
      mockTables({
        teams, profiles, roster_assignments: assignments.filter((a) => a.player_id !== mockUserId || a.round === 'rr'),
        matches: [match('m-2', 'team-2', 10)], availabilities: [],
      });

      render(<TeamTabView teamId="team-2" selectedRound="second" userId={mockUserId} userRole="team_manager" isClubAdmin={false} />);

      // One dropdown for the manager, one for the other player of team 2
      await waitFor(() => expect(screen.getAllByRole('combobox')).toHaveLength(2));
    });

    describe('regular players and team size', () => {
      const players = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: `s-${n}`, name: `Spieler${n} X`, role: 'player' }));
      const roster = (regular: number[]) => players.map((p, i) => ({
        player_id: p.id, round: 'rr', team_number: 1, position_number: i + 1, is_regular: regular.includes(i + 1),
      }));
      const answer = (n: number, response: string) => ({
        id: `av-${n}`, match_id: 'm-1', player_id: `s-${n}`, response, version_responded: 1,
      });

      const renderLineup = async (regular: number[], availabilities: any[], team_size?: number) => {
        mockTables({
          teams: [{ ...mockTeam, active: true, team_size }], profiles: players,
          roster_assignments: roster(regular), matches: [match('m-1', mockTeamId, 10)], availabilities,
        });
        render(<TeamTabView teamId={mockTeamId} selectedRound="second" userId="s-1" userRole="player" isClubAdmin={false} />);
        const heading = await screen.findByText(/Aufstellung \(Stamm/);
        await waitFor(() => expect(screen.getAllByText(/^1\.\d$/).length).toBeGreaterThan(0));
        const numbers = screen.getAllByText(/^1\.\d$/).map((el) => Number(el.textContent!.slice(2)));
        return { heading: heading.textContent, numbers };
      };

      it('fills open places with unanswered regular players first', async () => {
        const { numbers } = await renderLineup([5, 6, 7], [answer(7, 'maybe'), answer(4, 'yes'), answer(3, 'yes_sub')]);
        // Confirmed 4 and 3, then the unanswered regular players 5 and 6, then the usual order
        expect(numbers).toEqual([4, 3, 5, 6, 1]);
        expect(screen.getAllByRole('img', { name: 'Stammspieler' })).toHaveLength(2);
      });

      it('ignores the mark once the team is complete', async () => {
        const { numbers } = await renderLineup([7], [1, 2, 3, 4].map((n) => answer(n, 'yes')));
        expect(numbers).toEqual([1, 2, 3, 4, 5]);
      });

      it('builds the lineup and warning from the team size', async () => {
        const { heading, numbers } = await renderLineup([7], [1, 2, 3, 4].map((n) => answer(n, 'yes')), 5);
        expect(heading).toContain('Stamm 1-5 / Ersatz');
        expect(numbers).toEqual([1, 2, 3, 4, 7, 5]);
        expect(screen.getByTitle('Weniger als 5 Zusagen!')).toBeTruthy();
      });
    });
  });
});
