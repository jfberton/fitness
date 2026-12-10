# ADR-002: Identidad Multi-Rol y Matriz de Consentimientos (Regla #13)

- **Estado:** Aceptado
- **Fecha:** 2026-12-09

## Contexto
Un mismo usuario puede actuar simultáneamente como entrenador, nutriólogo, alumno, DJ o proveedor. Además, en la modalidad de **atención multidisciplinaria**, un entrenador y un nutriólogo atienden al mismo cliente/paciente, pero la **Regla #13** prohíbe compartir información entre profesionales sin autorización explícita y revocable del usuario.

## Decisión
1. Separar `profiles` (identidad única 1:1 con `auth.users`) de `user_roles` (relación N:M con los 8 roles del sistema y estado de verificación profesional).
2. Modelar los vínculos asistenciales en `client_professional_links` diferenciando `discipline` (`'training'` | `'nutrition'`).
3. Crear la tabla `data_sharing_consents` vinculada al cliente, al profesional receptor (`grantee_professional_id`) y al ámbito (`scope`: `'anthropometry'`, `'workouts'`, `'nutrition_plans'`, `'clinical_notes'`), con soporte de revocación inmediata (`revoked_at`).
4. Hacer que las políticas RLS en PostgreSQL consulten directamente `data_sharing_consents`.

## Consecuencias
- Un usuario nunca necesita múltiples cuentas para cambiar de rol.
- Aunque un endpoint tuviera un error de filtrado, PostgreSQL bloquea el acceso cruzado entre profesionales si no existe consentimiento vigente.
- Toda UI de "atención multidisciplinaria" debe mostrar claramente el estado de permisos otorgados por el alumno/paciente.
