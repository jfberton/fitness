export type R2BucketType = 'public' | 'private';

export interface R2PresignOptions {
  key: string;
  method?: 'GET' | 'PUT';
  bucketType?: R2BucketType;
  expiresInSeconds?: number;
}

function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const publicBucket = process.env.R2_BUCKET_PUBLIC ?? 'fitness-public-media';
  const privateBucket = process.env.R2_BUCKET_PRIVATE ?? 'fitness-private-media';
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL ?? '';

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    publicBucket,
    privateBucket,
    publicBaseUrl,
  };
}

export function getPublicR2Url(key: string): string {
  const { publicBaseUrl } = getR2Config();
  const cleanKey = key.replace(/^\/+/, '');
  if (!publicBaseUrl) {
    return `/${cleanKey}`;
  }
  return `${publicBaseUrl.replace(/\/+$/, '')}/${cleanKey}`;
}

export function getExerciseImageUrl(key: string | null): string | null {
  if (!key) return null;
  if (key.startsWith('http://') || key.startsWith('https://')) {
    return key;
  }
  const cleanKey = key.replace(/^\/+/, '');
  const publicBase = process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL;
  if (publicBase) {
    return `${publicBase.replace(/\/+$/, '')}/${cleanKey}`;
  }
  return `/exercises/${cleanKey}`;
}

async function hmacSha256(key: BufferSource, data: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data));
}

async function sha256Hex(data: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

/**
 * Genera una URL firmada AWS SigV4 compatible con Cloudflare R2 (Web Crypto API).
 * Se utiliza para lectura/escritura temporal de archivos privados (Regla #12).
 */
export async function createR2PresignedUrl({
  key,
  method = 'GET',
  bucketType = 'private',
  expiresInSeconds = 300,
}: R2PresignOptions): Promise<string> {
  const cfg = getR2Config();
  if (!cfg.accountId || !cfg.accessKeyId || !cfg.secretAccessKey) {
    throw new Error(
      'Missing R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, or R2_SECRET_ACCESS_KEY environment variables.'
    );
  }

  const bucket = bucketType === 'public' ? cfg.publicBucket : cfg.privateBucket;
  const host = `${cfg.accountId}.r2.cloudflarestorage.com`;
  const cleanKey = key.replace(/^\/+/, '');
  const encodedPath = `/${encodeRfc3986(bucket)}/${cleanKey
    .split('/')
    .map(encodeRfc3986)
    .join('/')}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const queryParams = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${cfg.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(Math.min(Math.max(expiresInSeconds, 60), 604800)),
    'X-Amz-SignedHeaders': 'host',
  });

  const sortedQuery = Array.from(queryParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join('&');

  const canonicalRequest = [
    method,
    encodedPath,
    sortedQuery,
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = await hmacSha256(
    new TextEncoder().encode(`AWS4${cfg.secretAccessKey}`),
    dateStamp
  );
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  const kSigning = await hmacSha256(kService, 'aws4_request');
  const signature = toHex(await hmacSha256(kSigning, stringToSign));

  return `https://${host}${encodedPath}?${sortedQuery}&X-Amz-Signature=${signature}`;
}
