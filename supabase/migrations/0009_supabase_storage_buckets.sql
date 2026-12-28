-- ============================================================================
-- 0009_supabase_storage_buckets.sql
-- Crea buckets de Supabase Storage (público para ejercicios y privado para fotos
-- de progreso y avatares) con políticas RLS alineadas a las Reglas #12 y #13.
-- ============================================================================

-- 1. Buckets idempotentes
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('fitness-public-media', 'fitness-public-media', TRUE),
  ('fitness-private-media', 'fitness-private-media', FALSE)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

-- 2. Lectura pública para media de ejercicios (fitness-public-media)
DROP POLICY IF EXISTS "storage_public_media_select" ON storage.objects;
CREATE POLICY "storage_public_media_select" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'fitness-public-media');

-- 3. Avatares privados: avatars/<userId>/<filename>
DROP POLICY IF EXISTS "storage_private_avatars_select" ON storage.objects;
CREATE POLICY "storage_private_avatars_select" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'avatars'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid())
      OR public.has_active_link(auth.uid(), (storage.foldername(name))[2]::uuid)
    )
  );

DROP POLICY IF EXISTS "storage_private_avatars_insert" ON storage.objects;
CREATE POLICY "storage_private_avatars_insert" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'avatars'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS "storage_private_avatars_update" ON storage.objects;
CREATE POLICY "storage_private_avatars_update" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'avatars'
    AND (storage.foldername(name))[2] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'avatars'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

DROP POLICY IF EXISTS "storage_private_avatars_delete" ON storage.objects;
CREATE POLICY "storage_private_avatars_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'avatars'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

-- 4. Fotos de progreso privadas: progress/<clientId>/<filename> (Reglas #12 y #13)
DROP POLICY IF EXISTS "storage_private_progress_select" ON storage.objects;
CREATE POLICY "storage_private_progress_select" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'progress'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid(), 'training')
      OR public.has_sharing_consent((storage.foldername(name))[2]::uuid, auth.uid(), 'anthropometry')
    )
  );

DROP POLICY IF EXISTS "storage_private_progress_insert" ON storage.objects;
CREATE POLICY "storage_private_progress_insert" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'progress'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid(), 'training')
    )
  );

DROP POLICY IF EXISTS "storage_private_progress_update" ON storage.objects;
CREATE POLICY "storage_private_progress_update" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'progress'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid(), 'training')
    )
  )
  WITH CHECK (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'progress'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid(), 'training')
    )
  );

DROP POLICY IF EXISTS "storage_private_progress_delete" ON storage.objects;
CREATE POLICY "storage_private_progress_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'fitness-private-media'
    AND (storage.foldername(name))[1] = 'progress'
    AND (storage.foldername(name))[2] ~ '^[0-9a-fA-F-]{36}$'
    AND (
      (storage.foldername(name))[2]::uuid = auth.uid()
      OR public.has_active_link((storage.foldername(name))[2]::uuid, auth.uid(), 'training')
    )
  );
