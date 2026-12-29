# 00. Bitácora del Proyecto

Registro cronológico de avances, decisiones y estado de cada sprint.

## Plantilla de Entrada

| Campo | Descripción |
| :--- | :--- |
| **Entrada / Fecha** | `#XXX` — `YYYY-MM-DD` |
| **Sprint** | Fase y Sprint correspondiente en `docs/04_ROADMAP.md` |
| **Resumen técnico** | Qué se implementó, validaciones ejecutadas (`tsc`, `build`, SQL) |
| **Archivos creados/modificados** | Lista de rutas afectadas |
| **Mensaje de commit sugerido** | Formato Conventional Commits |
| **Bloqueos / Pendientes** | Siguiente paso o impedimento |

---

## Entrada #001 — 2026-12-09 (Inicialización de arquitectura y documentación)

- **Fecha:** 2026-12-09
- **Sprint:** Fase 1 — Sprint 1.0 (Setup proyecto, docs, `AGENTS.md` y esquema SQL inicial)
- **Resumen técnico:**
  - Inicializada la base del proyecto con Next.js (App Router, TypeScript, Tailwind CSS) y clientes de Supabase (`@supabase/supabase-js`, `@supabase/ssr`) en `src/lib/supabase/`, preparada para despliegue en Cloudflare Pages (`wrangler.toml`, `.env.example`).
  - Creados los *bounded contexts* iniciales vacíos en `src/modules/` (`identity`, `coaching`, `nutrition`, `billing`, `channels`, `marketplace`).
  - Redactadas las reglas operativas permanentes en `AGENTS.md` y la documentación completa en `/docs` (Visión y 14 Reglas No Negociables, Arquitectura, Diseño de Base de Datos, Roadmap Vivo y ADRs 001–003).
  - Creado y validado sintácticamente con el parser oficial de PostgreSQL (`pgsql-parser`, 116 sentencias válidas) el borrador inicial `supabase/migrations/0001_initial_schema.sql` con RLS habilitado en todas las tablas, matriz de consentimientos (`data_sharing_consents`, Regla #13) y `CHECK` de comisión 0 en pagos externos (Regla #4).
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas sin errores.
- **Archivos creados/modificados:**
  - `AGENTS.md`
  - `.env.example`, `wrangler.toml`, `package.json`, `package-lock.json`
  - `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`
  - `src/modules/identity/index.ts`, `src/modules/coaching/index.ts`, `src/modules/nutrition/index.ts`, `src/modules/billing/index.ts`, `src/modules/channels/index.ts`, `src/modules/marketplace/index.ts`
  - `docs/00_BITACORA.md`, `docs/01_VISION_Y_REGLAS.md`, `docs/02_ARQUITECTURA.md`, `docs/03_BASE_DE_DATOS.md`, `docs/04_ROADMAP.md`
  - `docs/adr/ADR-001-stack-y-costos-cero.md`, `docs/adr/ADR-002-identidad-multirrol-y-consentimiento.md`, `docs/adr/ADR-003-motor-financiero-y-pagos-externos.md`
  - `supabase/migrations/0001_initial_schema.sql`
- **Mensaje de commit sugerido:** `chore(init): initialize Next.js + Supabase foundation, docs, ADRs and phase 1 SQL schema`
- **Bloqueos / Pendientes:** Ninguno. Listo para iniciar Sprint 1.1 (Auth, Onboarding Multi-Rol y Layout Base).

---

## Entrada #002 — 2026-12-10 (Sprint 1.1: Hardening RLS, Auth, Onboarding Multi-Rol y Layout Dual)

- **Fecha:** 2026-12-10
- **Sprint:** Fase 1 — Sprint 1.1 (Hardening RLS + Auth, Onboarding Multi-Rol y Layout Dual)
- **Resumen técnico:**
  - Creada y validada sintácticamente con `pgsql-parser` (10 sentencias válidas) la migración `supabase/migrations/0002_auth_trigger_and_rls_hardening.sql`: trigger `handle_new_user()` (`SECURITY DEFINER`) para alta automática en `profiles` + rol `'client'`, columna `onboarding_completed`, endurecimiento RLS en `client_professional_links` (solo quien no invitó acepta `'pending' -> 'active'`) y en `payment_records` (profesional registra externos `'recorded'/'completed'`, cliente solo `'pending'`, bloqueado `'gateway'` desde cliente).
  - Implementada autenticación completa con Supabase SSR (`src/middleware.ts`, `/login`, `/register`, `/forgot-password`, `/auth/callback`) y diccionario i18n base en español (`src/lib/i18n/es.ts`).
  - Implementado Onboarding Multi-Rol (`/onboarding`) permitiendo elegir simultáneamente `client`, `trainer` y/o `nutritionist` con creación de `professional_profiles` sin exigir tarjeta ni suscripción (Reglas #1, #2 y #10).
  - Construido Layout Dual (`/app/*`) con `AppShell` y **Selector de Contexto Activo**: Dashboard Profesional (sidebar colapsable) vs App Alumno/Paciente (mobile-first con navegación inferior fija) y estética *sketch* (`SketchIllustrations.tsx`).
  - Implementada capa abstracta `EmailService` (`ConsoleEmailProvider`, `ResendEmailProvider`, `BrevoEmailProvider`) y cliente base Cloudflare R2 con URLs firmadas AWS SigV4 (`src/lib/storage/r2.ts`).
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas con 0 errores.
- **Archivos creados/modificados:**
  - `supabase/migrations/0002_auth_trigger_and_rls_hardening.sql`
  - `src/middleware.ts`, `src/lib/i18n/es.ts`
  - `src/lib/email/types.ts`, `src/lib/email/index.ts`, `src/lib/email/providers/console.ts`, `src/lib/email/providers/resend.ts`, `src/lib/email/providers/brevo.ts`
  - `src/lib/storage/r2.ts`
  - `src/modules/identity/types.ts`, `src/modules/identity/queries.ts`, `src/modules/identity/actions.ts`, `src/modules/identity/index.ts`
  - `src/components/sketch/SketchIllustrations.tsx`, `src/components/auth/AuthFormShell.tsx`, `src/components/onboarding/OnboardingForm.tsx`, `src/components/layout/AppShell.tsx`
  - `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/app/(auth)/forgot-password/page.tsx`, `src/app/onboarding/page.tsx`, `src/app/app/layout.tsx`, `src/app/app/page.tsx`, `src/app/app/[...slug]/page.tsx`
  - `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.1): add RLS hardening migration, Supabase auth, multi-role onboarding, dual sketch layout, email & R2 base`
- **Bloqueos / Pendientes:** Ninguno. Listo para iniciar Sprint 1.2 (Gestión de Clientes/Pacientes, Invitaciones y Motor de Consentimientos Compartidos).

---

## Entrada #003 — 2026-12-10 (Sprint 1.2: Cartera, Invitaciones y Motor de Consentimientos — Regla #13)

- **Fecha:** 2026-12-10
- **Sprint:** Fase 1 — Sprint 1.2 (Gestión de Clientes/Pacientes, Invitaciones y Consentimientos)
- **Resumen técnico:**
  - Creada y validada sintácticamente con `pgsql-parser` (12 sentencias válidas) la migración `supabase/migrations/0003_invitations_and_rls_cancel.sql`: tabla `professional_invitations` con RLS estricto, política `cpl_update_cancel_pending` para que `invited_by` pueda cancelar solicitudes pendientes, y RPCs `SECURITY DEFINER` (`create_client_invitation`, `get_invitation_by_token`, `accept_invitation_by_token`).
  - Implementado el flujo completo de invitaciones por correo (`EmailService` + `/app/invite/[token]`, preservación de `?invite=[token]` en `/register` y `/login` vía `src/middleware.ts`).
  - Construidos los paneles de cartera para profesionales en `/app/trainer/clients` y `/app/nutritionist/patients` (`ProfessionalPortfolioPanel.tsx`) con pestañas Activos/Pendientes/Pausados-Finalizados, buscador, modal de invitación, acciones rápidas e indicadores discretos de consentimientos recibidos.
  - Construido el motor de privacidad y consentimientos del alumno/paciente en `/app/client/privacy` (`ClientPrivacyPanel.tsx`) con bandeja de invitaciones pendientes, gestión de vínculos activos y matriz de 4 switches granulares (`anthropometry`, `workouts`, `nutrition_plans`, `clinical_notes`) con revocación inmediata en RLS.
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas con 0 errores (15 rutas generadas).
- **Archivos creados/modificados:**
  - `supabase/migrations/0003_invitations_and_rls_cancel.sql`
  - `src/lib/i18n/es.ts`, `src/middleware.ts`
  - `src/modules/identity/types.ts`, `src/modules/identity/actions.ts`, `src/modules/identity/links-queries.ts`, `src/modules/identity/links-actions.ts`, `src/modules/identity/index.ts`
  - `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`
  - `src/components/identity/ProfessionalPortfolioPanel.tsx`, `src/components/identity/ClientPrivacyPanel.tsx`, `src/components/identity/AcceptInviteCard.tsx`
  - `src/app/app/trainer/clients/page.tsx`, `src/app/app/nutritionist/patients/page.tsx`, `src/app/app/client/privacy/page.tsx`, `src/app/app/invite/[token]/page.tsx`
  - `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.2): add invitations flow, trainer/nutritionist portfolio panels, and Rule #13 consent matrix`
- **Bloqueos / Pendientes:** Ninguno. Listo para iniciar Sprint 1.3 (Módulo Entrenadores `coaching`).

---

## Entrada #004 — 2026-12-14 (Sprint 1.3: Módulo Entrenadores `coaching` + Catálogo RepDB)

- **Fecha:** 2026-12-14
- **Sprint:** Fase 1 — Sprint 1.3 (Módulo Entrenadores `coaching`)
- **Resumen técnico:**
  - Creada y validada con `pgsql-parser` (6 sentencias válidas) la migración `supabase/migrations/0004_coaching_repdb_catalog.sql`: enriquecimiento de `public.exercises` (`slug`, `body_part`, `primary_muscles`, `secondary_muscles`, `difficulty`, `category`, `is_bodyweight`, `is_unilateral`, `met`, `instructions_list`, `tips`, `start_image_key`, `peak_image_key`, `external_video_url`) y políticas `UPDATE`/`DELETE` en `physical_assessments`.
  - Creado script `scripts/generate_repdb_seed.mjs` respetando la licencia RepDB Free Tier v1.0 (excluyendo `premium-samples/`, sin commitear el dataset ni `.webp` en Git mediante `.gitignore`, e incluyendo atribución visible `Exercise data by RepDB (repdb.co)`). Generado `supabase/seed_repdb_exercises.sql` (708 ejercicios validados con `pgsql-parser`) y sincronizadas 1,231 imágenes `flat/*.webp` en `public/exercises/flat/`.
  - Implementado helper `getExerciseImageUrl()` y endpoint `POST /api/storage/presign` para URLs firmadas privadas en Cloudflare R2 (Regla #12 y #13).
  - Implementado módulo completo `src/modules/coaching/` (`types.ts`, `queries.ts`, `actions.ts`, `index.ts`) con CRUD de ejercicios propios, programas/rutinas, ejecución de sesiones (`logged_sets` JSONB) y evaluaciones físicas.
  - Construidas las interfaces UI con visor animado `ExerciseAnimator.tsx` (`start` <-> `peak` en loop): `/app/trainer/exercises`, `/app/trainer/routines`, `/app/trainer/assessments` y `/app/client/training` (mobile-first).
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas con 0 errores (20 rutas generadas).
- **Archivos creados/modificados:**
  - `supabase/migrations/0004_coaching_repdb_catalog.sql`, `scripts/generate_repdb_seed.mjs`, `.gitignore`
  - `src/lib/storage/r2.ts`, `src/app/api/storage/presign/route.ts`, `src/lib/i18n/es.ts`
  - `src/modules/coaching/types.ts`, `src/modules/coaching/queries.ts`, `src/modules/coaching/actions.ts`, `src/modules/coaching/index.ts`
  - `src/components/coaching/ExerciseAnimator.tsx`, `src/components/coaching/ExerciseLibraryPanel.tsx`, `src/components/coaching/RoutineBuilderPanel.tsx`, `src/components/coaching/AssessmentsPanel.tsx`, `src/components/coaching/ClientTrainingPanel.tsx`
  - `src/app/app/trainer/exercises/page.tsx`, `src/app/app/trainer/routines/page.tsx`, `src/app/app/trainer/assessments/page.tsx`, `src/app/app/client/training/page.tsx`
  - `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.3): add coaching module, RepDB 708-exercise catalog, routine builder, client logger and assessments`
- **Bloqueos / Pendientes:** Ejecutar `0004_coaching_repdb_catalog.sql` y `seed_repdb_exercises.sql` en Supabase SQL Editor. Listo para iniciar Sprint 1.4 (Módulo Nutriólogos `nutrition`).

---

## Entrada #005 — 2026-12-15 (Sprint 1.4: Módulo Nutriólogos `nutrition` + Fix Atribución RepDB)

- **Fecha:** 2026-12-15
- **Sprint:** Fase 1 — Sprint 1.4 (Módulo Nutriólogos `nutrition` + Fix Atribución RepDB)
- **Resumen técnico:**
  - Agregada la atribución requerida `Exercise data by RepDB (repdb.co)` en la vista del alumno (`ClientTrainingPanel.tsx`).
  - Creada y validada con `pgsql-parser` (12 sentencias válidas) la migración `supabase/migrations/0005_nutrition_seed_and_rls.sql`: endurecimiento RLS en `foods`, `recipes` (prohibida edición de globales) y `nutrition_plans` (requiere vínculo activo `'nutrition'`), más catálogo global inicial de **60 alimentos en español** distribuidos en 6 grupos equivalentes (`proteina_magra`, `cereal_sin_grasa`, `grasa_saludable`, `verdura`, `fruta`, `lacteo`).
  - Implementado módulo completo `src/modules/nutrition/` (`types.ts`, `utils.ts`, `queries.ts`, `actions.ts`, `index.ts`) con cálculo en vivo de macros, sugerencia por equivalentes (`findEquivalentFoods`), generador automático de lista de súper para 1 o 7 días (`generateGroceryList`), registro diario de adherencia (`nutrition_logs`) y evaluaciones nutricionales (`nutritional_assessments`).
  - Actualizada la navegación en `src/lib/i18n/es.ts` (consumida por `AppShell.tsx`) y construidas las 4 vistas reales eliminando los placeholders de nutrición: `/app/nutritionist/foods`, `/app/nutritionist/plans`, `/app/nutritionist/assessments` y `/app/client/nutrition` (mobile-first).
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas con 0 errores (24 rutas generadas).
- **Archivos creados/modificados:**
  - `supabase/migrations/0005_nutrition_seed_and_rls.sql`
  - `src/components/coaching/ClientTrainingPanel.tsx`, `src/lib/i18n/es.ts`
  - `src/modules/nutrition/types.ts`, `src/modules/nutrition/utils.ts`, `src/modules/nutrition/queries.ts`, `src/modules/nutrition/actions.ts`, `src/modules/nutrition/index.ts`
  - `src/components/nutrition/FoodLibraryPanel.tsx`, `src/components/nutrition/NutritionPlanBuilderPanel.tsx`, `src/components/nutrition/NutritionalAssessmentsPanel.tsx`, `src/components/nutrition/ClientNutritionPanel.tsx`
  - `src/app/app/nutritionist/foods/page.tsx`, `src/app/app/nutritionist/plans/page.tsx`, `src/app/app/nutritionist/assessments/page.tsx`, `src/app/app/client/nutrition/page.tsx`
  - `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.4): add nutrition module, 60-food Spanish seed, meal builder, grocery list, client logger and RepDB credit fix`
- **Bloqueos / Pendientes:** Ejecutar `0005_nutrition_seed_and_rls.sql` en Supabase SQL Editor. Listo para iniciar Sprint 1.5 (Vista Multidisciplinaria + Pagos Externos 0% Comisión).

---

## Entrada #006 — 2026-12-15 (Sprint 1.5: Vista Multidisciplinaria 360° + Servicios y Pagos Externos 0% Comisión)

- **Fecha:** 2026-12-15
- **Sprint:** Fase 1 — Sprint 1.5 (Vista Multidisciplinaria + Pagos Externos 0% Comisión)
- **Resumen técnico:**
  - Creada y validada con `pgsql-parser` (2 sentencias válidas) la migración `supabase/migrations/0006_billing_rls_update.sql`: políticas `UPDATE` en `payment_records` para que solo `professional_id` pueda confirmar/rechazar pagos externos `'pending'` (`completed`/`failed`) o marcar `'refunded'`, garantizando `platform_fee_minor = 0` (Regla #4).
  - Implementada la **Vista Multidisciplinaria 360°** en `/app/professional/client/[clientId]` (`getMultidisciplinaryClientView` + `MultidisciplinaryClientPanel.tsx`), enlazada desde las carteras de entrenador y nutriólogo, con acceso condicionado estrictamente por `data_sharing_consents` y estados bloqueados limpios cuando falta autorización (Regla #13).
  - Implementado el módulo completo `src/modules/billing/` (`types.ts`, `utils.ts`, `queries.ts`, `actions.ts`, `index.ts`) con aritmética exacta en unidades mínimas (`toMinorUnits`, `formatMinorUnits`), catálogo libre de servicios (`professional_services`, Regla #3), registro y confirmación de pagos externos con `idempotency_key` único y `0%` comisión (Reglas #4 y #5).
  - Construidas las vistas `/app/trainer/payments`, `/app/nutritionist/payments` (`ProfessionalBillingPanel.tsx`) y `/app/client/payments` (`ClientPaymentsPanel.tsx`), actualizando `src/lib/i18n/es.ts` para que el 100% del menú en `AppShell.tsx` apunte a rutas reales.
  - Verificación de tipos (`npx tsc --noEmit`) y build de producción (`npm run build`) ejecutadas con 0 errores (28 rutas generadas).
- **Archivos creados/modificados:**
  - `supabase/migrations/0006_billing_rls_update.sql`
  - `src/lib/i18n/es.ts`
  - `src/modules/identity/multidisciplinary-queries.ts`, `src/modules/identity/index.ts`
  - `src/components/identity/MultidisciplinaryClientPanel.tsx`, `src/components/identity/ProfessionalPortfolioPanel.tsx`
  - `src/app/app/professional/client/[clientId]/page.tsx`
  - `src/modules/billing/types.ts`, `src/modules/billing/utils.ts`, `src/modules/billing/queries.ts`, `src/modules/billing/actions.ts`, `src/modules/billing/index.ts`
  - `src/components/billing/ProfessionalBillingPanel.tsx`, `src/components/billing/ClientPaymentsPanel.tsx`
  - `src/app/app/trainer/payments/page.tsx`, `src/app/app/nutritionist/payments/page.tsx`, `src/app/app/client/payments/page.tsx`
  - `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.5): add 360 multidisciplinary view (Rule #13) and free billing/external payments 0% fee (Rules #3-5)`
- **Bloqueos / Pendientes:** Ejecutar `0006_billing_rls_update.sql` en Supabase SQL Editor. Listo para iniciar Sprint 1.6 (Auditoría QA contra las 14 Reglas y Despliegue en Cloudflare Pages).

---

## Entrada #007 — 2026-12-24 (Sprint 1.6: Preparación despliegue Cloudflare, seed demo autocontenido y Guía Viva de Pruebas QA)

- **Fecha:** 2026-12-24
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creada la **Guía Viva de Pruebas QA** en `docs/05_GUIA_DE_PRUEBAS_QA.md` cubriendo los 4 usuarios de prueba (Entrenador, Nutrióloga, Alumno/Paciente y Multi-rol) y todos los flujos de Fase 1 (Auth/Onboarding, Entrenador, Nutriólogo, Alumno, Vista Multidisciplinaria 360° y seguridad RLS/0% comisión).
  - Formalizada en `AGENTS.md` (sección 3) y en la cabecera de `docs/05_GUIA_DE_PRUEBAS_QA.md` la política de **documento vivo sin historial interno**: ante cualquier cambio funcional se actualiza la prueba en su lugar y se devuelve a pendiente de re-verificar si estaba `[x] Verificada`; el qué y por qué de cada modificación se registra siempre en `docs/00_BITACORA.md`.
  - Creado `.env.example` con todas las variables de entorno leídas en `src/` (Supabase, `NEXT_PUBLIC_SITE_URL`, correo transaccional y Cloudflare R2) y ajustado `.gitignore` para permitir versionar `.env.example` e ignorar `.open-next/` y `.wrangler/`.
  - Actualizado `supabase/seed_demo.sql` para que la creación/confirmación de `trainer.kinesis.demo@mailinator.com` sea **100% autocontenida e idempotente** (ya no depende de alta previa por Auth API).
  - Actualizados los textos de bienvenida en `src/lib/i18n/es.ts` (`welcome.trainerDesc` y `welcome.nutritionistDesc`) eliminando las menciones obsoletas a "próximo sprint".
  - Configurado despliegue en Cloudflare con `@opennextjs/cloudflare` (`1.21.2`) y `wrangler` (`open-next.config.ts`, `wrangler.toml` apuntando a `.open-next/worker.js` y `.open-next/assets`, con `keep_vars = true` para preservar las variables de runtime cargadas en el Dashboard de Cloudflare, y scripts `build:cf`, `preview:cf`, `deploy:cf` en `package.json`). Se actualizó `next` y `eslint-config-next` de `16.5.1` a `16.5.3` para satisfacer el *peer dependency* (`>=16.5.2`) de `@opennextjs/cloudflare@1.21.2`.
  - Validaciones ejecutadas con **0 errores**: `npm run build` (28/28 rutas), `npx tsc --noEmit` y `npm run build:cf` (`.open-next\worker.js` generado).
  - *Advertencias registradas (no bloqueantes):* Next.js 16 avisa que `middleware` está deprecado en favor de `proxy`; OpenNext advierte que `Cache Components` aún no tiene soporte completo en Cloudflare (revisar durante QA online) y recomienda WSL/Linux para builds en producción.
- **Archivos creados/modificados:**
  - `docs/05_GUIA_DE_PRUEBAS_QA.md` (nuevo)
  - `.env.example` (nuevo)
  - `open-next.config.ts` (nuevo)
  - `wrangler.toml`, `package.json`, `package-lock.json`, `.gitignore`
  - `supabase/seed_demo.sql`, `src/lib/i18n/es.ts`
  - `AGENTS.md`, `docs/04_ROADMAP.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `chore(sprint-1.6): configure OpenNext Cloudflare deploy, add living QA guide, env example and self-contained demo seed`
- **Bloqueos / Pendientes:** Ejecutar migraciones `0001`–`0006` y `supabase/seed_demo.sql` en Supabase SQL Editor, cargar variables de entorno en Cloudflare, desplegar con `npm run deploy:cf` y ejecutar el checklist de `docs/05_GUIA_DE_PRUEBAS_QA.md`.

---

## Entrada #008 — 2026-12-28 (Sprint 1.6: Fix Error 1101 en Cloudflare Workers)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Al acceder al primer despliegue online (`https://fitness.fede-berton.workers.dev`), Cloudflare devolvió **Error 1101 (Worker threw exception)**.
  - Deshabilitados `cacheComponents: true` y `partialPrefetching: true` en `next.config.ts`: ningún archivo en `src/` usaba `'use cache'`, `cacheLife` ni `cacheTag`, y `@opennextjs/cloudflare` advertía explícitamente que Cache Components aún no tiene soporte completo en Cloudflare (causa conocida de Error 1101 con Next.js 16).
  - Alineado `wrangler.toml` con el nombre real del Worker (`name = "fitness"` en lugar de `fitness-ecosystem`), agregado el *service binding* `WORKER_SELF_REFERENCE` apuntando a `fitness`, el flag `global_fetch_strictly_public` y `[observability] enabled = true` para capturar logs de runtime en Cloudflare.
  - Verificaciones locales ejecutadas con **0 errores**: `npm run build` (25/25 páginas estáticas + rutas `ƒ` dinámicas sin Partial Prerender), `npx tsc --noEmit` y `npm run build:cf` (ya sin la advertencia de Cache Components).
- **Archivos creados/modificados:**
  - `next.config.ts`, `wrangler.toml`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `fix(cloudflare): disable unsupported cacheComponents and add WORKER_SELF_REFERENCE + observability`
- **Bloqueos / Pendientes:** Verificar que `https://fitness.fede-berton.workers.dev` cargue correctamente tras el redeploy automático; si persiste alguna excepción, revisar la pestaña **Observability** en Cloudflare.

---

## Entrada #009 — 2026-12-28 (Sprint 1.6: Primera ronda QA online — 21/26 verificadas y 3 fixes técnicos)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Ejecutada la primera ronda de pruebas QA online en `https://fitness.fede-berton.workers.dev` con los 4 usuarios demo (`trainer`, `nutritionist`, `client` y `multi-rol`), validando **21 de 26 pruebas** en `docs/05_GUIA_DE_PRUEBAS_QA.md` (Reglas #1–#5, #10, #12 y #13).
  - Creada la migración `supabase/migrations/0007_grant_authenticated_privileges.sql` otorgando privilegios SQL base (`USAGE`, `SELECT/INSERT/UPDATE/DELETE`, `EXECUTE`) al rol `authenticated` sobre el esquema `public` (manteniendo RLS activo en todas las tablas), corrigiendo el error `permission denied for table user_roles` detectado durante QA online.
  - Corregido `supabase/seed_demo.sql` para inicializar en cadena vacía (`''`) los campos de token de `auth.users` (`confirmation_token`, `recovery_token`, `email_change*`, `reauthentication_token`, `phone_change*`) en los 4 usuarios demo (e incluir un `UPDATE` defensivo con `COALESCE`), evitando errores de scan `NULL` en GoTrue al iniciar sesión.
  - Corregido `src/modules/identity/queries.ts` (`getCurrentIdentity()`) para registrar y lanzar error cuando falla la consulta a `profiles` (y registrar error en `user_roles`), evitando que fallos de permisos/BD se disfracen silenciosamente como `onboarding_completed = false`.
  - Actualizada `docs/05_GUIA_DE_PRUEBAS_QA.md`: agregada `0007_grant_authenticated_privileges.sql` al checklist de migraciones y marcadas las 21 pruebas como `[x] Verificada`.
- **Archivos creados/modificados:**
  - `supabase/migrations/0007_grant_authenticated_privileges.sql` (nuevo)
  - `supabase/seed_demo.sql`
  - `src/modules/identity/queries.ts`
  - `docs/05_GUIA_DE_PRUEBAS_QA.md`
  - `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `fix(sprint-1.6): add authenticated GRANT migration, fix demo seed auth tokens, surface profile query errors and update QA results`
- **Bloqueos / Pendientes:**
  - Pruebas QA pendientes (5/26): `QA-AUTH-02`, `QA-AUTH-04`, `QA-TRN-02`, `QA-NUT-02`, `QA-MULTI-04` (y sub-casos de R2/RepDB/Email).
  - Mejoras UX relevadas para priorizar con el cliente: pantalla `/app/profile` ("Mi Perfil"), administración de Programas en `/app/trainer/routines`, filtro por parte del cuerpo en buscador de ejercicios de Rutinas, editar/eliminar evaluaciones físicas y nutricionales en UI, detalle expandible en Historial de Entrenamiento del alumno, indicador de guardado automático + unidad `porción` en Planes Nutricionales, singular/plural `1 PAGO` en Pagos, y 404 limpio en `/app/[...slug]`.
  - Infraestructura opcional: carga de catálogo RepDB (708 ejercicios + R2 público), R2 privado para fotos de progreso y proveedor de correo real (`brevo`/`resend`).

---

## Entrada #010 — 2026-12-28 (Sprint 1.6: Implementación Bloque B de mejoras UX/funcionales)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creada migración `supabase/migrations/0008_profile_alias.sql` agregando columna opcional `alias` a `public.profiles`.
  - Implementada pantalla **Mi Perfil** (`/app/profile` con `ProfileSettingsPanel.tsx` + acciones `updateProfileAction`, `updatePasswordAction`, `updateRolesAndProfessionalProfileAction` en `src/modules/identity/actions.ts`), permitiendo administrar nombre, alias, país, moneda preferida, foto de perfil (`avatar_r2_key` vía R2 opcional), cambio de contraseña y activación de roles/perfiles profesionales post-onboarding. Enlazada desde la cabecera de `AppShell.tsx`.
  - Agregada administración de **Programas** (`Mis Programas`: filtrar rutinas asociadas, editar en línea y eliminar con `ON DELETE SET NULL`) y búsqueda de ejercicios por **nombre y parte del cuerpo/grupo muscular en español** (insensible a acentos) en `RoutineBuilderPanel.tsx` (`updateWorkoutProgramAction`, `deleteWorkoutProgramAction`).
  - Agregados controles de **Editar** y **Eliminar** en Evaluaciones Físicas (`AssessmentsPanel.tsx` + `updatePhysicalAssessmentAction` / `deletePhysicalAssessmentAction`) y Evaluaciones Nutricionales (`NutritionalAssessmentsPanel.tsx` + `updateNutritionalAssessmentAction` / `deleteNutritionalAssessmentAction`).
  - Agregado detalle expandible (`Ver detalle` / `Ocultar detalle`) por ejercicio y serie (`kg × reps`, `RIR`/`RPE`) en el **Historial** de entrenamiento del alumno (`ClientTrainingPanel.tsx`).
  - Pulido menor de UI, idioma y rutas: unidad por defecto `porción` + badge `"Guardado automático al añadir o quitar comidas"` en `NutritionPlanBuilderPanel.tsx`, pluralización `1 pago` / `N pagos` en `ProfessionalBillingPanel.tsx`, y pantalla `404 — Página no encontrada` en `src/app/app/[...slug]/page.tsx` eliminando el placeholder obsoleto.
  - Actualizada `docs/03_BASE_DE_DATOS.md` (referencias `0001`–`0008`) y `docs/05_GUIA_DE_PRUEBAS_QA.md` (agregada `0008` y `QA-AUTH-06`; actualizadas y pasadas a `[!] Pendiente de re-verificar`: `QA-TRN-04`, `QA-TRN-05`, `QA-NUT-04`, `QA-NUT-05`, `QA-CLI-01`).
- **Archivos creados/modificados:**
  - `supabase/migrations/0008_profile_alias.sql` (nuevo)
  - `src/components/identity/ProfileSettingsPanel.tsx` (nuevo), `src/app/app/profile/page.tsx` (nuevo)
  - `src/modules/identity/types.ts`, `src/modules/identity/actions.ts`, `src/components/layout/AppShell.tsx`
  - `src/modules/coaching/actions.ts`, `src/components/coaching/RoutineBuilderPanel.tsx`, `src/components/coaching/AssessmentsPanel.tsx`, `src/components/coaching/ClientTrainingPanel.tsx`
  - `src/modules/nutrition/actions.ts`, `src/components/nutrition/NutritionalAssessmentsPanel.tsx`, `src/components/nutrition/NutritionPlanBuilderPanel.tsx`
  - `src/components/billing/ProfessionalBillingPanel.tsx`, `src/app/app/[...slug]/page.tsx`
  - `docs/03_BASE_DE_DATOS.md`, `docs/05_GUIA_DE_PRUEBAS_QA.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(sprint-1.6): add /app/profile, program CRUD, body-part exercise filter, assessment edit/delete, session history details and UI polish`
- **Bloqueos / Pendientes:** Ejecutar `supabase/migrations/0008_profile_alias.sql` en Supabase SQL Editor y re-verificar `QA-AUTH-06`, `QA-TRN-04`, `QA-TRN-05`, `QA-NUT-04`, `QA-NUT-05` y `QA-CLI-01` en Cloudflare (junto con las 5 pruebas aún pendientes).

---

## Entrada #011 — 2026-12-28 (Sprint 1.6: Avatar circular con editor de encuadre/zoom en Mi Perfil)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Reemplazado el selector de archivo plano en `/app/profile` por un **avatar circular interactivo** (vista previa con iniciales o imagen, botón `Subir foto` / `Cambiar foto` y `Quitar foto`).
  - Creado `src/components/identity/AvatarCropperModal.tsx` (sin dependencias externas): modal de recorte circular con arrastre táctil/mouse (`pointer events`), zoom (`100%–300%` con slider y botones `−`/`+`), botón `Centrar`, límites automáticos para no dejar bordes vacíos y exportación `<canvas>` `512×512` JPEG.
  - Ampliado `POST /api/storage/presign` para autorizar claves privadas `avatars/<userId>/<filename>` (`PUT` solo dueño; `GET` dueño o usuario con vínculo activo).
  - Actualizado `src/app/app/profile/page.tsx` para generar una URL firmada `GET` de 15 minutos desde R2 cuando el perfil ya tiene `avatar_r2_key` y las credenciales R2 están configuradas.
  - Actualizada `QA-AUTH-06` en `docs/05_GUIA_DE_PRUEBAS_QA.md`.
- **Archivos creados/modificados:**
  - `src/components/identity/AvatarCropperModal.tsx` (nuevo)
  - `src/components/identity/ProfileSettingsPanel.tsx`
  - `src/app/app/profile/page.tsx`
  - `src/app/api/storage/presign/route.ts`
  - `docs/05_GUIA_DE_PRUEBAS_QA.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(profile): add circular avatar preview with interactive zoom/pan cropper and R2 avatar presign`
- **Bloqueos / Pendientes:** Probar `/app/profile` tras deploy automático en Cloudflare (persistencia en la nube pendiente de configurar variables R2).

---

## Entrada #012 — 2026-12-28 (Sprint 1.6: Abstracción Storage Supabase/R2, ADR-004 y fix Cadera en Evaluaciones Físicas)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creada migración `supabase/migrations/0009_supabase_storage_buckets.sql` creando los buckets `fitness-public-media` (público para imágenes RepDB) y `fitness-private-media` (privado con RLS estricta para `avatars/<userId>/...` y `progress/<clientId>/...`, Reglas #12 y #13). Todos los casts `::uuid` están protegidos con regex.
  - Creada capa abstracta `src/lib/storage/index.ts` (y `src/lib/storage/public-url.ts` *client-safe*) manteniendo `src/lib/storage/r2.ts` intacto: `STORAGE_PROVIDER` usa `supabase` por defecto (sin tarjeta) y permite cambiar a `r2` en cualquier momento. Documentado en `docs/adr/ADR-004-storage-abstracto-supabase-y-r2.md`.
  - Migrados los 4 puntos de consumo de storage a `@/lib/storage` (`src/app/api/storage/presign/route.ts`, `src/app/app/profile/page.tsx`, `src/modules/coaching/queries.ts`) y `ExerciseAnimator.tsx` a `@/lib/storage/public-url`.
  - Corregido `src/components/coaching/AssessmentsPanel.tsx`: agregado campo `Cadera (cm)` (`hipCm`) al formulario de creación y mostradas todas las medidas (`Cintura`, `Cadera`, `Pecho`, `Brazo`, `Muslo`) en la tarjeta resumen.
  - Actualizados `.env.example`, `docs/03_BASE_DE_DATOS.md` y `docs/05_GUIA_DE_PRUEBAS_QA.md` (agregada `0009`; marcadas como `[x] Verificada`: `QA-AUTH-06`, `QA-TRN-04`, `QA-NUT-04`, `QA-NUT-05`, `QA-CLI-01`; `QA-TRN-05` queda `[!] Pendiente de re-verificar` tras sumar `Cadera (cm)` y Supabase Storage).
- **Archivos creados/modificados:**
  - `supabase/migrations/0009_supabase_storage_buckets.sql` (nuevo)
  - `src/lib/storage/public-url.ts` (nuevo), `src/lib/storage/index.ts` (nuevo)
  - `docs/adr/ADR-004-storage-abstracto-supabase-y-r2.md` (nuevo)
  - `src/app/api/storage/presign/route.ts`, `src/app/app/profile/page.tsx`, `src/modules/coaching/queries.ts`, `src/components/coaching/ExerciseAnimator.tsx`, `src/components/coaching/AssessmentsPanel.tsx`
  - `.env.example`, `docs/03_BASE_DE_DATOS.md`, `docs/05_GUIA_DE_PRUEBAS_QA.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(storage): add Supabase Storage + R2 abstraction, bucket/RLS migration 0009, ADR-004, hipCm form fix and QA updates`
- **Bloqueos / Pendientes:** Ejecutar `supabase/migrations/0009_supabase_storage_buckets.sql` en Supabase SQL Editor, probar subida de avatar y foto de progreso con Supabase Storage, y luego cargar el catálogo RepDB (708 ejercicios + `.webp`).

---

## Entrada #013 — 2026-12-28 (Sprint 1.6: Compresión WebP client-side + upsert en avatares)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creado `src/lib/storage/image-compress.ts` (`compressImageForUpload`) sin dependencias externas para redimensionar y comprimir imágenes en el navegador a **WebP** (con fallback JPEG).
  - Optimizado `AvatarCropperModal.tsx` a `320×320` WebP (`0.82`, ~12–20 KB por avatar) y cambiado `ProfileSettingsPanel.tsx` a clave determinista `avatars/<userId>/avatar.<ext>` junto con `{ upsert: true }` en `createSignedUploadUrl` (`src/lib/storage/index.ts`) para sobrescribir el avatar anterior sin dejar archivos huérfanos.
  - Integrada compresión WebP (`maxDimension: 1280`, `quality: 0.82`) antes de subir fotos de progreso en `AssessmentsPanel.tsx`.
  - Mostrado el tamaño final optimizado en KB tras procesar/subir tanto avatar como foto de progreso.
- **Archivos creados/modificados:**
  - `src/lib/storage/image-compress.ts` (nuevo)
  - `src/lib/storage/index.ts`
  - `src/components/identity/AvatarCropperModal.tsx`, `src/components/identity/ProfileSettingsPanel.tsx`, `src/components/coaching/AssessmentsPanel.tsx`
  - `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `perf(storage): compress avatars and progress photos to WebP client-side with upsert overwrite`
- **Bloqueos / Pendientes:** Probar subida de avatar y foto de progreso en producción y continuar con la carga del catálogo RepDB (`fitness-public-media`).

---

## Entrada #014 — 2026-12-28 (Sprint 1.6: Importación completa de RepDB Free Tier a Supabase Storage + migración `0010`)

- **Fecha:** 2026-12-28
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creado script reutilizable e idempotente `scripts/upload_repdb_to_supabase.mjs` (usa `SUPABASE_SERVICE_ROLE_KEY` local desde `.env.local`, nunca commiteada) para sincronizar `exercises.json` por `slug` en lotes de 100 y subir `images/flat/*.webp` (excluyendo `premium-samples/`) en paralelo con reintentos al bucket público `fitness-public-media`.
  - Creada migración `supabase/migrations/0010_grant_service_role_privileges.sql` otorgando privilegios SQL base al rol `service_role` sobre `public` (corrige `permission denied for table exercises` al correr scripts administrativos con `sb_secret_...`).
  - Ejecutada importación completa de RepDB Free Tier desde el repositorio oficial (`RepDB/exercise-dataset`, descargado temporalmente fuera de Git): **708/708 ejercicios** y **1.231/1.231 imágenes `.webp` (`19,34 MB`)** con **0 errores** en 37 s. Verificada respuesta HTTP `200` (`image/webp`) desde el bucket público.
  - Actualizadas `docs/03_BASE_DE_DATOS.md` y `docs/05_GUIA_DE_PRUEBAS_QA.md` (referenciando `0010_grant_service_role_privileges.sql`).
- **Archivos creados/modificados:**
  - `scripts/upload_repdb_to_supabase.mjs` (nuevo)
  - `supabase/migrations/0010_grant_service_role_privileges.sql` (nuevo)
  - `docs/03_BASE_DE_DATOS.md`, `docs/05_GUIA_DE_PRUEBAS_QA.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `feat(repdb): add Supabase RepDB upload script, service_role grant migration 0010 and import 708 exercises`
- **Bloqueos / Pendientes:** Probar animaciones RepDB en `/app/trainer/exercises` online; siguiente paso: configurar proveedor de correos transaccionales (`brevo` o `resend`) y cerrar las pruebas de registro, recuperación e invitaciones.

---

## Entrada #015 — 2026-12-29 (Sprint 1.6: Aviso de rutinas vinculadas al eliminar ejercicio propio)

- **Fecha:** 2026-12-29
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Actualizada `deleteCustomExerciseAction` en `src/modules/coaching/actions.ts` para devolver `DeleteExerciseResult` (`ok`, `error`, `usedInRoutines`) y detectar previamente si el ejercicio propio está referenciado en `routine_exercises` (restricción `ON DELETE RESTRICT`), evitando fallos silenciosos.
  - Agregada `removeExerciseFromRoutinesAndDeleteAction` para desvincular el ejercicio únicamente de las rutinas propias del entrenador y luego eliminarlo de forma segura.
  - Actualizado `ExerciseLibraryPanel.tsx` para mostrar un panel de advertencia claro dentro del modal con el listado de rutinas afectadas (incluyendo nombre del cliente o `Plantilla`), enlace `Ir a Rutinas` y botón `Quitar de estas rutinas y eliminar`.
  - Actualizada `QA-TRN-03` en `docs/05_GUIA_DE_PRUEBAS_QA.md` (`[!] Pendiente de re-verificar`).
- **Archivos creados/modificados:**
  - `src/modules/coaching/actions.ts`, `src/components/coaching/ExerciseLibraryPanel.tsx`
  - `docs/05_GUIA_DE_PRUEBAS_QA.md`, `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `fix(coaching): warn with linked routines when deleting in-use custom exercise and allow safe unlink-delete`
- **Bloqueos / Pendientes:** Configurar proveedor de correo transaccional (`brevo` o `resend`) para cerrar pruebas de registro, recuperación e invitaciones.

---

## Entrada #016 — 2026-12-29 (Sprint 1.6: Script de limpieza de datos demo y guía para Humberto)

- **Fecha:** 2026-12-29
- **Sprint:** Fase 1 — Sprint 1.6 (Auditoría QA y Despliegue MVP)
- **Resumen técnico:**
  - Creado `supabase/reset_demo_data.sql` para reiniciar limpiamente todos los datos transaccionales y registros propios creados durante pruebas con los 4 usuarios demo, **preservando** los 708 ejercicios globales RepDB, los 60 alimentos globales en español, los 4 usuarios demo y restaurando los vínculos iniciales (`Diego <-> Carlos` entrenamiento + permiso `anthropometry`, `Diego <-> Dra. Laura` nutrición).
  - Creado `docs/GUIA_PRUEBAS_Y_ALCANCE_HUMBERTO.md` orientado al cliente (Humberto): credenciales de prueba, **recorrido guiado paso a paso** entre las 4 cuentas (qué hacer y qué se ve en cada pantalla, incluyendo verificación en vivo de Ficha 360°, confirmación de pagos y prueba de aislamiento RLS), resumen funcional de Fase 1, reglas de negocio activas y detalle completo de lo pendiente (cierre de Fase 1: emails, entornos QA/Prod, R2 futuro, backoffice `admin`; más Fases 2 y 3 del plan original).
- **Archivos creados/modificados:**
  - `supabase/reset_demo_data.sql` (nuevo)
  - `docs/GUIA_PRUEBAS_Y_ALCANCE_HUMBERTO.md` (nuevo)
  - `docs/00_BITACORA.md`
- **Mensaje de commit sugerido:** `docs(qa): add client guide for Humberto and safe demo data reset SQL script`
- **Bloqueos / Pendientes:** Ejecutar `supabase/reset_demo_data.sql` en Supabase SQL Editor para dejar el entorno limpio antes de compartir la guía con Humberto; luego configurar proveedor de correos (`brevo` o `resend`).
