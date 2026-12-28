-- ============================================================================
-- 0008_profile_alias.sql
-- Agrega columna opcional alias / nombre corto en public.profiles.
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS alias TEXT;
