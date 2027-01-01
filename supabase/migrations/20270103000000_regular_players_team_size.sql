-- Regular players ("Stammspieler") per half-season. They are preferred for
-- open lineup places while a match does not have enough confirmations.
ALTER TABLE public.roster_assignments
    ADD COLUMN IF NOT EXISTS is_regular BOOLEAN NOT NULL DEFAULT false;

-- Number of players a team needs per match ("Mannschaftsstärke").
ALTER TABLE public.teams
    ADD COLUMN IF NOT EXISTS team_size INTEGER NOT NULL DEFAULT 4 CHECK (team_size >= 1);
