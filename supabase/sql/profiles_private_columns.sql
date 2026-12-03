-- Locks down private profile data.
--
-- Before this, any signed-in user could read every column of every profile
-- (email, push token, notification settings, moderator flag) and could set
-- is_moderator / shadow_banned on their own row.
--
-- Now:
--   * Other users can only read the public profile columns listed below.
--   * Your own private columns come from my_private_profile().
--   * Users can only update the columns the app actually edits. The moderator
--     and shadow-ban fields change only through set_shadow_ban /
--     auto_shadow_ban (SECURITY DEFINER) or the dashboard.
--
-- NOTE: a new profiles column is NOT readable or writable by app users until
-- it's added to the grants below.

revoke all on table public.profiles from anon;
revoke select, insert, update, delete, truncate, trigger, references
  on table public.profiles from authenticated;

grant select (
  id, display_name, username, bio, avatar_url, interests, extracurriculars,
  university, major, minor, grad_year, cohort, is_private, onboarded, shadow_banned
) on public.profiles to authenticated;

grant update (
  display_name, username, bio, avatar_url, interests, extracurriculars,
  university, major, minor, grad_year, cohort, is_private, onboarded,
  terms_accepted_at, push_token, push_enabled,
  notif_paused, notif_messages, notif_follows, notif_engagement, notif_new_events, notif_email,
  notifications_seen_at, messages_seen_at, events_seen_at
) on public.profiles to authenticated;

-- The signed-in user's own full row, including private columns.
-- Usage: supabase.rpc('my_private_profile').select('push_enabled').single()
create or replace function public.my_private_profile()
returns setof public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid();
$$;

revoke execute on function public.my_private_profile() from public, anon;
grant execute on function public.my_private_profile() to authenticated;
