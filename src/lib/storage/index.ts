import { createClient } from '@/lib/supabase/server';
import { createR2PresignedUrl } from './r2';

export { getExerciseImageUrl } from './public-url';

export type StorageProvider = 'supabase' | 'r2';

function hasR2Credentials(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  );
}

function hasSupabaseCredentials(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getStorageProvider(): StorageProvider {
  const explicit = (process.env.STORAGE_PROVIDER ?? '').trim().toLowerCase();
  if (explicit === 'r2') return 'r2';
  if (explicit === 'supabase') return 'supabase';
  return hasR2Credentials() ? 'r2' : 'supabase';
}

export function isPrivateStorageConfigured(): boolean {
  return getStorageProvider() === 'r2' ? hasR2Credentials() : hasSupabaseCredentials();
}

export interface PrivateSignedUrlOptions {
  key: string;
  method?: 'GET' | 'PUT';
  expiresInSeconds?: number;
}

/**
 * Genera una URL firmada temporal para archivos privados (fotos de progreso y avatares).
 * Soporta Supabase Storage (default sin tarjeta) y Cloudflare R2 (escala futura).
 */
export async function createPrivateSignedUrl({
  key,
  method = 'GET',
  expiresInSeconds = 300,
}: PrivateSignedUrlOptions): Promise<string> {
  const cleanKey = key.replace(/^\/+/, '');
  const provider = getStorageProvider();

  if (provider === 'r2') {
    return createR2PresignedUrl({
      key: cleanKey,
      method,
      bucketType: 'private',
      expiresInSeconds,
    });
  }

  const bucket =
    process.env.STORAGE_BUCKET_PRIVATE ??
    process.env.R2_BUCKET_PRIVATE ??
    'fitness-private-media';
  const supabase = await createClient();

  if (method === 'PUT') {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(cleanKey, { upsert: true });

    if (error || !data?.signedUrl) {
      throw new Error(error?.message ?? 'No se pudo generar la URL firmada de carga.');
    }
    return data.signedUrl;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(cleanKey, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? 'No se pudo generar la URL firmada de lectura.');
  }
  return data.signedUrl;
}
