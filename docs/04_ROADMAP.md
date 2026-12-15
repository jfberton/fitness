# 04. Roadmap Vivo del Proyecto

> [!NOTE]
> Este archivo es la fuente de verdad del avance. En cada sesión se debe leer antes de programar y actualizar al finalizar cada tarea (`[x]` completado, `[/]` en curso, `[ ]` pendiente).

---

## Fase 1: Core Gratuito Multidisciplinario (MVP)

### Sprint 1.0: Setup Proyecto, Docs, Reglas y Esquema SQL Inicial
- [x] Inicializar proyecto Next.js (App Router, TypeScript, Tailwind CSS) preparado para Cloudflare Pages
- [x] Configurar cliente de Supabase (`@supabase/supabase-js` y `@supabase/ssr`) y variables de entorno base
- [x] Crear `AGENTS.md` con reglas operativas permanentes
- [x] Crear documentación completa en `/docs` (`00_BITACORA.md`, `01_VISION_Y_REGLAS.md`, `02_ARQUITECTURA.md`, `03_BASE_DE_DATOS.md`, `04_ROADMAP.md` y `docs/adr/ADR-001..003`)
- [x] Crear y validar migración inicial `supabase/migrations/0001_initial_schema.sql`

### Sprint 1.1: Auth, Onboarding Multi-Rol y Layout Base
- [x] Implementar autenticación con Supabase Auth (registro, login, recuperación)
- [x] Onboarding multi-rol (`trainer`, `nutritionist`, `client`, etc.) y selector de contexto activo
- [x] Layout base dual: Dashboard Profesional (denso/eficiente) vs App Alumno/Paciente (mobile-first) con estética *sketch*
- [x] Capa abstracta `EmailService` (adaptadores Brevo / Resend) y cliente R2 base

### Sprint 1.2: Gestión de Clientes/Pacientes, Invitaciones y Consentimientos (Regla #13)
- [x] Flujo de invitación y vinculación profesional <-> cliente/paciente (`training` y `nutrition`)
- [x] Panel de gestión de cartera para entrenadores y nutriólogos
- [x] Motor UI y API de `data_sharing_consents` (autorizar y revocar por módulo: antropometría, rutinas, planes nutricionales, notas clínicas)

### Sprint 1.3: Módulo Entrenadores (`coaching`)
- [x] Biblioteca de ejercicios (catálogo base + creación personalizada + media en R2)
- [x] Constructor de programas y rutinas (`workout_programs`, `workout_routines`, `routine_exercises`)
- [x] Vista mobile-first de ejecución de entrenamiento para el alumno (series, reps, peso, RIR/RPE)
- [x] Registro de evaluaciones físicas y fotos de progreso con URLs firmadas

### Sprint 1.4: Módulo Nutriólogos (`nutrition`)
- [ ] Biblioteca de alimentos, equivalentes y recetas
- [ ] Creador de planes nutricionales y comidas (`nutrition_plans`, `nutrition_plan_meals`)
- [ ] Generador automático de lista de súper para el paciente
- [ ] Registro de adherencia/hábitos (`nutrition_logs`) y evaluaciones nutricionales

### Sprint 1.5: Vista Multidisciplinaria + Pagos Externos (0% Comisión)
- [ ] Vista multidisciplinaria unificada (respetando estrictamente `data_sharing_consents`)
- [ ] Catálogo de servicios y tarifas libres por profesional (`professional_services`)
- [ ] Registro de pagos externos (efectivo y transferencia bancaria con `platform_fee_minor = 0`)
- [ ] Historial financiero unificado para profesional y alumno/paciente

### Sprint 1.6: Auditoría QA y Despliegue MVP
- [ ] Auditoría completa de las 14 Reglas de Negocio No Negociables y pruebas RLS
- [ ] Verificación i18n base y multimoneda
- [ ] Configuración final y despliegue en Cloudflare Pages

---

## Fase 2: Monetización Opcional y Contenido *(Prohibido implementar durante Fase 1)*

### Sprint 2.1: Pasarela de Pagos Opcional y Ledger
- [ ] Integración de pasarela de pagos opcional con webhooks idempotentes
- [ ] Cálculo automático de comisiones configurables y asientos en `ledger_entries`

### Sprint 2.2: Canales Individuales de Profesionales
- [ ] Creación de canales, suscripciones mensuales y venta de clases/talleres/programas
- [ ] Motor de *revenue share* para creadores

### Sprint 2.3: Clase Especial de la Semana
- [ ] Producto editorial semanal (instructores invitados + DJs)
- [ ] Membresía colectiva mensual y compra unitaria independiente de canales

---

## Fase 3: Marketplaces e Internacionalización *(Prohibido implementar durante Fase 1)*

### Sprint 3.1: Marketplace de Insumos
- [ ] Catálogo de proveedores (`vendor`) y carrito multi-moneda
- [ ] Precios diferenciados (General vs. Preferencial Entrenador vs. Preferencial Nutriólogo) y afiliados

### Sprint 3.2: Marketplace Musical para DJs/Productores
- [ ] Carga y streaming seguro de sesiones/pistas en R2
- [ ] Licencias de uso comercial y reparto de regalías

### Sprint 3.3: Panel de Gimnasios e Internacionalización Completa
- [ ] Módulo `gym_admin` para centros deportivos y equipos multidisciplinarios
- [ ] Soporte completo multi-idioma (i18n) y multi-país
