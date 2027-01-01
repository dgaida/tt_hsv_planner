-- Additional players shown in a team's availability matrix for one half-season.
-- They keep their official team/list position in roster_assignments.
CREATE TABLE IF NOT EXISTS public.roster_guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.profiles(id) ON UPDATE CASCADE ON DELETE CASCADE,
    round TEXT NOT NULL CHECK (round IN ('vr', 'rr')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(team_id, player_id, round)
);

ALTER TABLE public.roster_guests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anyone to read roster guests" ON public.roster_guests;
CREATE POLICY "Allow anyone to read roster guests"
    ON public.roster_guests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow anyone to manage roster guests" ON public.roster_guests;
CREATE POLICY "Allow anyone to manage roster guests"
    ON public.roster_guests FOR ALL USING (true) WITH CHECK (true);
