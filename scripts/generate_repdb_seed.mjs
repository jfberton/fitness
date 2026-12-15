import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIR =
  process.env.REPDB_SOURCE_DIR ??
  'D:/Usuarios/JFBertoncini/Documentos/Desarrollo/Trabajos/fitness-assets';
const JSON_PATH = path.join(SOURCE_DIR, 'exercises.json');
const OUT_SQL = path.resolve('supabase/seed_repdb_exercises.sql');
const LOCAL_IMAGES_DEST = path.resolve('public/exercises/flat');
const SOURCE_IMAGES_DIR = path.join(SOURCE_DIR, 'images/flat');

function sqlStr(val) {
  if (val === null || val === undefined || val === '') return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlTextArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return `'{}'::text[]`;
  const items = arr.map((v) => sqlStr(String(v)));
  return `ARRAY[${items.join(', ')}]::text[]`;
}

if (!fs.existsSync(JSON_PATH)) {
  console.error(`No se encontró ${JSON_PATH}`);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const exercises = raw.exercises ?? [];

const lines = [
  '-- ============================================================================',
  '-- seed_repdb_exercises.sql (generado automáticamente desde RepDB Free Tier)',
  '-- Atribución requerida: Exercise data by RepDB (https://repdb.co)',
  `-- Total ejercicios: ${exercises.length}`,
  '-- ============================================================================',
  '',
  'INSERT INTO public.exercises (',
  '  slug, is_global, name, name_en, description, muscle_group, body_part,',
  '  primary_muscles, secondary_muscles, equipment, category, difficulty,',
  '  is_bodyweight, is_unilateral, met, instructions, instructions_list, tips,',
  '  start_image_key, peak_image_key',
  ') VALUES',
];

const values = exercises.map((ex) => {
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
  const startKey = ex.images?.flat?.start ? ex.images.flat.start.replace(/^images\//, '') : null;
  const peakKey = ex.images?.flat?.peak ? ex.images.flat.peak.replace(/^images\//, '') : null;
  const difficulty =
    ex.difficulty === 'beginner' ||
    ex.difficulty === 'intermediate' ||
    ex.difficulty === 'advanced'
      ? ex.difficulty
      : null;

  return `(${[
    sqlStr(ex.id),
    'TRUE',
    sqlStr(nameEs),
    sqlStr(ex.name_en),
    sqlStr(descEs),
    sqlStr(muscleGroup),
    sqlStr(ex.body_part),
    sqlTextArray(primary),
    sqlTextArray(secondary),
    sqlStr(equipment),
    sqlStr(ex.category),
    sqlStr(difficulty),
    ex.is_bodyweight ? 'TRUE' : 'FALSE',
    ex.is_unilateral ? 'TRUE' : 'FALSE',
    typeof ex.met === 'number' ? String(ex.met) : 'NULL',
    sqlStr(instrList.join('\n')),
    sqlTextArray(instrList),
    sqlTextArray(tipsList),
    sqlStr(startKey),
    sqlStr(peakKey),
  ].join(', ')})`;
});

lines.push(values.join(',\n'));
lines.push(
  'ON CONFLICT (slug) DO UPDATE SET',
  '  name = EXCLUDED.name,',
  '  name_en = EXCLUDED.name_en,',
  '  description = EXCLUDED.description,',
  '  muscle_group = EXCLUDED.muscle_group,',
  '  body_part = EXCLUDED.body_part,',
  '  primary_muscles = EXCLUDED.primary_muscles,',
  '  secondary_muscles = EXCLUDED.secondary_muscles,',
  '  equipment = EXCLUDED.equipment,',
  '  category = EXCLUDED.category,',
  '  difficulty = EXCLUDED.difficulty,',
  '  is_bodyweight = EXCLUDED.is_bodyweight,',
  '  is_unilateral = EXCLUDED.is_unilateral,',
  '  met = EXCLUDED.met,',
  '  instructions = EXCLUDED.instructions,',
  '  instructions_list = EXCLUDED.instructions_list,',
  '  tips = EXCLUDED.tips,',
  '  start_image_key = EXCLUDED.start_image_key,',
  '  peak_image_key = EXCLUDED.peak_image_key;',
  ''
);

fs.writeFileSync(OUT_SQL, lines.join('\n'), 'utf8');
console.log(`Generado ${OUT_SQL} con ${exercises.length} ejercicios.`);

// Copiar únicamente images/flat/*.webp (NUNCA premium-samples/) para preview local
if (fs.existsSync(SOURCE_IMAGES_DIR)) {
  fs.mkdirSync(LOCAL_IMAGES_DEST, { recursive: true });
  const files = fs.readdirSync(SOURCE_IMAGES_DIR).filter((f) => f.endsWith('.webp'));
  let copied = 0;
  for (const file of files) {
    const dest = path.join(LOCAL_IMAGES_DEST, file);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(path.join(SOURCE_IMAGES_DIR, file), dest);
      copied++;
    }
  }
  console.log(`Imágenes flat WebP sincronizadas en public/exercises/flat/: ${files.length} (${copied} nuevas).`);
}
