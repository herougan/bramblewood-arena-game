-- 2026-10-03: second admin account (requested by the owner).
-- 2026-12-16 (package SECREV2): the account's e-mail address is removed from this public repo; this statement ran on 2026-10-0x and its app_admins row is live. To add an admin now: insert the auth user id (SQL editor), never an address in a tracked file.
insert into public.app_admins(user_id) select id from auth.users where lower(email) = '<owner-account-email>' on conflict do nothing;
