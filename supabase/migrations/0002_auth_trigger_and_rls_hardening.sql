-- ============================================================================
-- 0002_auth_trigger_and_rls_hardening.sql
-- Sprint 1.1: Trigger de alta automática, estado de onboarding y hardening RLS
-- ============================================================================

-- 1. Columna de control para flujo de Onboarding Multi-Rol
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Trigger de alta automática de perfil y rol por defecto ('client')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
BEGIN
  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'Usuario'
  );

  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, v_full_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'client')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 3. Endurecer RLS en client_professional_links
DROP POLICY IF EXISTS "cpl_update_involved" ON public.client_professional_links;

-- Solo la parte que NO envió la invitación puede aceptar ('pending' -> 'active') o rechazar ('ended')
CREATE POLICY "cpl_update_respond_pending" ON public.client_professional_links
  FOR UPDATE
  USING (
    (auth.uid() = client_id OR auth.uid() = professional_id)
    AND status = 'pending'
    AND auth.uid() IS DISTINCT FROM invited_by
  )
  WITH CHECK (
    (auth.uid() = client_id OR auth.uid() = professional_id)
    AND status IN ('active', 'ended')
  );

-- Cualquiera de las dos partes puede pausar, finalizar o reactivar un vínculo ya activo/pausado
CREATE POLICY "cpl_update_manage_active" ON public.client_professional_links
  FOR UPDATE
  USING (
    (auth.uid() = client_id OR auth.uid() = professional_id)
    AND status IN ('active', 'paused')
  )
  WITH CHECK (
    (auth.uid() = client_id OR auth.uid() = professional_id)
    AND status IN ('active', 'paused', 'ended')
  );

-- 4. Endurecer RLS en payment_records (Regla #4 y bloqueo de gateway desde cliente)
DROP POLICY IF EXISTS "payment_records_insert_involved" ON public.payment_records;

-- Profesional: solo pagos externos ('cash', 'bank_transfer') en estado 'recorded' o 'completed'
CREATE POLICY "payment_records_insert_professional" ON public.payment_records
  FOR INSERT
  WITH CHECK (
    auth.uid() = professional_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status IN ('recorded', 'completed')
  );

-- Cliente: solo pagos externos ('cash', 'bank_transfer') en estado 'pending' (pendiente de confirmación)
CREATE POLICY "payment_records_insert_client" ON public.payment_records
  FOR INSERT
  WITH CHECK (
    auth.uid() = client_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status = 'pending'
  );
