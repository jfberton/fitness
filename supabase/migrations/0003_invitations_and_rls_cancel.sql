-- ============================================================================
-- 0003_invitations_and_rls_cancel.sql
-- Sprint 1.2: Invitaciones por correo y cancelación de vínculos pendientes
-- ============================================================================

-- 1. Tabla de invitaciones para clientes/pacientes aún no registrados
CREATE TABLE public.professional_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  discipline TEXT NOT NULL CHECK (discipline IN ('training', 'nutrition')),
  invitee_email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'accepted', 'expired', 'cancelled')
  ),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_prof_invitations_prof
  ON public.professional_invitations(professional_id, status);

CREATE INDEX idx_prof_invitations_email
  ON public.professional_invitations(LOWER(invitee_email), status);

CREATE TRIGGER trg_professional_invitations_updated_at
  BEFORE UPDATE ON public.professional_invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.professional_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "prof_invitations_manage_own" ON public.professional_invitations
  FOR ALL
  USING (auth.uid() = professional_id)
  WITH CHECK (auth.uid() = professional_id);

CREATE POLICY "prof_invitations_select_invitee" ON public.professional_invitations
  FOR SELECT
  USING (LOWER(invitee_email) = LOWER(COALESCE(auth.jwt() ->> 'email', '')));

CREATE POLICY "prof_invitations_respond_invitee" ON public.professional_invitations
  FOR UPDATE
  USING (
    LOWER(invitee_email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
    AND status = 'pending'
  )
  WITH CHECK (
    LOWER(invitee_email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
    AND status IN ('accepted', 'cancelled')
  );

-- 2. Política de cancelación en client_professional_links para quien envió la invitación
CREATE POLICY "cpl_update_cancel_pending" ON public.client_professional_links
  FOR UPDATE
  USING (
    auth.uid() = invited_by
    AND status = 'pending'
  )
  WITH CHECK (
    auth.uid() = invited_by
    AND status = 'ended'
  );

-- 3. Funciones RPC seguras para flujo de invitaciones por email y token
CREATE OR REPLACE FUNCTION public.create_client_invitation(
  p_invitee_email TEXT,
  p_discipline TEXT,
  p_token TEXT,
  p_expires_at TIMESTAMPTZ
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prof_id UUID := auth.uid();
  v_clean_email TEXT := LOWER(TRIM(p_invitee_email));
  v_existing_user_id UUID;
  v_link_id UUID;
  v_inv_id UUID;
BEGIN
  IF v_prof_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_discipline NOT IN ('training', 'nutrition') THEN
    RAISE EXCEPTION 'Invalid discipline';
  END IF;

  SELECT id INTO v_existing_user_id
  FROM auth.users
  WHERE LOWER(email) = v_clean_email
  LIMIT 1;

  IF v_existing_user_id IS NOT NULL THEN
    IF v_existing_user_id = v_prof_id THEN
      RAISE EXCEPTION 'Cannot invite yourself';
    END IF;

    INSERT INTO public.client_professional_links (
      client_id,
      professional_id,
      discipline,
      status,
      invited_by
    )
    VALUES (
      v_existing_user_id,
      v_prof_id,
      p_discipline,
      'pending',
      v_prof_id
    )
    ON CONFLICT (client_id, professional_id, discipline)
    DO UPDATE SET
      status = CASE
        WHEN client_professional_links.status IN ('ended', 'paused') THEN 'pending'
        ELSE client_professional_links.status
      END,
      invited_by = v_prof_id,
      ended_at = NULL
    RETURNING id INTO v_link_id;

    RETURN jsonb_build_object(
      'mode', 'direct_link',
      'link_id', v_link_id
    );
  END IF;

  INSERT INTO public.professional_invitations (
    professional_id,
    discipline,
    invitee_email,
    token,
    status,
    expires_at
  )
  VALUES (
    v_prof_id,
    p_discipline,
    v_clean_email,
    p_token,
    'pending',
    p_expires_at
  )
  RETURNING id INTO v_inv_id;

  RETURN jsonb_build_object(
    'mode', 'email_invitation',
    'invitation_id', v_inv_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_invitation_by_token(p_token TEXT)
RETURNS TABLE (
  id UUID,
  professional_id UUID,
  professional_name TEXT,
  discipline TEXT,
  invitee_email TEXT,
  status TEXT,
  expires_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    pi.id,
    pi.professional_id,
    p.full_name AS professional_name,
    pi.discipline,
    pi.invitee_email,
    pi.status,
    pi.expires_at
  FROM public.professional_invitations pi
  JOIN public.profiles p ON p.id = pi.professional_id
  WHERE pi.token = p_token
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.accept_invitation_by_token(p_token TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_inv public.professional_invitations%ROWTYPE;
  v_link_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_inv
  FROM public.professional_invitations
  WHERE token = p_token
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;

  IF v_inv.status <> 'pending' THEN
    RAISE EXCEPTION 'Invitation is no longer pending';
  END IF;

  IF v_inv.expires_at < NOW() THEN
    UPDATE public.professional_invitations
    SET status = 'expired'
    WHERE id = v_inv.id;
    RAISE EXCEPTION 'Invitation expired';
  END IF;

  IF v_inv.professional_id = v_user_id THEN
    RAISE EXCEPTION 'Cannot accept your own invitation';
  END IF;

  INSERT INTO public.client_professional_links (
    client_id,
    professional_id,
    discipline,
    status,
    invited_by,
    started_at
  )
  VALUES (
    v_user_id,
    v_inv.professional_id,
    v_inv.discipline,
    'active',
    v_inv.professional_id,
    NOW()
  )
  ON CONFLICT (client_id, professional_id, discipline)
  DO UPDATE SET
    status = 'active',
    started_at = COALESCE(client_professional_links.started_at, NOW()),
    ended_at = NULL
  RETURNING id INTO v_link_id;

  UPDATE public.professional_invitations
  SET status = 'accepted'
  WHERE id = v_inv.id;

  RETURN v_link_id;
END;
$$;
