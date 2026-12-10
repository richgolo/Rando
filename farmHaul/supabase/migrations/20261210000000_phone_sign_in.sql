-- Sign in with a phone number.
-- Accounts sign in with email; the phone number lives on the profile. The
-- phone-sign-in Edge Function uses this to find the account(s) for a number,
-- then checks the password with Supabase Auth.
-- Only the server (service role) may call it: visitors and signed-in users
-- must not be able to look people up by phone.

create function public.user_ids_for_phone(p_digits text)
returns setof uuid
language sql stable
set search_path = public
as $$
  -- p_digits: the 9 digits after +233, e.g. '241234567'.
  -- Stored numbers may be '024 123 4567' or '+233 24 123 4567': compare the last 9 digits.
  select id from public.profiles
  where p_digits ~ '^[25][0-9]{8}$'
    and right(regexp_replace(phone, '[^0-9]', '', 'g'), 9) = p_digits
  order by created_at
  limit 5;
$$;

revoke all on function public.user_ids_for_phone(text) from public, anon, authenticated;
grant execute on function public.user_ids_for_phone(text) to service_role;
