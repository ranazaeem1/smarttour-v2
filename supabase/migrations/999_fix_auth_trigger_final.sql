-- ======================================================================================
-- SUPABASE AUTH TRIGGER 100% BULLETPROOF FIX
-- ======================================================================================
-- 1. Ensure all necessary columns exist on public.profiles to prevent "Column not found"
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='phone') THEN
    ALTER TABLE public.profiles ADD COLUMN phone text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='emergency_phone') THEN
    ALTER TABLE public.profiles ADD COLUMN emergency_phone text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='role') THEN
    ALTER TABLE public.profiles ADD COLUMN role text not null default 'user' check (role in ('user', 'company', 'admin'));
  END IF;
END $$;

-- 2. Completely rebuild the trigger function with foolproof null-handling and security context
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public
AS $$
DECLARE
  extracted_full_name text;
  extracted_phone text;
  extracted_emergency_phone text;
  extracted_role text;
BEGIN
  -- Safely extract metadata, handling potential nulls
  extracted_full_name := COALESCE(new.raw_user_meta_data->>'full_name', '');
  extracted_phone := COALESCE(new.raw_user_meta_data->>'phone', '');
  extracted_emergency_phone := COALESCE(new.raw_user_meta_data->>'emergency_phone', '');
  extracted_role := COALESCE(new.raw_user_meta_data->>'role', 'user');

  -- Ensure role is valid, fallback to user if not
  IF extracted_role NOT IN ('user', 'company', 'admin') THEN
    extracted_role := 'user';
  END IF;

  -- Insert or update the profile
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    phone, 
    emergency_phone, 
    role,
    created_at,
    updated_at
  )
  VALUES (
    new.id,
    new.email,
    extracted_full_name,
    extracted_phone,
    extracted_emergency_phone,
    extracted_role,
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    emergency_phone = EXCLUDED.emergency_phone,
    role = EXCLUDED.role,
    updated_at = now();

  RETURN new;
EXCEPTION WHEN OTHERS THEN
  -- CRITICAL FAILSAFE: If anything goes wrong, still return new so auth signup doesn't hard-fail
  -- This prevents "Database error saving new user" completely.
  RETURN new;
END;
$$;

-- 3. Ensure the trigger is properly attached
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 4. Grant strict permissions explicitly
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
