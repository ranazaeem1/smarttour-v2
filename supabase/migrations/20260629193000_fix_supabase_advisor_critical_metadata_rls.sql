-- Supabase Advisor critical fix:
-- Remove RLS policies on the flagged tables that trust editable JWT metadata.
-- This migration is intentionally scoped to:
-- profiles, safety_zones, companies, tours, bookings.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_role_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_check CHECK (role IN ('user', 'company', 'admin'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid())),
    'user'
  );
$$;

-- Drop every policy on the flagged tables that references user/app metadata.
DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('profiles', 'safety_zones', 'companies', 'tours', 'bookings')
      AND (
        COALESCE(qual, '') ILIKE '%user_metadata%'
        OR COALESCE(with_check, '') ILIKE '%user_metadata%'
        OR COALESCE(qual, '') ILIKE '%app_metadata%'
        OR COALESCE(with_check, '') ILIKE '%app_metadata%'
        OR COALESCE(qual, '') ILIKE '%auth.jwt()%'
        OR COALESCE(with_check, '') ILIKE '%auth.jwt()%'
      )
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I',
      policy_record.policyname,
      policy_record.schemaname,
      policy_record.tablename
    );
  END LOOP;
END $$;

-- Recreate safe admin policies using public.profiles.role, not JWT metadata.
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING ((SELECT public.get_my_role()) = 'admin');

CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  USING ((SELECT public.get_my_role()) = 'admin')
  WITH CHECK ((SELECT public.get_my_role()) = 'admin');

DROP POLICY IF EXISTS "Admins can manage safety zones" ON public.safety_zones;

CREATE POLICY "Admins can manage safety zones"
  ON public.safety_zones FOR ALL
  USING ((SELECT public.get_my_role()) = 'admin')
  WITH CHECK ((SELECT public.get_my_role()) = 'admin');

DROP POLICY IF EXISTS "Admins have full access to companies" ON public.companies;

CREATE POLICY "Admins have full access to companies"
  ON public.companies FOR ALL
  USING ((SELECT public.get_my_role()) = 'admin')
  WITH CHECK ((SELECT public.get_my_role()) = 'admin');

DROP POLICY IF EXISTS "Admins have full access to tours" ON public.tours;

CREATE POLICY "Admins have full access to tours"
  ON public.tours FOR ALL
  USING ((SELECT public.get_my_role()) = 'admin')
  WITH CHECK ((SELECT public.get_my_role()) = 'admin');

DROP POLICY IF EXISTS "Admins have full access to bookings" ON public.bookings;

CREATE POLICY "Admins have full access to bookings"
  ON public.bookings FOR ALL
  USING ((SELECT public.get_my_role()) = 'admin')
  WITH CHECK ((SELECT public.get_my_role()) = 'admin');

-- Harden normal profile writes so users cannot self-change their role.
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id
    AND role = (SELECT public.get_my_role())
  );

-- New Auth users must never receive a role from raw_user_meta_data.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, emergency_phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Traveler'),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'emergency_phone', ''),
    'user'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    emergency_phone = EXCLUDED.emergency_phone,
    updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
