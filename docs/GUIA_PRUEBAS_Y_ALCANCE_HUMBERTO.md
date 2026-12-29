# Guía de Pruebas y Alcance — Kinesis & Vida (Fase 1 MVP)

Documento preparado para **Humberto** con los accesos de prueba, el recorrido completo de las funcionalidades ya disponibles online y el resumen de lo que queda pendiente según el plan original.

---

## 1. Acceso online y usuarios de prueba

**URL de prueba:** [https://fitness.fede-berton.workers.dev/login](https://fitness.fede-berton.workers.dev/login)

Los datos de prueba están reiniciados en limpio (conservando los **708 ejercicios animados de RepDB** y los **60 alimentos base en español**).

**Contraseña para todas las cuentas:** `Password123!`

| Rol / Perfil | Nombre | Correo electrónico | Situación inicial |
| :--- | :--- | :--- | :--- |
| **Entrenador** | Carlos Entrenador | `trainer.kinesis.demo@mailinator.com` | Vinculado activamente con **Diego Alumno** (entrenamiento) y permiso inicial de *Antropometría*. |
| **Nutrióloga** | Dra. Laura Nutrióloga | `nutri.kinesis.demo@mailinator.com` | Vinculada activamente con **Diego Alumno** (nutrición), sin permisos cruzados inicialmente. |
| **Alumno / Paciente** | Diego Alumno | `alumno.kinesis.demo@mailinator.com` | Atendido en paralelo por **Carlos** (entreno) y **Dra. Laura** (nutrición). |
| **Multi-Rol** | Sofía Multidisciplinaria | `multi.kinesis.demo@mailinator.com` | Tiene los 3 roles (`Entrenador` + `Nutrióloga` + `Alumno`) y **sin vínculos** (ideal para probar cambio de vista y seguridad/aislamiento). |

> **Tip para probar flujos entre profesionales y alumno:** podés abrir dos ventanas del navegador (una normal y otra de incógnito) para mantener logueados al mismo tiempo, por ejemplo, a **Carlos** y a **Diego**.

---

## 2. Qué ya está listo para probar (Fase 1 — Core Gratuito Multidisciplinario)

### A. Acceso, Multi-Rol y Mi Perfil
- **Inicio de sesión y cierre de sesión** sin muros de pago ni tarjeta de crédito.
- **Selector de contexto activo (Multi-Rol):** con **Sofía** (o con cualquier usuario que tenga más de un rol), podés alternar desde la barra superior entre `Entrenador`, `Nutriólogo` y `Alumno / Paciente` sin cerrar sesión.
  - En vistas profesionales: panel denso con menú lateral colapsable.
  - En vista alumno: experiencia *mobile-first* con barra de navegación inferior fija.
- **Mi Perfil (`/app/profile`):** accesible haciendo clic en tu nombre (o `Perfil` en móvil) en la barra superior. Permite:
  - Editar nombre completo, **alias / nombre corto**, país y moneda preferida.
  - **Foto de perfil circular** con editor interactivo para **arrastrar, agrandar/achicar (zoom) y encuadrar** la imagen (compresión automática a WebP liviano y sobrescritura al cambiarla).
  - **Cambiar contraseña**.
  - **Activar roles adicionales** y completar/editar perfil profesional (título/especialidad, cédula/matrícula y bio).

### B. Módulo Entrenadores (`Carlos Entrenador`)
- **Cartera de Clientes (`/app/trainer/clients`):** pestañas `Activos`, `Pendientes` y `Pausados / Finalizados`, buscador por nombre, indicadores de permisos otorgados por el alumno, acciones (`Pausar`, `Finalizar`) y acceso a la **Ficha Multidisciplinaria 360°**.
- **Biblioteca de Ejercicios (`/app/trainer/exercises`):**
  - **708 ejercicios globales** en español (catálogo RepDB Free Tier) con **ilustraciones animadas** (posición inicial y punto máximo), instrucciones paso a paso y consejos técnicos.
  - Filtros por nombre, grupo muscular, dificultad y `Solo propios`.
  - Alta de **ejercicios personalizados** (con enlace opcional de video externo).
  - Protección inteligente al eliminar ejercicios propios: si un ejercicio está usado en alguna rutina, avisa en cuáles rutinas aparece, enlaza a Rutinas y permite quitarlo y eliminarlo en un solo paso.
  - *Atribución visible en la app: Exercise data by RepDB (repdb.co).*
- **Programas y Rutinas (`/app/trainer/routines`):**
  - **Mis Programas:** crear, listar, filtrar rutinas por programa, editar y eliminar (borrar un programa no borra sus rutinas).
  - **Constructor de Rutinas:** crear plantillas o asignar rutinas a clientes por día de la semana; buscador de ejercicios por **nombre o grupo muscular en español** (ej. `piernas`, `pecho`); configuración de series, repeticiones objetivo, descanso, RIR/RPE y notas.
- **Evaluaciones Físicas (`/app/trainer/assessments`):**
  - Registro, **edición y eliminación** de evaluaciones (peso, % de grasa, cintura, **cadera**, pecho, brazo, muslo y notas).
  - Datos independientes de las evaluaciones de nutrición.
  - Carga de **fotos de progreso privadas** comprimidas automáticamente a WebP y servidas con URLs firmadas de corta duración.
- **Servicios y Pagos Externos (`/app/trainer/payments`):**
  - Catálogo libre de servicios y tarifas en múltiples monedas (`USD`, `MXN`, `ARS`, `COP`, `CLP`, `EUR`).
  - Registro de pagos en efectivo o transferencia bancaria con **0% de comisión** (`$0.00` siempre).
  - Confirmación/rechazo de pagos reportados como pendientes por los alumnos y opción de reembolso.

### C. Módulo Nutriólogos (`Dra. Laura Nutrióloga`)
- **Cartera de Pacientes (`/app/nutritionist/patients`):** gestión de vínculos de nutrición, buscador, estado de consentimientos recibidos y acceso a la **Ficha 360°**.
- **Alimentos, Equivalentes y Recetas (`/app/nutritionist/foods`):**
  - **60 alimentos base en español** organizados en 6 grupos equivalentes (proteína magra, cereal/leguminosa, grasa saludable, verdura, fruta, lácteo). Los alimentos globales están protegidos contra edición/borrado.
  - Creación y borrado de **alimentos personalizados** y **recetas** con ingredientes dinámicos.
- **Planes Nutricionales (`/app/nutritionist/plans`):**
  - Creación de planes con metas de calorías y macronutrientes.
  - Asignación de alimentos/recetas por tiempo de comida (Desayuno, Colaciones, Almuerzo, Cena) con **barras de progreso en vivo** y guardado automático al añadir o quitar comidas.
- **Evaluaciones Nutricionales e Historia Clínica (`/app/nutritionist/assessments`):**
  - Registro, **edición y eliminación** de evaluaciones antropométricas, historia dietética y **notas clínicas privadas** (protegidas bajo Regla #13).
- **Servicios y Pagos Externos (`/app/nutritionist/payments`):**
  - Totalmente aislado de los cobros de otros profesionales; tarifas libres y **0% de comisión** en pagos externos.

### D. App Alumno / Paciente (`Diego Alumno`)
- **Mi Entrenamiento (`/app/client/training`):**
  - Ejecución de rutinas asignadas cargando repeticiones, peso (kg), RIR y RPE por serie.
  - **Historial** con botón **`Ver detalle`** para desplegar los ejercicios y series de cada sesión.
  - **Progreso** con visualización de evaluaciones físicas y autoevaluación.
- **Mi Nutrición (`/app/client/nutrition`):**
  - **Mi Plan:** vista de comidas y calorías/macros totales, con sugerencia automática de **alimentos equivalentes** del mismo grupo.
  - **Lista de Súper automática:** consolidada para `1 día` o `7 días` con casillas de verificación.
  - **Registro Diario:** adherencia (1 a 5), hidratación (ml), sueño (hrs), pasos y notas.
- **Privacidad y Consentimientos (`/app/client/privacy`):**
  - Bandeja de invitaciones pendientes (`Aceptar` / `Rechazar`) y gestión de profesionales activos (`Pausar` / `Finalizar vínculo`).
  - **Matriz granular de 4 permisos por profesional (Regla #13):**
    1. Medidas corporales y progreso físico (`anthropometry`)
    2. Rutinas y sesiones de entrenamiento (`workouts`)
    3. Planes nutricionales y adherencia (`nutrition_plans`)
    4. Notas clínicas y evaluaciones nutricionales (`clinical_notes`)
  - Revocación con **efecto inmediato**.
- **Mis Pagos (`/app/client/payments`):**
  - Historial unificado de pagos a sus profesionales (`$0` comisión).
  - Opción **`+ Reportar pago`** (queda en estado *Pendiente de confirmar* hasta que el profesional lo valide).

### E. Atención Multidisciplinaria 360° y Seguridad
- **Ficha 360° (`/app/professional/client/[id]`):** accesible desde la cartera de cada profesional. Muestra las 4 pestañas (`Entrenamiento`, `Nutrición`, `Antropometría`, `Notas Clínicas`), pero **bloquea automáticamente** cualquier módulo que el alumno no haya autorizado explícitamente (`Acceso restringido — Regla #13`).
- **Aislamiento total entre usuarios no vinculados (Regla #12):** si **Sofía** (sin vínculo con Diego) intenta abrir la URL de la ficha de Diego, el sistema bloquea el acceso sin filtrar ningún dato.

---

## 3. Reglas de negocio ya verificadas en Fase 1

- **Software 100% gratuito y sin mensualidades obligatorias** para entrenadores, nutriólogos y usuarios finales.
- **Precios libres** definidos por cada profesional.
- **0% de comisión** en pagos externos (efectivo o transferencia bancaria), garantizado tanto en la interfaz como en la base de datos.
- **Privacidad y protección estricta de datos** mediante Row Level Security (RLS) en PostgreSQL y URLs firmadas para archivos privados.
- **Consentimiento explícito, granular y revocable** para compartir información entre profesionales de distintas disciplinas.

---

## 4. Qué queda pendiente del plan original

### A. Cierre técnico de Fase 1 (MVP)
- **Correos transaccionales reales (`Brevo` o `Resend`):** actualmente el sistema está preparado para ambos proveedores, pero falta conectar las credenciales de envío real para validar punta a punta:
  - Confirmación de registro de cuentas nuevas.
  - Recuperación de contraseña por correo.
  - Envío y aceptación de invitaciones por correo electrónico (entrenador ↔ cliente y nutriólogo ↔ paciente).
- **Entornos y dominio final:** hoy todo corre en un entorno unificado de pruebas en Cloudflare Workers. Queda separar entornos **QA / Producción** y configurar el **dominio definitivo**.
- **Escalamiento futuro de almacenamiento (Cloudflare R2):** actualmente las fotos de perfil, fotos de progreso e imágenes de ejercicios se almacenan en **Supabase Storage** (gratis y sin requerir tarjeta). La arquitectura ya tiene una capa abstracta lista para migrar a **Cloudflare R2** cuando el volumen lo justifique, sin rehacer código.
- **Panel administrativo (`admin`):** hoy la verificación de matrículas profesionales (`verified` / `unverified`) existe en la base de datos, pero aún no cuenta con una interfaz web de backoffice para que el administrador gestione aprobaciones.
- **Definiciones de producto para revisar con el cliente:**
  - Si un usuario puede **quitar roles** desde Mi Perfil cuando no tiene clientes/pacientes activos (hoy puede activar roles adicionales y editar su perfil profesional).
  - Si el registro de pagos o evaluaciones requiere algún campo adicional (por ejemplo, adjuntar comprobante de transferencia o múltiples fotos por evaluación).

### B. Fase 2 — Monetización Opcional y Contenido *(pendiente, planificada después de cerrar Fase 1)*
- **Pasarela de pagos integrada opcional** con webhooks idempotentes, comisiones configurables y libro mayor (*ledger*).
- **Canales individuales de profesionales:** suscripciones mensuales, venta de clases/talleres/programas y reparto de ingresos (*revenue share*).
- **Clase Especial de la Semana:** producto editorial semanal con instructores invitados y DJs (membresía colectiva mensual y compra unitaria independiente de los canales).

### C. Fase 3 — Marketplaces e Internacionalización *(pendiente, planificada después de Fase 2)*
- **Marketplace de insumos:** catálogo de proveedores (`vendor`), precios diferenciados (**Usuario General** vs. **Preferencial Entrenador** vs. **Preferencial Nutriólogo**), descuentos por volumen y programa de afiliados.
- **Marketplace musical para DJs/productores:** subida y streaming seguro de sesiones/pistas, licencias de uso comercial y reparto de regalías.
- **Panel de Gimnasios (`gym_admin`):** gestión de centros deportivos y equipos multidisciplinarios.
- **Internacionalización completa (i18n):** soporte multi-idioma y multi-país completo más allá de la base actual en español.
