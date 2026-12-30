-- OPT2 (2026-12-31): undoes 20261231_opt2_wallet_ops.sql. Wallets keep their numbers; the game saves the whole wallet again by itself. A change still waiting on a
-- device then follows the old rule (this device's wallet when it is certain, else the server's).
drop function if exists public.wallet_change_v1(uuid, jsonb, integer);
drop table if exists public.wallet_ops;
alter table public.player_currencies drop column if exists wallet_epoch;
