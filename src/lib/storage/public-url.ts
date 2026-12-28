/**
 * Helper client-safe para resolver URLs públicas de imágenes de ejercicios.
 * Prioridad:
 * 1. URL absoluta (http/https).
 * 2. NEXT_PUBLIC_R2_PUBLIC_BASE_URL (si Cloudflare R2 público está configurado).
 * 3. Supabase Storage público (`fitness-public-media`).
 * 4. Ruta local `/exercises/<key>` como fallback.
 */
export function getExerciseImageUrl(key: string | null): string | null {
  if (!key) return null;
  if (key.startsWith('http://') || key.startsWith('https://')) {
    return key;
  }

  const cleanKey = key.replace(/^\/+/, '');
  const r2PublicBase = process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL;
  if (r2PublicBase) {
    return `${r2PublicBase.replace(/\/+$/, '')}/${cleanKey}`;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) {
    const publicBucket =
      process.env.NEXT_PUBLIC_STORAGE_BUCKET_PUBLIC ?? 'fitness-public-media';
    return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${publicBucket}/${cleanKey}`;
  }

  return `/exercises/${cleanKey}`;
}
