-- ============================================================================
-- seed_demo.sql (SOLO PARA DESARROLLO / PRUEBAS LOCALES)
-- Crea y confirma 4 usuarios demo con distintos roles, perfiles y vínculos.
-- Contraseña para todos: Password123!
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Crear o confirmar los 4 usuarios demo de forma autocontenida e idempotente
DO $$
DECLARE
  v_trainer_id UUID := gen_random_uuid();
  v_nutri_id UUID := gen_random_uuid();
  v_multi_id UUID := gen_random_uuid();
  v_client_id UUID := gen_random_uuid();
  v_pw_hash TEXT := crypt('Password123!', gen_salt('bf'));
BEGIN
  -- Entrenador
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'trainer.kinesis.demo@mailinator.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, reauthentication_token, phone_change, phone_change_token,
      created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_trainer_id, 'authenticated', 'authenticated',
      'trainer.kinesis.demo@mailinator.com', v_pw_hash,
      NOW(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Carlos Entrenador"}'::jsonb,
      '', '', '', '', '', '', '', '',
      NOW(), NOW()
    );
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_trainer_id,
      jsonb_build_object('sub', v_trainer_id::text, 'email', 'trainer.kinesis.demo@mailinator.com'),
      'email', v_trainer_id::text, NOW(), NOW(), NOW()
    );
  ELSE
    UPDATE auth.users
    SET email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        updated_at = NOW()
    WHERE email = 'trainer.kinesis.demo@mailinator.com';

    SELECT id INTO v_trainer_id
    FROM auth.users
    WHERE email = 'trainer.kinesis.demo@mailinator.com'
    LIMIT 1;
  END IF;

  -- Nutrióloga
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'nutri.kinesis.demo@mailinator.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, reauthentication_token, phone_change, phone_change_token,
      created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_nutri_id, 'authenticated', 'authenticated',
      'nutri.kinesis.demo@mailinator.com', v_pw_hash,
      NOW(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Dra. Laura Nutrióloga"}'::jsonb,
      '', '', '', '', '', '', '', '',
      NOW(), NOW()
    );
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_nutri_id,
      jsonb_build_object('sub', v_nutri_id::text, 'email', 'nutri.kinesis.demo@mailinator.com'),
      'email', v_nutri_id::text, NOW(), NOW(), NOW()
    );
  ELSE
    SELECT id INTO v_nutri_id FROM auth.users WHERE email = 'nutri.kinesis.demo@mailinator.com';
  END IF;

  -- Multi-rol (Entrenadora + Nutrióloga + Alumna)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'multi.kinesis.demo@mailinator.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, reauthentication_token, phone_change, phone_change_token,
      created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_multi_id, 'authenticated', 'authenticated',
      'multi.kinesis.demo@mailinator.com', v_pw_hash,
      NOW(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Sofía Multidisciplinaria"}'::jsonb,
      '', '', '', '', '', '', '', '',
      NOW(), NOW()
    );
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_multi_id,
      jsonb_build_object('sub', v_multi_id::text, 'email', 'multi.kinesis.demo@mailinator.com'),
      'email', v_multi_id::text, NOW(), NOW(), NOW()
    );
  ELSE
    SELECT id INTO v_multi_id FROM auth.users WHERE email = 'multi.kinesis.demo@mailinator.com';
  END IF;

  -- Alumno / Paciente
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'alumno.kinesis.demo@mailinator.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, reauthentication_token, phone_change, phone_change_token,
      created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_client_id, 'authenticated', 'authenticated',
      'alumno.kinesis.demo@mailinator.com', v_pw_hash,
      NOW(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Diego Alumno"}'::jsonb,
      '', '', '', '', '', '', '', '',
      NOW(), NOW()
    );
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_client_id,
      jsonb_build_object('sub', v_client_id::text, 'email', 'alumno.kinesis.demo@mailinator.com'),
      'email', v_client_id::text, NOW(), NOW(), NOW()
    );
  ELSE
    SELECT id INTO v_client_id FROM auth.users WHERE email = 'alumno.kinesis.demo@mailinator.com';
  END IF;

  -- Normalizar campos de token en usuarios demo existentes (evita error de scan NULL en GoTrue)
  UPDATE auth.users
  SET
    confirmation_token = COALESCE(confirmation_token, ''),
    recovery_token = COALESCE(recovery_token, ''),
    email_change_token_new = COALESCE(email_change_token_new, ''),
    email_change = COALESCE(email_change, ''),
    email_change_token_current = COALESCE(email_change_token_current, ''),
    reauthentication_token = COALESCE(reauthentication_token, ''),
    phone_change = COALESCE(phone_change, ''),
    phone_change_token = COALESCE(phone_change_token, ''),
    email_confirmed_at = COALESCE(email_confirmed_at, NOW())
  WHERE email IN (
    'trainer.kinesis.demo@mailinator.com',
    'nutri.kinesis.demo@mailinator.com',
    'multi.kinesis.demo@mailinator.com',
    'alumno.kinesis.demo@mailinator.com'
  );

  -- 3. Completar onboarding y asignar roles
  UPDATE public.profiles
  SET onboarding_completed = TRUE
  WHERE id IN (v_trainer_id, v_nutri_id, v_multi_id, v_client_id);

  IF v_trainer_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role, verification_status)
    VALUES (v_trainer_id, 'trainer', 'verified')
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.professional_profiles (user_id, discipline, headline, license_number, bio)
    VALUES (
      v_trainer_id, 'trainer',
      'Entrenador de fuerza y recomposición corporal', 'ENT-9042',
      'Especialista en hipertrofia y prevención de lesiones.'
    )
    ON CONFLICT (user_id, discipline) DO NOTHING;
  END IF;

  INSERT INTO public.user_roles (user_id, role, verification_status)
  VALUES (v_nutri_id, 'nutritionist', 'verified')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.professional_profiles (user_id, discipline, headline, license_number, bio)
  VALUES (
    v_nutri_id, 'nutritionist',
    'Nutrióloga clínica y deportiva', 'CED-44810',
    'Planes basados en hábitos sostenibles y equivalentes.'
  )
  ON CONFLICT (user_id, discipline) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role, verification_status)
  VALUES
    (v_multi_id, 'trainer', 'verified'),
    (v_multi_id, 'nutritionist', 'verified'),
    (v_multi_id, 'client', 'unverified')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.professional_profiles (user_id, discipline, headline)
  VALUES
    (v_multi_id, 'trainer', 'Coach integral de movimiento'),
    (v_multi_id, 'nutritionist', 'Asesora en nutrición funcional')
  ON CONFLICT (user_id, discipline) DO NOTHING;

  -- 4. Vínculo multidisciplinario activo para Diego Alumno (Entrenador + Nutrióloga)
  IF v_trainer_id IS NOT NULL THEN
    INSERT INTO public.client_professional_links (
      client_id, professional_id, discipline, status, invited_by, started_at
    ) VALUES (
      v_client_id, v_trainer_id, 'training', 'active', v_trainer_id, NOW()
    )
    ON CONFLICT (client_id, professional_id, discipline) DO NOTHING;

    INSERT INTO public.data_sharing_consents (
      client_id, grantee_professional_id, scope, is_granted, granted_at
    ) VALUES (
      v_client_id, v_trainer_id, 'anthropometry', TRUE, NOW()
    )
    ON CONFLICT (client_id, grantee_professional_id, scope) DO NOTHING;
  END IF;

  INSERT INTO public.client_professional_links (
    client_id, professional_id, discipline, status, invited_by, started_at
  ) VALUES (
    v_client_id, v_nutri_id, 'nutrition', 'active', v_nutri_id, NOW()
  )
  ON CONFLICT (client_id, professional_id, discipline) DO NOTHING;
END $$;
