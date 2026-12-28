# AGENTS.md — Reglas Operativas Permanentes del Repositorio

Este archivo contiene instrucciones obligatorias para todas las sesiones de desarrollo en este proyecto.

## 1. Lectura Obligatoria Antes de Programar
Antes de escribir o modificar código en cualquier sesión, **leer SIEMPRE**:
1. `docs/04_ROADMAP.md` (para confirmar la fase y el sprint activo).
2. `docs/01_VISION_Y_REGLAS.md` (para respetar las 14 reglas de negocio no negociables).

## 2. Control estricto de Alcance por Fases
- **PROHIBIDO implementar funcionalidades de Fase 2 o Fase 3 mientras estemos en Fase 1.**
- Sin embargo, todo diseño de base de datos, tipos y módulos en `/src/modules/` debe respetar los contratos necesarios para escalar en Fases 2 y 3 sin refactorizaciones destructivas.

## 3. Protocolo Obligatorio al Finalizar Cada Tarea o Sprint
Al concluir cada tarea o sprint, ejecutar en orden:
1. **Verificación de tipos y build:** ejecutar `npx tsc --noEmit` y `npm run build` y confirmar 0 errores.
2. **Actualizar `docs/04_ROADMAP.md`:** marcar tareas completadas `[x]`, en curso `[/]` y pendientes `[ ]`.
3. **Registrar entrada en `docs/00_BITACORA.md`:** agregar una entrada cronológica con:
   - Fecha
   - Sprint
   - Resumen técnico
   - Archivos creados/modificados
   - Mensaje de commit sugerido
   - Bloqueos/Pendientes
4. **Actualizar `docs/05_GUIA_DE_PRUEBAS_QA.md` (documento vivo, sin historial):** si se agrega o modifica una funcionalidad, actualizar la prueba correspondiente **en su lugar** (pasos, qué se ve y qué debería pasar). Si la prueba estaba marcada como `[x] Verificada`, volverla a `[!] Pendiente de re-verificar` (o `[ ] Pendiente`). **No** guardar historial de cambios allí; el qué y por qué van en `docs/00_BITACORA.md`.
5. **ADRs:** si se tomó una decisión técnica o arquitectónica relevante, documentarla en `docs/adr/ADR-XXX-titulo.md`.

## 4. Seguridad, Privacidad y RLS (Reglas #12 y #13)
- Toda consulta a Supabase debe respetar estrictamente **Row Level Security (RLS)**.
- **Nunca** exponer datos clínicos, nutricionales, físicos o financieros de un alumno/paciente sin validación de permiso o consentimiento explícito y vigente en `data_sharing_consents`.
- Todo archivo privado (ej. fotos de progreso físico) debe almacenarse en **Cloudflare R2** y servirse únicamente mediante URLs firmadas de corta duración.
- Toda cantidad monetaria debe manejarse en enteros (`amount_minor_units`) + `currency_code` ISO 4217.
- Los pagos externos (`cash`, `bank_transfer`) tienen estrictamente `platform_fee_minor = 0` (**Regla #4**).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
