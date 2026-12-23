-- EXAMPLE ONLY — run after creating your first admin user in Supabase Auth.
-- Replace the email, then execute in the SQL Editor. Never commit a real user id.

-- insert into public.admin_roles (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict (user_id) do nothing;

-- Verify:
-- select u.email, ar.user_id from public.admin_roles ar
-- join auth.users u on u.id = ar.user_id;
