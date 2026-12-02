-- 2026-12-02 (FACTION2-4, decided a: the Otter Centurion leaves the Otter starting deck; a top-up card fills the slot).
-- The live __cfg:tutorial row (cfg) still holds the Centurion in starterOtters (x2) and in rewards2.otters. NOT applied: waits for "apply it".
update card_overrides
set data = jsonb_set(
      jsonb_set(data, '{cfg,starterOtters}', '{"otter-kit": 2, "fleetfootd": 1, "river-carp": 2}'::jsonb),
      '{cfg,rewards2,otters}', '["river-warden", "otter-guard"]'::jsonb),
    updated_at = now()
where id = '__cfg:tutorial' and data->'cfg'->'starterOtters' ? 'otter-centurion';
