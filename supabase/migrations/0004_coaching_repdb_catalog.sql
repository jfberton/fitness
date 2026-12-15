-- ============================================================================
-- 0004_coaching_repdb_catalog.sql
-- Sprint 1.3: Catálogo enriquecido de ejercicios (RepDB) y ajustes coaching
-- ============================================================================

ALTER TABLE public.exercises
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS body_part TEXT,
  ADD COLUMN IF NOT EXISTS primary_muscles TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS secondary_muscles TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS difficulty TEXT CHECK (
    difficulty IS NULL OR difficulty IN ('beginner', 'intermediate', 'advanced')
  ),
  ADD COLUMN IF NOT EXISTS is_bodyweight BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_unilateral BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS met NUMERIC(4,1),
  ADD COLUMN IF NOT EXISTS instructions_list TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS tips TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS start_image_key TEXT,
  ADD COLUMN IF NOT EXISTS peak_image_key TEXT,
  ADD COLUMN IF NOT EXISTS external_video_url TEXT;

CREATE INDEX IF NOT EXISTS idx_exercises_body_part ON public.exercises(body_part);
CREATE INDEX IF NOT EXISTS idx_exercises_difficulty ON public.exercises(difficulty);
CREATE INDEX IF NOT EXISTS idx_exercises_name_search ON public.exercises(LOWER(name));

-- Permitir actualizar/eliminar evaluaciones físicas propias o creadas por el profesional
CREATE POLICY "physical_assessments_update_own" ON public.physical_assessments
  FOR UPDATE
  USING (auth.uid() = client_id OR auth.uid() = assessed_by)
  WITH CHECK (auth.uid() = client_id OR auth.uid() = assessed_by);

CREATE POLICY "physical_assessments_delete_own" ON public.physical_assessments
  FOR DELETE
  USING (auth.uid() = client_id OR auth.uid() = assessed_by);
