-- MAPRM2 (2026-12-24): the owner's 12-04 Map 0 picks row, now folded into canonical/map-picks.json (decision MAPRM2-PICKS0, without Bee Forager). Back it up, then soft-delete it AFTER the release that ships the fold (the file then wins).
-- PROPOSED, NOT RUN (2026-12-24). Record: decision MAPRM2, docs/balance/maprm2/plan-2026-12-24.md.
create table if not exists card_overrides_bak_maprm2 as select * from card_overrides where id = '__cfg:map-picks:m1';
alter table card_overrides_bak_maprm2 enable row level security;
update card_overrides set deleted = true, deleted_snapshot = data, data = null, updated_at = now() where id = '__cfg:map-picks:m1';
