# ADR-001: Stack Técnico y Estrategia de Costos Cero

- **Estado:** Aceptado
- **Fecha:** 2026-12-09

## Contexto
El proyecto parte con un modelo de negocio gratuito en su núcleo (sin mensualidades obligatorias para profesionales ni usuarios) y necesita validar el MVP con costo operativo mínimo, sin sacrificar escalabilidad para multimedia pesada (biblioteca de +1,300 ejercicios, fotos de progreso y futuros videos/audios en Fases 2 y 3).

## Decisión
1. **Next.js (App Router + TypeScript) + Tailwind CSS** desplegado en **Cloudflare Pages** para obtener SSR/Edge sin servidores dedicados que mantener.
2. **Supabase (Auth + PostgreSQL + RLS)** como base de datos relacional única y motor de autorización a nivel de fila.
3. **Cloudflare R2** para todo almacenamiento de archivos multimedia (cero cargos por *egress*), manteniendo los buckets privados protegidos con URLs firmadas. Se evita saturar el tier gratuito de Supabase Storage.
4. **Capa abstracta `EmailService`** desacoplada para permitir usar **Brevo** o **Resend** según límites gratuitos y entregabilidad por región.

## Consecuencias
- Costo fijo inicial cercano a \$0 USD durante validación y primeros usuarios.
- La lógica de autorización reside en PostgreSQL (RLS), reduciendo superficie de error en endpoints.
- Requiere configurar variables de entorno de Supabase, R2 y proveedor de email por separado en Cloudflare Pages.
