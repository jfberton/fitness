import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function getArgValue(prefix) {
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : null;
}

function mapExerciseRow(ex) {
  const nameEs = ex.name_es || ex.name_en || ex.id;
  const descEs = ex.description_es || ex.description_en || null;
  const instrList = Array.isArray(ex.instructions_es)
    ? ex.instructions_es
    : Array.isArray(ex.instructions_en)
      ? ex.instructions_en
      : [];
  const tipsList = Array.isArray(ex.tips_es)
    ? ex.tips_es
    : Array.isArray(ex.tips_en)
      ? ex.tips_en
      : [];
  const primary = Array.isArray(ex.primary_muscles) ? ex.primary_muscles : [];
  const secondary = Array.isArray(ex.secondary_muscles) ? ex.secondary_muscles : [];
  const muscleGroup = ex.body_part || primary[0] || 'full_body';
  const equipment = ex.is_bodyweight ? 'bodyweight' : (ex.tags?.[0] ?? 'gym');
  const startKey = ex.images?.flat?.start
    ? ex.images.flat.start.replace(/^images\//, '')
    : null;
  const peakKey = ex.images?.flat?.peak
    ? ex.images.flat.peak.replace(/^images\//, '')
    : null;
  const difficulty =
    ex.difficulty === 'beginner' ||
    ex.difficulty === 'intermediate' ||
    ex.difficulty === 'advanced'
      ? ex.difficulty
      : null;

  return {
    slug: ex.id,
    is_global: true,
    name: nameEs,
    name_en: ex.name_en ?? null,
    description: descEs,
    muscle_group: muscleGroup,
    body_part: ex.body_part ?? null,
    primary_muscles: primary,
    secondary_muscles: secondary,
    equipment,
    category: ex.category ?? null,
    difficulty,
    is_bodyweight: Boolean(ex.is_bodyweight),
    is_unilateral: Boolean(ex.is_unilateral),
    met: typeof ex.met === 'number' ? ex.met : null,
    instructions: instrList.length > 0 ? instrList.join('\n') : null,
    instructions_list: instrList,
    tips: tipsList,
    start_image_key: startKey,
    peak_image_key: peakKey,
  };
}

async function uploadWithRetry(supabase, bucket, remotePath, buffer, maxRetries = 3) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const { error } = await supabase.storage.from(bucket).upload(remotePath, buffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: true,
    });
    if (!error) return;
    lastError = error;
    if (attempt < maxRetries) {
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

async function main() {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publicBucket =
    process.env.STORAGE_BUCKET_PUBLIC ||
    process.env.NEXT_PUBLIC_STORAGE_BUCKET_PUBLIC ||
    'fitness-public-media';
  const sourceDir =
    getArgValue('--dir=') ||
    process.env.REPDB_SOURCE_DIR ||
    path.resolve('../fitness-assets');

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'Faltan variables en .env.local: NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.'
    );
    process.exit(1);
  }

  const jsonPath = path.join(sourceDir, 'exercises.json');
  if (!fs.existsSync(jsonPath)) {
    console.error(`No se encontró exercises.json en: ${jsonPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const exercises = Array.isArray(raw.exercises) ? raw.exercises : [];
  if (exercises.length === 0) {
    console.error('El archivo exercises.json no contiene ejercicios.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Upsert de ejercicios en lotes de 100
  const BATCH_SIZE = 100;
  let upserted = 0;
  for (let i = 0; i < exercises.length; i += BATCH_SIZE) {
    const chunk = exercises.slice(i, i + BATCH_SIZE).map(mapExerciseRow);
    const { error } = await supabase
      .from('exercises')
      .upsert(chunk, { onConflict: 'slug' });
    if (error) {
      throw new Error(`Error al insertar lote ${i}-${i + chunk.length}: ${error.message}`);
    }
    upserted += chunk.length;
    console.log(`Ejercicios sincronizados: ${upserted}/${exercises.length}`);
  }

  // 2. Subida paralela de imágenes flat/*.webp (excluye estrictamente premium-samples/)
  const flatDir = path.join(sourceDir, 'images', 'flat');
  if (!fs.existsSync(flatDir)) {
    console.warn(`No se encontró ${flatDir}. Se omitió la subida de imágenes.`);
    return;
  }

  const files = fs
    .readdirSync(flatDir)
    .filter((f) => f.toLowerCase().endsWith('.webp') && !f.includes('premium'));

  console.log(
    `Subiendo ${files.length} imágenes WebP al bucket '${publicBucket}' (prefijo flat/)...`
  );

  const CONCURRENCY = 15;
  let uploaded = 0;
  let failed = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < files.length) {
      const idx = cursor++;
      const file = files[idx];
      const fullPath = path.join(flatDir, file);
      const buffer = fs.readFileSync(fullPath);
      try {
        await uploadWithRetry(supabase, publicBucket, `flat/${file}`, buffer);
        uploaded++;
      } catch (err) {
        failed++;
        console.error(`Falló flat/${file}: ${err?.message ?? err}`);
      }
      const done = uploaded + failed;
      if (done % 100 === 0 || done === files.length) {
        console.log(`Progreso imágenes: ${done}/${files.length} (ok: ${uploaded}, error: ${failed})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  console.log(
    `\nListo! Ejercicios: ${upserted} | Imágenes subidas: ${uploaded} | Errores: ${failed}`
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Error fatal en carga RepDB:', err?.message ?? err);
  process.exit(1);
});
