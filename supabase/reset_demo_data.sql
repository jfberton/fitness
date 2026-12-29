-- ============================================================================
-- reset_demo_data.sql (SOLO PARA ENTORNO DE PRUEBAS / QA)
-- Limpia todos los datos transaccionales y registros propios creados durante
-- pruebas con los 4 usuarios demo, restaurando vínculos iniciales limpios.
--
-- PRESERVA:
--   - Los 4 usuarios demo en auth.users / profiles / user_roles / professional_profiles
--   - Los 708 ejercicios globales de RepDB (is_global = TRUE)
--   - Los 60 alimentos globales en español (is_global = TRUE)
--   - Los buckets y archivos públicos en fitness-public-media
-- ============================================================================

DO $$
DECLARE
  v_trainer_id UUID;
  v_nutri_id UUID;
  v_multi_id UUID;
  v_client_id UUID;
  v_demo_ids UUID[];
BEGIN
  SELECT id INTO v_trainer_id FROM auth.users WHERE email = 'trainer.kinesis.demo@mailinator.com' LIMIT 1;
  SELECT id INTO v_nutri_id   FROM auth.users WHERE email = 'nutri.kinesis.demo@mailinator.com' LIMIT 1;
  SELECT id INTO v_multi_id   FROM auth.users WHERE email = 'multi.kinesis.demo@mailinator.com' LIMIT 1;
  SELECT id INTO v_client_id  FROM auth.users WHERE email = 'alumno.kinesis.demo@mailinator.com' LIMIT 1;

  v_demo_ids := ARRAY_REMOVE(ARRAY[v_trainer_id, v_nutri_id, v_multi_id, v_client_id], NULL);

  IF array_length(v_demo_ids, 1) IS NULL THEN
    RAISE NOTICE 'No se encontraron usuarios demo. Nada que limpiar.';
    RETURN;
  END IF;

  -- 1. Dominio financiero
  DELETE FROM public.ledger_entries
  WHERE account_owner_id = ANY(v_demo_ids)
     OR payment_record_id IN (
       SELECT id FROM public.payment_records
       WHERE client_id = ANY(v_demo_ids) OR professional_id = ANY(v_demo_ids)
     );

  DELETE FROM public.payment_records
  WHERE client_id = ANY(v_demo_ids) OR professional_id = ANY(v_demo_ids);

  DELETE FROM public.professional_services
  WHERE professional_id = ANY(v_demo_ids);

  -- 2. Dominio entrenamiento (coaching)
  DELETE FROM public.workout_sessions
  WHERE client_id = ANY(v_demo_ids)
     OR routine_id IN (
       SELECT id FROM public.workout_routines
       WHERE trainer_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids)
     );

  DELETE FROM public.routine_exercises
  WHERE routine_id IN (
    SELECT id FROM public.workout_routines
    WHERE trainer_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids)
  );

  DELETE FROM public.workout_routines
  WHERE trainer_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids);

  DELETE FROM public.workout_programs
  WHERE trainer_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids);

  DELETE FROM public.physical_assessments
  WHERE client_id = ANY(v_demo_ids) OR assessed_by = ANY(v_demo_ids);

  DELETE FROM public.exercises
  WHERE is_global = FALSE AND created_by = ANY(v_demo_ids);

  -- 3. Dominio nutrición (nutrition)
  DELETE FROM public.nutrition_logs
  WHERE client_id = ANY(v_demo_ids)
     OR plan_id IN (
       SELECT id FROM public.nutrition_plans
       WHERE nutritionist_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids)
     );

  DELETE FROM public.nutrition_plan_meals
  WHERE plan_id IN (
    SELECT id FROM public.nutrition_plans
    WHERE nutritionist_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids)
  );

  DELETE FROM public.nutrition_plans
  WHERE nutritionist_id = ANY(v_demo_ids) OR client_id = ANY(v_demo_ids);

  DELETE FROM public.nutritional_assessments
  WHERE client_id = ANY(v_demo_ids) OR nutritionist_id = ANY(v_demo_ids);

  DELETE FROM public.recipes
  WHERE is_global = FALSE AND created_by = ANY(v_demo_ids);

  DELETE FROM public.foods
  WHERE is_global = FALSE AND created_by = ANY(v_demo_ids);

  -- 4. Invitaciones, consentimientos y vínculos
  DELETE FROM public.professional_invitations
  WHERE professional_id = ANY(v_demo_ids);

  DELETE FROM public.data_sharing_consents
  WHERE client_id = ANY(v_demo_ids) OR grantee_professional_id = ANY(v_demo_ids);

  DELETE FROM public.client_professional_links
  WHERE client_id = ANY(v_demo_ids) OR professional_id = ANY(v_demo_ids);

  -- 5. Restaurar perfiles base de los 4 usuarios demo
  UPDATE public.profiles
  SET
    alias = NULL,
    avatar_r2_key = NULL,
    onboarding_completed = TRUE
  WHERE id = ANY(v_demo_ids);

  -- 6. Restaurar vínculos multidisciplinarios iniciales limpios para Diego Alumno
  IF v_client_id IS NOT NULL AND v_trainer_id IS NOT NULL THEN
    INSERT INTO public.client_professional_links (
      client_id, professional_id, discipline, status, invited_by, started_at
    ) VALUES (
      v_client_id, v_trainer_id, 'training', 'active', v_trainer_id, NOW()
    )
    ON CONFLICT (client_id, professional_id, discipline) DO UPDATE
    SET status = 'active', started_at = NOW();

    INSERT INTO public.data_sharing_consents (
      client_id, grantee_professional_id, scope, is_granted, granted_at, revoked_at
    ) VALUES (
      v_client_id, v_trainer_id, 'anthropometry', TRUE, NOW(), NULL
    )
    ON CONFLICT (client_id, grantee_professional_id, scope) DO UPDATE
    SET is_granted = TRUE, granted_at = NOW(), revoked_at = NULL;
  END IF;

  IF v_client_id IS NOT NULL AND v_nutri_id IS NOT NULL THEN
    INSERT INTO public.client_professional_links (
      client_id, professional_id, discipline, status, invited_by, started_at
    ) VALUES (
      v_client_id, v_nutri_id, 'nutrition', 'active', v_nutri_id, NOW()
    )
    ON CONFLICT (client_id, professional_id, discipline) DO UPDATE
    SET status = 'active', started_at = NOW();
  END IF;

  RAISE NOTICE 'Datos demo reiniciados correctamente. Ejercicios globales (RepDB) y alimentos globales preservados.';
END $$;
