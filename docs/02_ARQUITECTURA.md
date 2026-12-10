# 02. Arquitectura Técnica

## 1. Stack Core (Costo Cero en Validación + Escalabilidad Real)
- **Frontend & SSR/API:** Next.js (App Router) + TypeScript + Tailwind CSS.
- **Hosting / Edge:** Cloudflare Pages (despliegue continuo, edge caching, cero costo fijo inicial).
- **Backend as a Service:** Supabase (PostgreSQL, Supabase Auth, Row Level Security).
- **Almacenamiento Multimedia:** **Cloudflare R2** (0 egress fees) para imágenes/animaciones de los +1,300 ejercicios, fotos de progreso físico, imágenes de recetas y, en Fases 2/3, videos y pistas de audio. Se utiliza almacenamiento con URLs firmadas para todo contenido privado (como fotos de progreso físico). **No saturar Supabase Storage.**
- **Correos Transaccionales:** Capa abstracta `EmailService` en servidor preparada para intercambiar proveedores (**Brevo** o **Resend**) sin acoplar la lógica de negocio (invitaciones, alertas de consentimiento, recibos de pago).

---

## 2. Arquitectura Modular (Bounded Contexts)
El código de dominio se organiza bajo `/src/modules/` respetando límites claros entre contextos:

| Módulo | Responsabilidad | Estado |
| :--- | :--- | :--- |
| `identity` | Autenticación, perfiles (`profiles`), asignación multi-rol (`user_roles`), perfiles profesionales y matriz de consentimientos (`data_sharing_consents`, Regla #13). | **Fase 1** |
| `coaching` | Cartera de clientes, biblioteca de ejercicios, programas, constructor de rutinas, ejecución/registro de entrenamientos (series, reps, peso, RIR, RPE) y evaluaciones físicas. | **Fase 1** |
| `nutrition` | Cartera de pacientes, biblioteca de alimentos, equivalentes y recetas, planes nutricionales, generación automática de lista de súper, adherencia/hábitos y evaluaciones nutricionales. | **Fase 1** |
| `billing` | Catálogo libre de servicios profesionales, registro de pagos externos (0% comisión), motor de libro mayor (`ledger_entries`) preparado para pasarela opcional, multimoneda e `idempotency_key`. | **Fase 1** |
| `channels` | Canales individuales de contenido, suscripciones independientes y Clase Especial de la Semana. | *Placeholder Fase 2* |
| `marketplace` | Marketplace de insumos (precios General / Entrenador / Nutriólogo, afiliados) y Marketplace musical para DJs/productores (licencias y regalías). | *Placeholder Fase 3* |

---

## 3. Principios de Seguridad y RLS
- **Zero-Trust en Frontend:** El cliente nunca decide permisos; toda autorización se aplica en PostgreSQL mediante **Row Level Security (RLS)** y validación de sesión en Server Actions / Route Handlers.
- **Consentimiento Granular (Regla #13):** Las políticas RLS de `physical_assessments`, `workout_routines`, `workout_sessions`, `nutrition_plans` y `nutritional_assessments` verifican:
  1. Si el solicitante es el propio `client` (dueño del dato), O
  2. Si el solicitante es el profesional propietario/autor vinculado activamente en `client_professional_links`, O
  3. Si el solicitante es otro profesional vinculado activamente al mismo cliente Y existe un consentimiento explícito activo (`revoked_at IS NULL` y `is_granted = true`) en `data_sharing_consents` para el módulo correspondiente.

---

## 4. Dirección Visual y Experiencia de Usuario (UI/UX)
- **Estética:** Inspirada en Fitmentor — interfaz limpia, luminosa y moderna de alta legibilidad, combinada con acentos e ilustraciones de estilo ***sketch* / trazos dibujados a mano** (SVGs ligeros de bajo peso).
- **Dos experiencias optimizadas:**
  - **App Alumno/Paciente (Mobile-First):** Navegación simple, registro ágil de series/reps y comidas, acceso claro a lista de súper y control transparente de consentimientos.
  - **Dashboard Profesional (Desktop & Tablet Dense-UI):** Tablas y constructores eficientes para entrenadores y nutriólogos, con cambio rápido de contexto si el usuario posee múltiples roles.

---

## 5. Internacionalización (i18n) y Multimoneda
- **Moneda:** Todas las columnas monetarias usan enteros en unidades mínimas (`amount_minor_units`, ej. centavos) acompañados de `currency_code` (ISO 4217, 3 letras, ej. `USD`, `MXN`, `ARS`, `EUR`). Prohibido usar `FLOAT` o `DOUBLE` para dinero.
- **Idioma y País:** `profiles` almacena `preferred_locale` (por defecto `'es'`) y `country_code` (ISO 3166-1 alpha-2). Todos los textos de UI deben aislarse para soportar diccionarios i18n desde los primeros componentes.
