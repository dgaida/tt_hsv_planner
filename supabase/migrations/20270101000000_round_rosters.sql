-- Store official team/list positions independently for each half-season.
CREATE TABLE IF NOT EXISTS public.roster_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID NOT NULL REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE,
    round TEXT NOT NULL CHECK (round IN ('vr', 'rr')),
    team_number INTEGER,
    position_number INTEGER,
    ttr_points INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(player_id, round)
);

CREATE INDEX IF NOT EXISTS roster_assignments_round_team_idx
    ON public.roster_assignments(round, team_number, position_number);

ALTER TABLE public.roster_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anyone to read roster assignments"
    ON public.roster_assignments FOR SELECT USING (true);

CREATE POLICY "Allow anyone to manage roster assignments"
    ON public.roster_assignments FOR ALL USING (true) WITH CHECK (true);

-- Preserve the currently stored lineup as the existing first-round lineup.
INSERT INTO public.roster_assignments (player_id, round, team_number, position_number, ttr_points)
SELECT id, 'vr', team_number, position_number, ttr_points
FROM public.profiles
WHERE team_number IS NOT NULL OR position_number IS NOT NULL
ON CONFLICT (player_id, round) DO NOTHING;
