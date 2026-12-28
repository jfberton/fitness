# ADR-004: Capa Abstracta de Storage (Supabase Storage en MVP + Cloudflare R2 a Escala)

- **Estado:** Aceptado
- **Fecha:** 2026-12-28

## Contexto
El diseño inicial (ADR-001) planteó usar **Cloudflare R2** para todo almacenamiento multimedia por sus cero costos de *egress*. Durante la puesta en marcha online del MVP, Cloudflare exige asociar una tarjeta de pago para habilitar R2 (incluso dentro del tier gratuito). Para validar el MVP con **costo cero y sin tarjeta**, conviene aprovechar los buckets de **Supabase Storage** ya incluidos en el proyecto, sin perder la capacidad de migrar a R2 cuando el volumen crezca.

## Decisión
1. Crear la capa abstracta `src/lib/storage/index.ts` (y `src/lib/storage/public-url.ts` *client-safe*), manteniendo `src/lib/storage/r2.ts` intacto.
2. Soportar dos proveedores controlados por `STORAGE_PROVIDER`:
   - `supabase` *(default cuando no hay credenciales R2)*: usa los buckets `fitness-public-media` (público para catálogo de ejercicios) y `fitness-private-media` (privado con RLS para `avatars/` y `progress/`).
   - `r2`: usa URLs firmadas AWS SigV4 contra Cloudflare R2.
3. Aplicar políticas RLS estrictas en `storage.objects` (`supabase/migrations/0009_supabase_storage_buckets.sql`) alineadas a las **Reglas #12 y #13**.

## Consecuencias
- Validación completa de fotos de perfil, fotos de progreso y catálogo visual de ejercicios sin requerir tarjeta en Cloudflare.
- Migración futura a Cloudflare R2 transparente cambiando `STORAGE_PROVIDER=r2` y cargando sus credenciales.
- Los límites del plan gratuito de Supabase Storage son suficientes para validación; monitorear *egress* al escalar a Fases 2 y 3 (videos y audio).
