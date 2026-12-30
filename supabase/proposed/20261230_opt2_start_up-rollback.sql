-- OPT2 (2026-12-30): undoes 20261230_opt2_start_up.sql. No data is touched; the game goes back to today's requests by itself.
drop function if exists public.start_up_v1(jsonb, text[]);
