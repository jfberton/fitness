-- ============================================================================
-- 0001_initial_schema.sql
-- Fase 1: Core Gratuito Multidisciplinario (Identity, Coaching, Nutrition, Billing)
-- Compatible con PostgreSQL / Supabase + Row Level Security (RLS)
-- ============================================================================

-- ============================================================================
-- 1. UTILIDADES Y TRIGGERS BASE
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. IDENTIDAD, ROLES Y CONSENTIMIENTOS (bounded context: identity)
-- ============================================================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_r2_key TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'es',
  country_code CHAR(2) NOT NULL DEFAULT 'MX',
  preferred_currency CHAR(3) NOT NULL DEFAULT 'USD',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (
    role IN (
      'admin',
      'trainer',
      'nutritionist',
      'client',
      'guest_instructor',
      'dj_producer',
      'vendor',
      'gym_admin'
    )
  ),
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (
    verification_status IN ('unverified', 'pending', 'verified', 'rejected')
  ),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

CREATE TRIGGER trg_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.professional_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  discipline TEXT NOT NULL CHECK (discipline IN ('trainer', 'nutritionist')),
  license_number TEXT,
  headline TEXT,
  bio TEXT,
  branding_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  accepting_clients BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, discipline)
);

CREATE TRIGGER trg_professional_profiles_updated_at
  BEFORE UPDATE ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.client_professional_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  discipline TEXT NOT NULL CHECK (discipline IN ('training', 'nutrition')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'active', 'paused', 'ended')
  ),
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (client_id <> professional_id),
  UNIQUE (client_id, professional_id, discipline)
);

CREATE INDEX idx_cpl_client ON public.client_professional_links(client_id, status);
CREATE INDEX idx_cpl_professional ON public.client_professional_links(professional_id, status);

CREATE TRIGGER trg_client_professional_links_updated_at
  BEFORE UPDATE ON public.client_professional_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- CRÍTICO (Regla #13): Consentimiento explícito y revocable del cliente para compartir
-- información entre profesionales (ej. entrenador <-> nutriólogo).
CREATE TABLE public.data_sharing_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  grantee_professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scope TEXT NOT NULL CHECK (
    scope IN ('anthropometry', 'workouts', 'nutrition_plans', 'clinical_notes')
  ),
  is_granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (client_id <> grantee_professional_id),
  UNIQUE (client_id, grantee_professional_id, scope)
);

CREATE INDEX idx_dsc_lookup
  ON public.data_sharing_consents(client_id, grantee_professional_id, scope)
  WHERE is_granted = TRUE AND revoked_at IS NULL;

CREATE TRIGGER trg_data_sharing_consents_updated_at
  BEFORE UPDATE ON public.data_sharing_consents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 3. FUNCIONES HELPER PARA RLS (SECURITY DEFINER)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.has_active_link(
  p_client_id UUID,
  p_professional_id UUID,
  p_discipline TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.client_professional_links cpl
    WHERE cpl.client_id = p_client_id
      AND cpl.professional_id = p_professional_id
      AND cpl.status = 'active'
      AND (p_discipline IS NULL OR cpl.discipline = p_discipline)
  );
$$;

CREATE OR REPLACE FUNCTION public.has_sharing_consent(
  p_client_id UUID,
  p_professional_id UUID,
  p_scope TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.client_professional_links cpl
    JOIN public.data_sharing_consents dsc
      ON dsc.client_id = cpl.client_id
     AND dsc.grantee_professional_id = cpl.professional_id
    WHERE cpl.client_id = p_client_id
      AND cpl.professional_id = p_professional_id
      AND cpl.status = 'active'
      AND dsc.scope = p_scope
      AND dsc.is_granted = TRUE
      AND dsc.revoked_at IS NULL
  );
$$;

-- ============================================================================
-- 4. DOMINIO ENTRENAMIENTO (bounded context: coaching)
-- ============================================================================

CREATE TABLE public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_global BOOLEAN NOT NULL DEFAULT FALSE,
  name TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  equipment TEXT,
  instructions TEXT,
  media_r2_key TEXT,
  sketch_svg_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_exercises_muscle ON public.exercises(muscle_group);
CREATE INDEX idx_exercises_global ON public.exercises(is_global) WHERE is_global = TRUE;

CREATE TRIGGER trg_exercises_updated_at
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.workout_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  duration_weeks INTEGER CHECK (duration_weeks IS NULL OR duration_weeks > 0),
  is_template BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_workout_programs_updated_at
  BEFORE UPDATE ON public.workout_programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.workout_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.workout_programs(id) ON DELETE SET NULL,
  trainer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  day_of_week SMALLINT CHECK (day_of_week IS NULL OR (day_of_week BETWEEN 1 AND 7)),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workout_routines_client ON public.workout_routines(client_id);

CREATE TRIGGER trg_workout_routines_updated_at
  BEFORE UPDATE ON public.workout_routines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.routine_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  routine_id UUID NOT NULL REFERENCES public.workout_routines(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE RESTRICT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  target_sets INTEGER NOT NULL CHECK (target_sets > 0),
  target_reps TEXT NOT NULL,
  rest_seconds INTEGER CHECK (rest_seconds IS NULL OR rest_seconds >= 0),
  target_rir SMALLINT CHECK (target_rir IS NULL OR (target_rir BETWEEN 0 AND 10)),
  target_rpe NUMERIC(3,1) CHECK (target_rpe IS NULL OR (target_rpe BETWEEN 1 AND 10)),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_routine_exercises_routine ON public.routine_exercises(routine_id, sort_order);

CREATE TABLE public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  routine_id UUID REFERENCES public.workout_routines(id) ON DELETE SET NULL,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes >= 0),
  logged_sets JSONB NOT NULL DEFAULT '[]'::jsonb,
  perceived_rpe NUMERIC(3,1) CHECK (perceived_rpe IS NULL OR (perceived_rpe BETWEEN 1 AND 10)),
  client_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workout_sessions_client ON public.workout_sessions(client_id, performed_at DESC);

CREATE TRIGGER trg_workout_sessions_updated_at
  BEFORE UPDATE ON public.workout_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.physical_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assessed_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assessed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,2) CHECK (weight_kg IS NULL OR weight_kg > 0),
  body_fat_pct NUMERIC(4,2) CHECK (body_fat_pct IS NULL OR (body_fat_pct BETWEEN 0 AND 100)),
  measurements_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  progress_photo_r2_keys TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_physical_assessments_client ON public.physical_assessments(client_id, assessed_at DESC);

CREATE TRIGGER trg_physical_assessments_updated_at
  BEFORE UPDATE ON public.physical_assessments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. DOMINIO NUTRICIÓN (bounded context: nutrition)
-- ============================================================================

CREATE TABLE public.foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_global BOOLEAN NOT NULL DEFAULT FALSE,
  name TEXT NOT NULL,
  equivalent_group TEXT,
  serving_size_g NUMERIC(8,2) NOT NULL CHECK (serving_size_g > 0),
  calories_kcal NUMERIC(8,2) NOT NULL CHECK (calories_kcal >= 0),
  protein_g NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (protein_g >= 0),
  carbs_g NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (carbs_g >= 0),
  fat_g NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (fat_g >= 0),
  fiber_g NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (fiber_g >= 0),
  micronutrients_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_foods_updated_at
  BEFORE UPDATE ON public.foods
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_global BOOLEAN NOT NULL DEFAULT FALSE,
  title TEXT NOT NULL,
  instructions TEXT,
  ingredients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_r2_key TEXT,
  prep_minutes INTEGER CHECK (prep_minutes IS NULL OR prep_minutes >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_recipes_updated_at
  BEFORE UPDATE ON public.recipes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.nutrition_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nutritionist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  daily_calories_target INTEGER CHECK (daily_calories_target IS NULL OR daily_calories_target > 0),
  macros_target_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nutrition_plans_client ON public.nutrition_plans(client_id, is_active);

CREATE TRIGGER trg_nutrition_plans_updated_at
  BEFORE UPDATE ON public.nutrition_plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.nutrition_plan_meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.nutrition_plans(id) ON DELETE CASCADE,
  meal_slot TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  food_id UUID REFERENCES public.foods(id) ON DELETE SET NULL,
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE SET NULL,
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit TEXT NOT NULL DEFAULT 'portion',
  notes TEXT,
  CHECK (food_id IS NOT NULL OR recipe_id IS NOT NULL),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_npm_plan ON public.nutrition_plan_meals(plan_id, sort_order);

CREATE TABLE public.nutrition_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.nutrition_plans(id) ON DELETE SET NULL,
  logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
  adherence_score SMALLINT CHECK (adherence_score IS NULL OR (adherence_score BETWEEN 1 AND 5)),
  water_ml INTEGER CHECK (water_ml IS NULL OR water_ml >= 0),
  habits_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (client_id, logged_date)
);

CREATE TRIGGER trg_nutrition_logs_updated_at
  BEFORE UPDATE ON public.nutrition_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.nutritional_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  nutritionist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assessed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  anthropometry_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  dietary_history TEXT,
  clinical_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nutritional_assessments_client ON public.nutritional_assessments(client_id, assessed_at DESC);

CREATE TRIGGER trg_nutritional_assessments_updated_at
  BEFORE UPDATE ON public.nutritional_assessments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 6. DOMINIO FINANCIERO CORE + LEDGER (bounded context: billing)
-- ============================================================================

CREATE TABLE public.professional_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  discipline TEXT NOT NULL CHECK (discipline IN ('training', 'nutrition')),
  title TEXT NOT NULL,
  description TEXT,
  price_minor_units BIGINT NOT NULL CHECK (price_minor_units >= 0),
  currency_code CHAR(3) NOT NULL DEFAULT 'USD',
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (
    billing_cycle IN ('one_time', 'weekly', 'monthly', 'package')
  ),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_professional_services_updated_at
  BEFORE UPDATE ON public.professional_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Regla #4: Pagos externos (efectivo/transferencia) SIEMPRE tienen platform_fee_minor = 0.
CREATE TABLE public.payment_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  service_id UUID REFERENCES public.professional_services(id) ON DELETE SET NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'bank_transfer', 'gateway')),
  status TEXT NOT NULL DEFAULT 'recorded' CHECK (
    status IN ('pending', 'recorded', 'completed', 'failed', 'refunded')
  ),
  currency_code CHAR(3) NOT NULL,
  amount_minor_units BIGINT NOT NULL CHECK (amount_minor_units >= 0),
  platform_fee_minor BIGINT NOT NULL DEFAULT 0 CHECK (platform_fee_minor >= 0),
  net_amount_minor BIGINT NOT NULL CHECK (net_amount_minor >= 0),
  idempotency_key TEXT NOT NULL UNIQUE,
  external_reference TEXT,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (payment_method IN ('cash', 'bank_transfer') AND platform_fee_minor = 0)
    OR payment_method = 'gateway'
  ),
  CHECK (net_amount_minor = amount_minor_units - platform_fee_minor)
);

CREATE INDEX idx_payment_records_prof ON public.payment_records(professional_id, paid_at DESC);
CREATE INDEX idx_payment_records_client ON public.payment_records(client_id, paid_at DESC);

CREATE TRIGGER trg_payment_records_updated_at
  BEFORE UPDATE ON public.payment_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Libro mayor preparado para Fase 2/3 (revenue share, comisiones configurables, reembolsos)
CREATE TABLE public.ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_record_id UUID REFERENCES public.payment_records(id) ON DELETE RESTRICT,
  account_owner_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  account_type TEXT NOT NULL CHECK (
    account_type IN ('professional_receivable', 'platform_fee', 'creator_share', 'refund_liability')
  ),
  entry_direction TEXT NOT NULL CHECK (entry_direction IN ('debit', 'credit')),
  currency_code CHAR(3) NOT NULL,
  amount_minor_units BIGINT NOT NULL CHECK (amount_minor_units >= 0),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ledger_owner ON public.ledger_entries(account_owner_id, created_at DESC);

-- ============================================================================
-- 7. ACTIVACIÓN DE ROW LEVEL SECURITY (RLS) Y POLÍTICAS
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_professional_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_sharing_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.physical_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_plan_meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutritional_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_entries ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_select_self_or_linked" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id
    OR public.has_active_link(id, auth.uid())
    OR public.has_active_link(auth.uid(), id)
  );
CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- USER_ROLES
CREATE POLICY "user_roles_select_own" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_roles_insert_self_non_admin" ON public.user_roles
  FOR INSERT WITH CHECK (auth.uid() = user_id AND role <> 'admin');

-- PROFESSIONAL_PROFILES
CREATE POLICY "prof_profiles_select_authenticated" ON public.professional_profiles
  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "prof_profiles_manage_own" ON public.professional_profiles
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- CLIENT_PROFESSIONAL_LINKS
CREATE POLICY "cpl_select_involved" ON public.client_professional_links
  FOR SELECT USING (auth.uid() = client_id OR auth.uid() = professional_id);
CREATE POLICY "cpl_insert_involved" ON public.client_professional_links
  FOR INSERT WITH CHECK (auth.uid() = client_id OR auth.uid() = professional_id);
CREATE POLICY "cpl_update_involved" ON public.client_professional_links
  FOR UPDATE USING (auth.uid() = client_id OR auth.uid() = professional_id);

-- DATA_SHARING_CONSENTS (solo el cliente otorga/revoca; profesional receptor puede leer su estado)
CREATE POLICY "dsc_select_involved" ON public.data_sharing_consents
  FOR SELECT USING (auth.uid() = client_id OR auth.uid() = grantee_professional_id);
CREATE POLICY "dsc_manage_by_client" ON public.data_sharing_consents
  FOR ALL USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

-- EXERCISES
CREATE POLICY "exercises_select_global_or_own" ON public.exercises
  FOR SELECT TO authenticated USING (is_global = TRUE OR created_by = auth.uid());
CREATE POLICY "exercises_manage_own" ON public.exercises
  FOR ALL USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

-- WORKOUT_PROGRAMS & ROUTINES (con consentimiento Regla #13 para otros profesionales)
CREATE POLICY "programs_select_authorized" ON public.workout_programs
  FOR SELECT USING (
    auth.uid() = trainer_id
    OR auth.uid() = client_id
    OR (client_id IS NOT NULL AND public.has_sharing_consent(client_id, auth.uid(), 'workouts'))
  );
CREATE POLICY "programs_manage_trainer" ON public.workout_programs
  FOR ALL USING (auth.uid() = trainer_id) WITH CHECK (auth.uid() = trainer_id);

CREATE POLICY "routines_select_authorized" ON public.workout_routines
  FOR SELECT USING (
    auth.uid() = trainer_id
    OR auth.uid() = client_id
    OR (client_id IS NOT NULL AND public.has_sharing_consent(client_id, auth.uid(), 'workouts'))
  );
CREATE POLICY "routines_manage_trainer" ON public.workout_routines
  FOR ALL USING (auth.uid() = trainer_id) WITH CHECK (auth.uid() = trainer_id);

CREATE POLICY "routine_exercises_select_via_routine" ON public.routine_exercises
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.workout_routines wr
      WHERE wr.id = routine_id
        AND (
          wr.trainer_id = auth.uid()
          OR wr.client_id = auth.uid()
          OR (wr.client_id IS NOT NULL AND public.has_sharing_consent(wr.client_id, auth.uid(), 'workouts'))
        )
    )
  );
CREATE POLICY "routine_exercises_manage_trainer" ON public.routine_exercises
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workout_routines wr
      WHERE wr.id = routine_id AND wr.trainer_id = auth.uid()
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workout_routines wr
      WHERE wr.id = routine_id AND wr.trainer_id = auth.uid()
    )
  );

-- WORKOUT_SESSIONS
CREATE POLICY "workout_sessions_select_authorized" ON public.workout_sessions
  FOR SELECT USING (
    auth.uid() = client_id
    OR public.has_active_link(client_id, auth.uid(), 'training')
    OR public.has_sharing_consent(client_id, auth.uid(), 'workouts')
  );
CREATE POLICY "workout_sessions_manage_client" ON public.workout_sessions
  FOR ALL USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

-- PHYSICAL_ASSESSMENTS (Regla #12 y #13)
CREATE POLICY "physical_assessments_select_authorized" ON public.physical_assessments
  FOR SELECT USING (
    auth.uid() = client_id
    OR auth.uid() = assessed_by
    OR public.has_sharing_consent(client_id, auth.uid(), 'anthropometry')
  );
CREATE POLICY "physical_assessments_insert_authorized" ON public.physical_assessments
  FOR INSERT WITH CHECK (
    auth.uid() = client_id
    OR (auth.uid() = assessed_by AND public.has_active_link(client_id, auth.uid()))
  );

-- FOODS & RECIPES
CREATE POLICY "foods_select_global_or_own" ON public.foods
  FOR SELECT TO authenticated USING (is_global = TRUE OR created_by = auth.uid());
CREATE POLICY "foods_manage_own" ON public.foods
  FOR ALL USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

CREATE POLICY "recipes_select_global_or_own" ON public.recipes
  FOR SELECT TO authenticated USING (is_global = TRUE OR created_by = auth.uid());
CREATE POLICY "recipes_manage_own" ON public.recipes
  FOR ALL USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

-- NUTRITION_PLANS & MEALS (con consentimiento Regla #13)
CREATE POLICY "nutrition_plans_select_authorized" ON public.nutrition_plans
  FOR SELECT USING (
    auth.uid() = nutritionist_id
    OR auth.uid() = client_id
    OR public.has_sharing_consent(client_id, auth.uid(), 'nutrition_plans')
  );
CREATE POLICY "nutrition_plans_manage_nutritionist" ON public.nutrition_plans
  FOR ALL USING (auth.uid() = nutritionist_id) WITH CHECK (auth.uid() = nutritionist_id);

CREATE POLICY "npm_select_via_plan" ON public.nutrition_plan_meals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.nutrition_plans np
      WHERE np.id = plan_id
        AND (
          np.nutritionist_id = auth.uid()
          OR np.client_id = auth.uid()
          OR public.has_sharing_consent(np.client_id, auth.uid(), 'nutrition_plans')
        )
    )
  );
CREATE POLICY "npm_manage_nutritionist" ON public.nutrition_plan_meals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.nutrition_plans np
      WHERE np.id = plan_id AND np.nutritionist_id = auth.uid()
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.nutrition_plans np
      WHERE np.id = plan_id AND np.nutritionist_id = auth.uid()
    )
  );

-- NUTRITION_LOGS & NUTRITIONAL_ASSESSMENTS
CREATE POLICY "nutrition_logs_select_authorized" ON public.nutrition_logs
  FOR SELECT USING (
    auth.uid() = client_id
    OR public.has_active_link(client_id, auth.uid(), 'nutrition')
    OR public.has_sharing_consent(client_id, auth.uid(), 'nutrition_plans')
  );
CREATE POLICY "nutrition_logs_manage_client" ON public.nutrition_logs
  FOR ALL USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

CREATE POLICY "nutritional_assessments_select_authorized" ON public.nutritional_assessments
  FOR SELECT USING (
    auth.uid() = client_id
    OR auth.uid() = nutritionist_id
    OR public.has_sharing_consent(client_id, auth.uid(), 'clinical_notes')
  );
CREATE POLICY "nutritional_assessments_manage_nutritionist" ON public.nutritional_assessments
  FOR ALL USING (
    auth.uid() = nutritionist_id
    AND public.has_active_link(client_id, auth.uid(), 'nutrition')
  ) WITH CHECK (
    auth.uid() = nutritionist_id
    AND public.has_active_link(client_id, auth.uid(), 'nutrition')
  );

-- BILLING: SERVICES, PAYMENTS, LEDGER
CREATE POLICY "services_select_authenticated" ON public.professional_services
  FOR SELECT TO authenticated USING (is_active = TRUE OR auth.uid() = professional_id);
CREATE POLICY "services_manage_own" ON public.professional_services
  FOR ALL USING (auth.uid() = professional_id) WITH CHECK (auth.uid() = professional_id);

CREATE POLICY "payment_records_select_involved" ON public.payment_records
  FOR SELECT USING (auth.uid() = client_id OR auth.uid() = professional_id);
CREATE POLICY "payment_records_insert_involved" ON public.payment_records
  FOR INSERT WITH CHECK (auth.uid() = client_id OR auth.uid() = professional_id);

CREATE POLICY "ledger_entries_select_owner" ON public.ledger_entries
  FOR SELECT USING (auth.uid() = account_owner_id);
