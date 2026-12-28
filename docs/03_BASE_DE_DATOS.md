# 03. Diseño de Base de Datos (PostgreSQL / Supabase)

El esquema de Fase 1 está definido en las migraciones SQL `supabase/migrations/0001_initial_schema.sql` a `0008_profile_alias.sql` y aplica **Row Level Security (RLS)** obligatorio en todas las tablas.

### Resumen de migraciones
- `0001_initial_schema.sql` — Esquema base, funciones auxiliares y políticas RLS.
- `0002_auth_trigger_and_rls_hardening.sql` — Trigger `handle_new_user()` y endurecimiento RLS en vínculos y pagos.
- `0003_invitations_and_rls_cancel.sql` — Invitaciones por correo y RPCs `SECURITY DEFINER`.
- `0004_coaching_repdb_catalog.sql` — Campos RepDB en `exercises` y políticas `UPDATE`/`DELETE` en `physical_assessments`.
- `0005_nutrition_seed_and_rls.sql` — Hardening RLS en nutrición y catálogo global de 60 alimentos en español.
- `0006_billing_rls_update.sql` — Políticas `UPDATE` en `payment_records` (solo `professional_id`).
- `0007_grant_authenticated_privileges.sql` — Privilegios SQL base (`GRANT`) para el rol `authenticated` sobre `public` (manteniendo RLS activo).
- `0008_profile_alias.sql` — Columna opcional `alias` en `public.profiles`.
- `0009_supabase_storage_buckets.sql` — Buckets `fitness-public-media` y `fitness-private-media` en Supabase Storage con políticas RLS (Reglas #12 y #13).
- `0010_grant_service_role_privileges.sql` — Privilegios SQL base (`GRANT`) para el rol `service_role` sobre `public` (scripts administrativos y seeds).

---

## 1. Decisiones Clave de Modelado
- **Identidad Multi-Rol:** `profiles` (1:1 con `auth.users`) almacena datos base, idioma (`preferred_locale`), país (`country_code`) y moneda (`preferred_currency`). Los 8 roles del sistema se asignan en `user_roles` (N:M) con estado de verificación profesional.
- **Consentimiento Granular (Regla #13):** `data_sharing_consents` controla qué módulos (`anthropometry`, `workouts`, `nutrition_plans`, `clinical_notes`) puede consultar un profesional sobre datos cargados por otro profesional para un mismo cliente/paciente.
- **Dinero en Unidades Mínimas:** Toda cantidad monetaria usa `BIGINT` en unidades mínimas (`*_minor_units` / `*_minor`) + `currency_code` ISO 4217.
- **0% Comisión en Pagos Externos (Regla #4):** `payment_records` impone un `CHECK` constraint SQL que prohíbe `platform_fee_minor != 0` cuando `payment_method` es `'cash'` o `'bank_transfer'`.
- **Media fuera de PostgreSQL/Supabase Storage:** Las tablas almacenan únicamente claves de objeto (`*_r2_key`) apuntando a **Cloudflare R2**.

---

## 2. Catálogo de Tablas (Fase 1)

### Núcleo de Identidad y Vínculos
| Tabla | Propósito |
| :--- | :--- |
| `profiles` | Perfil base vinculado a `auth.users`, preferencias de idioma, país y moneda. |
| `user_roles` | Roles asignados al usuario (`admin`, `trainer`, `nutritionist`, `client`, `guest_instructor`, `dj_producer`, `vendor`, `gym_admin`) y estado de verificación. |
| `professional_profiles` | Credenciales, especialidad (`trainer` / `nutritionist`), biografía y branding opcional. |
| `client_professional_links` | Vínculo asistencial entre alumno/paciente y profesional (`discipline`: `'training' \| 'nutrition'`, `status`: `'pending' \| 'active' \| 'paused' \| 'ended'`). |
| `data_sharing_consents` | Autorización explícita y revocable del cliente para compartir módulos entre profesionales (**Regla #13**). |

### Dominio Entrenamiento (`coaching`)
| Tabla | Propósito |
| :--- | :--- |
| `exercises` | Biblioteca global (+1,300 base) y personalizada por entrenador; grupo muscular, equipamiento y clave R2 estilo sketch. |
| `workout_programs` | Programas o macrociclos asignados o reutilizables. |
| `workout_routines` | Rutinas / sesiones planificadas dentro o fuera de un programa. |
| `routine_exercises` | Ejercicios ordenados en la rutina (series, repeticiones objetivo, descanso, RIR/RPE objetivo). |
| `workout_sessions` | Registro real ejecutado por el alumno (cargas, repeticiones, RIR/RPE, notas). |
| `physical_assessments` | Evaluaciones físicas, medidas corporales y claves R2 privadas de fotos de progreso. |

### Dominio Nutrición (`nutrition`)
| Tabla | Propósito |
| :--- | :--- |
| `foods` | Catálogo de alimentos con macronutrientes, micronutrientes y sistema de equivalentes. |
| `recipes` | Recetas creadas por nutriólogos o globales, con ingredientes y preparación. |
| `nutrition_plans` | Planes nutricionales asignados al paciente con objetivos calóricos y de macros. |
| `nutrition_plan_meals` | Comidas del plan vinculadas a alimentos o recetas (base para la lista de súper automática). |
| `nutrition_logs` | Registro diario de adherencia, hidratación y hábitos del paciente. |
| `nutritional_assessments` | Evaluaciones nutricionales, historia dietética y parámetros clínicos/antropométricos. |

### Dominio Financiero (`billing`)
| Tabla | Propósito |
| :--- | :--- |
| `professional_services` | Servicios y tarifas libres definidas por entrenadores y nutriólogos (**Regla #3**). |
| `payment_records` | Historial unificado de pagos (`cash`, `bank_transfer`, `gateway`) con `idempotency_key` único y `platform_fee_minor = 0` forzado para externos (**Regla #4**). |
| `ledger_entries` | Libro mayor simplificado de doble partida listo para pasarela opcional, *revenue share* y reembolsos (Fases 2 y 3). |

---

## 3. Estrategia RLS (Row Level Security)
Todas las tablas tienen RLS activado. Las funciones auxiliares `public.has_active_link(...)` y `public.has_sharing_consent(...)` encapsulan la verificación de vínculo activo y consentimiento vigente (`is_granted = true AND revoked_at IS NULL`) para garantizar aislamiento estricto entre usuarios y cumplimiento automático de las **Reglas #12 y #13**.
