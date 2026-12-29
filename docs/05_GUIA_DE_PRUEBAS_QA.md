# 05. Guía Viva de Pruebas QA (Fase 1 — MVP)

> [!IMPORTANT]
> **Regla de mantenimiento de este documento (SIN historial interno):**
> - Este archivo refleja **únicamente el estado actual** de las funcionalidades existentes.
> - **No guardar historial de cambios acá.** Cuando una funcionalidad se modifica:
>   1. Se actualiza la prueba correspondiente **en su lugar** (pasos, qué vas a ver y qué debería pasar).
>   2. Si esa prueba ya estaba marcada como `[x] Verificada`, se vuelve a cambiar a `[!] Pendiente de re-verificar` (o `[ ] Pendiente` si cambió de raíz).
>   3. El historial cronológico de **qué se modificó y por qué** se registra en [00_BITACORA.md](file:///d:/ATP/Berton/Documentos/Desarrollo/Trabajos/Fitness/docs/00_BITACORA.md).

**Leyenda de estados:**
- `[ ] Pendiente` — Aún no verificada.
- `[x] Verificada` — Probada y funcionando según lo esperado.
- `[!] Pendiente de re-verificar` — Estaba verificada, pero la funcionalidad se modificó y debe volver a probarse.

---

## 1. Checklist previo al despliegue y pruebas online

1. **Base de datos en Supabase (SQL Editor, en orden):**
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_auth_trigger_and_rls_hardening.sql`
   - `supabase/migrations/0003_invitations_and_rls_cancel.sql`
   - `supabase/migrations/0004_coaching_repdb_catalog.sql`
   - `supabase/seed_repdb_exercises.sql` *(opcional/local — no versionado en Git por licencia RepDB; ver nota abajo)*
   - `supabase/migrations/0005_nutrition_seed_and_rls.sql` *(incluye catálogo base de 60 alimentos en español)*
   - `supabase/migrations/0006_billing_rls_update.sql`
   - `supabase/migrations/0007_grant_authenticated_privileges.sql`
   - `supabase/migrations/0008_profile_alias.sql`
   - `supabase/migrations/0009_supabase_storage_buckets.sql`
   - `supabase/migrations/0010_grant_service_role_privileges.sql`
   - `supabase/seed_demo.sql` *(solo entorno de pruebas — crea/confirma los 4 usuarios demo de abajo)*
2. **Variables de entorno en Cloudflare** (ver referencia en `.env.example`):
   - **Obligatorias:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (URL real de despliegue en Cloudflare).
   - **Correo transaccional:** `EMAIL_PROVIDER` (`console`, `brevo` o `resend`), `EMAIL_API_KEY`, `EMAIL_FROM_ADDRESS`. *(En `console`, los enlaces de invitación se registran en logs y no se envía correo real.)*
   - **Cloudflare R2 (multimedia):** `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_PUBLIC`, `R2_BUCKET_PRIVATE`, `R2_PUBLIC_BASE_URL`, `NEXT_PUBLIC_R2_PUBLIC_BASE_URL`. *(Si no se configuran aún, las pruebas básicas funcionan pero la carga/visualización de fotos privadas y media R2 devolverá error controlado.)*
3. **Configuración de Auth en Supabase:**
   - Agregar la URL real de despliegue en **Authentication → URL Configuration** (`Site URL` y `Redirect URLs` incluyendo `<URL>/auth/callback`).
4. **Despliegue en Cloudflare (OpenNext):**
   - `npm run build:cf` (genera `.open-next/`)
   - `npm run deploy:cf` (despliega con `wrangler.toml`)

> [!NOTE]
> El catálogo visual de ejercicios RepDB (`public/exercises/flat/*.webp` y `supabase/seed_repdb_exercises.sql`) está excluido del repositorio por `.gitignore` debido a licencia RepDB. En pruebas online sin esas imágenes en R2, los ejercicios personalizados y el resto de flujos funcionan con normalidad (y si cargás el seed SQL o subís las imágenes al bucket público de R2 con `NEXT_PUBLIC_R2_PUBLIC_BASE_URL`, se mostrarán también las animaciones).

---

## 2. Usuarios de prueba (uno por rol + usuario multi-rol)

Definidos en `supabase/seed_demo.sql` (autocontenido e idempotente). **Contraseña para todos:** `Password123!`

| Alias | Email | Roles asignados | Vínculos iniciales |
| :--- | :--- | :--- | :--- |
| **Carlos Entrenador** | `trainer.kinesis.demo@mailinator.com` | `trainer` (verificado) | Entrenamiento activo con **Diego Alumno** + consentimiento inicial `anthropometry` |
| **Dra. Laura Nutrióloga** | `nutri.kinesis.demo@mailinator.com` | `nutritionist` (verificado) | Nutrición activa con **Diego Alumno** (sin consentimientos cruzados aún) |
| **Diego Alumno** | `alumno.kinesis.demo@mailinator.com` | `client` | Vinculado a Carlos (entreno) y Dra. Laura (nutrición) |
| **Sofía Multidisciplinaria** | `multi.kinesis.demo@mailinator.com` | `trainer` + `nutritionist` + `client` | Sin vínculos (ideal para probar selector de contexto y pruebas negativas RLS) |

> **Tip para pruebas cruzadas:** Abrí **dos ventanas** (una normal y otra de incógnito, o distintos navegadores) para mantener logueados en simultáneo a un profesional y al alumno, y ver los cambios en tiempo real al recargar.

---

## 3. Bloque A — Autenticación, Onboarding Multi-Rol y Layout Dual

### QA-AUTH-01 — Inicio de sesión y redirección por rol
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Todos → `/login` → `/app`
- **Descripción y pasos:**
  1. Entrar a `/login`.
  2. Iniciar sesión con `trainer.kinesis.demo@mailinator.com` / `Password123!`.
- **Qué vas a ver:** Formulario limpio con estética *sketch*, luego redirección a `/app` con cabecera **Kinesis & Vida**, menú lateral izquierdo (`Resumen`, `Clientes`, `Rutinas`, `Biblioteca de Ejercicios`, `Evaluaciones`, `Pagos`), tarjeta **Panel de Entrenador**, insignia gratuita (`Software 100% gratuito • 0% comisión en pagos externos`) y botón `Cerrar sesión`.
- **Qué debería pasar:** Acceso inmediato sin pedir tarjeta ni suscripción (**Reglas #1, #2 y #10**). El texto de bienvenida ya no debe mencionar próximos sprints.

### QA-AUTH-02 — Registro de cuenta nueva y Onboarding Multi-Rol
- **Estado:** `[ ] Pendiente`
- **Rol / Ruta:** Nuevo usuario → `/register` → `/onboarding`
- **Descripción y pasos:**
  1. Ir a `/register` y crear una cuenta nueva (con email real o confirmado manualmente desde Supabase Auth si no hay proveedor de correo configurado).
  2. Al ingresar por primera vez, completar `/onboarding` seleccionando simultáneamente `Alumno / Paciente`, `Entrenador` y `Nutriólogo`.
  3. Completar título/especialidad y enviar `Guardar y entrar a mi espacio`.
- **Qué vas a ver:** Aviso de gestión gratuita sin tarjeta (`noCardNotice`), tarjetas seleccionables para los 3 roles, campos opcionales de perfil profesional (`headline`, `license`, `bio`) y redirección a `/app`.
- **Qué debería pasar:** Se crean `user_roles` para los 3 roles elegidos y registros en `professional_profiles`, marcando `onboarding_completed = true`. El usuario no queda bloqueado por ningún paywall.

### QA-AUTH-03 — Selector de contexto activo (usuario multi-rol)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Multi-rol (`multi.kinesis.demo@mailinator.com`) → `/app`
- **Descripción y pasos:**
  1. Iniciar sesión con **Sofía Multidisciplinaria**.
  2. En la barra superior, alternar entre los botones `Entrenador`, `Nutriólogo` y `Alumno / Paciente`.
  3. Recargar la página (`F5`) para validar persistencia de cookie `active_context`.
- **Qué vas a ver:**
  - En `Entrenador` / `Nutriólogo`: **sidebar lateral colapsable** (botón `←` / `→`) con los enlaces de la disciplina activa.
  - En `Alumno / Paciente`: **layout mobile-first** más angosto con **barra inferior fija** de 5 íconos (`Inicio`, `Entreno`, `Nutrición`, `Privacidad`, `Pagos`).
- **Qué debería pasar:** El cambio ocurre sin cerrar sesión y sin colisión de datos entre roles; la selección persiste al recargar.

### QA-AUTH-04 — Recuperación de contraseña
- **Estado:** `[ ] Pendiente`
- **Rol / Ruta:** Público → `/forgot-password`
- **Descripción y pasos:**
  1. Desde `/login`, hacer clic en `¿Olvidaste tu contraseña?`.
  2. Ingresar un correo y enviar `Enviar enlace de recuperación`.
- **Qué vas a ver:** Mensaje neutral de confirmación (`Si el correo existe en nuestra plataforma, recibirás un enlace para restablecer tu contraseña.`).
- **Qué debería pasar:** No revela si un correo existe o no en la base de datos. Con email/SMTP configurado en Supabase, envía el enlace de recuperación.

### QA-AUTH-05 — Protección de rutas privadas y cierre de sesión
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** No autenticado → `/app`, `/app/trainer/clients`, `/app/client/privacy`
- **Descripción y pasos:**
  1. Cerrar sesión con el botón `Cerrar sesión`.
  2. Intentar navegar manualmente a `/app/trainer/clients` y `/app/client/privacy`.
- **Qué vas a ver:** Redirección automática hacia `/login`.
- **Qué debería pasar:** Ninguna ruta bajo `/app/*` expone datos sin sesión activa.

### QA-AUTH-06 — Mi Perfil (datos, alias, contraseña, foto con recorte/zoom y roles)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Autenticado → `/app/profile` (desde el nombre de usuario o `Perfil` en la barra superior)
- **Descripción y pasos:**
  1. Hacer clic en tu nombre (o `Perfil` en móvil) en la barra superior para abrir `/app/profile`.
  2. Hacer clic en el **círculo de foto de perfil** o en `Subir foto` / `Cambiar foto`, elegir una imagen, arrastrar para encuadrar, probar el zoom (`−`, slider, `+`, `Centrar`) y tocar `Aplicar recorte`.
  3. En **1. Datos personales**, editar `Alias / nombre corto`, `País` o `Moneda preferida` y guardar.
  4. Probar cambiar contraseña en **2. Cambiar contraseña** (solo en una cuenta de prueba).
  5. En **3. Roles activos y perfil profesional**, activar un rol adicional si falta o actualizar título/cédula/bio y guardar.
- **Qué vas a ver:** Círculo de vista previa de avatar (con iniciales o imagen recortada) y botones `Cambiar foto` / `Quitar foto`, modal `Ajustar foto de perfil` con encuadre y zoom en tiempo real, 3 tarjetas claras (`Datos personales`, `Cambiar contraseña`, `Roles activos y perfil profesional`), estado `Activo` en roles ya asignados y mensajes de confirmación en verde.
- **Qué debería pasar:** Los cambios persisten tras recargar (`F5`), los nuevos roles profesionales comienzan como no verificados (`unverified`), y con Supabase Storage (`0009`) o R2 configurado la foto recortada se sube a `avatars/<userId>/...` y se muestra vía URL firmada al recargar.

---

## 4. Bloque B — Rol Entrenador (`trainer`)

Usuario sugerido: `trainer.kinesis.demo@mailinator.com` (Carlos Entrenador).

### QA-TRN-01 — Cartera de clientes, pestañas y buscador
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Entrenador → `/app/trainer/clients`
- **Descripción y pasos:**
  1. Abrir `Clientes` en el menú lateral.
  2. Verificar la pestaña `Activos`, probar el buscador por nombre y alternar a `Pendientes` y `Pausados / Finalizados`.
- **Qué vas a ver:** Título `Cartera de Clientes`, botón `+ Invitar cliente`, pestañas con contadores (`Activos (1)` incluyendo a **Diego Alumno**), chips de `Permisos recibidos` (`Antropometría`), botón `Ver ficha 360°`, y acciones `Pausar` / `Finalizar`.
- **Qué debería pasar:** La búsqueda filtra en vivo y los badges reflejan exactamente los consentimientos activos en `data_sharing_consents`.

### QA-TRN-02 — Envío de invitación y cancelación de pendiente
- **Estado:** `[ ] Pendiente`
- **Rol / Ruta:** Entrenador → `/app/trainer/clients`
- **Descripción y pasos:**
  1. Hacer clic en `+ Invitar cliente`.
  2. Ingresar el correo de un usuario (ej. un email de prueba o `multi.kinesis.demo@mailinator.com`) y enviar.
  3. Ir a la pestaña `Pendientes` y verificar que aparece la solicitud; probar cancelar una invitación si deseas revertirla.
- **Qué vas a ver:** Nueva entrada en `Pendientes` con estado `Esperando aceptación del cliente` (o invitación por correo pendiente) y botón para cancelar.
- **Qué debería pasar:** Se crea la solicitud en Supabase (`client_professional_links` o `professional_invitations`). Con `EMAIL_PROVIDER=console`, el link `/app/invite/[token]` queda registrado en logs del servidor; si el correo pertenece a una cuenta existente, se vincula como pendiente.

### QA-TRN-03 — Biblioteca de ejercicios y creación personalizada
- **Estado:** `[!] Pendiente de re-verificar`
- **Rol / Ruta:** Entrenador → `/app/trainer/exercises`
- **Descripción y pasos:**
  1. Abrir `Biblioteca de Ejercicios`.
  2. Probar filtros de búsqueda, parte del cuerpo, dificultad y `Solo míos`.
  3. Hacer clic en `+ Crear ejercicio personalizado`, completar nombre, grupo muscular/dificultad y enlace de video opcional, y guardar.
  4. Intentar eliminar un ejercicio propio **en uso** dentro de una rutina y verificar el aviso; luego probar eliminarlo con `Quitar de estas rutinas y eliminar` (o quitándolo desde Rutinas).
- **Qué vas a ver:** Título `Biblioteca de Ejercicios (total)`, los 708 ejercicios globales de RepDB con animaciones WebP y atribución `Exercise data by RepDB (repdb.co)`. Si intentas borrar un ejercicio propio usado en alguna rutina, aparece un aviso listando las rutinas afectadas (con enlace `Ir a Rutinas` y botón `Quitar de estas rutinas y eliminar`).
- **Qué debería pasar:** Nunca falla en silencio al eliminar un ejercicio referenciado; permite revisarlo en Rutinas o desvincularlo y eliminarlo de forma segura sin afectar ejercicios globales.

### QA-TRN-04 — Constructor de programas y rutinas
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Entrenador → `/app/trainer/routines`
- **Descripción y pasos:**
  1. Crear un programa opcional en `1. Nuevo Programa (opcional)` (ej. `Hipertrofia 8 semanas`, cliente `Diego Alumno` o plantilla general).
  2. Revisar la sección `Mis Programas`: probar `Filtrar rutinas`, `Editar` (cambiar título/semanas/notas) y `Eliminar` (sobre un programa de prueba).
  3. Crear una rutina asignada a `Diego Alumno` (vinculada o no a un programa).
  4. Seleccionar la rutina creada, buscar un ejercicio **por nombre o por parte del cuerpo** (ej. `piernas`, `pecho`) y agregarlo configurando series, reps objetivo, descanso y RIR/RPE.
  5. Probar quitar un ejercicio o eliminar una rutina de prueba.
- **Qué vas a ver:** Sección `Mis Programas` con contador de rutinas vinculadas y acciones (`Filtrar rutinas`, `Editar`, `Eliminar`), listado de `Mis Rutinas` con etiqueta del programa asociado y buscador que filtra por nombre y grupo muscular en español.
- **Qué debería pasar:** Los datos persisten tras recargar (`F5`), borrar un programa no borra sus rutinas (`ON DELETE SET NULL`), y la rutina queda visible inmediatamente en la vista `Entreno` de **Diego Alumno** (`QA-CLI-01`).

### QA-TRN-05 — Evaluaciones físicas, edición/borrado y subida privada en R2
- **Estado:** `[!] Pendiente de re-verificar`
- **Rol / Ruta:** Entrenador → `/app/trainer/assessments`
- **Descripción y pasos:**
  1. Seleccionar `Diego Alumno`, completar fecha, peso, % de grasa, cintura, **cadera**, pecho, brazo, muslo y notas, y guardar evaluación.
  2. Probar `Editar` sobre la evaluación guardada (modificar peso o notas y guardar cambios) y `Eliminar` sobre una evaluación de prueba.
  3. Adjuntar una imagen de progreso antes de guardar (bucket privado `fitness-private-media` vía Supabase Storage o R2).
- **Qué vas a ver:** Formulario `Registrar nueva evaluación` (incluyendo **`Cadera (cm)`**), historial inferior mostrando todas las medidas cargadas, botones `Editar` y `Eliminar` (en evaluaciones creadas por el profesional actual) y estado de URL firmada.
- **Qué debería pasar:** La evaluación se crea, actualiza y elimina en `physical_assessments` (sin afectar `nutritional_assessments` de la nutrióloga). La foto privada se sube mediante `POST /api/storage/presign` y se sirve con URL firmada de corta duración (**Regla #12**).

### QA-TRN-06 — Servicios libres y pagos externos (0% comisión)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Entrenador → `/app/trainer/payments`
- **Descripción y pasos:**
  1. Ir a la pestaña `Servicios` y crear un servicio con tarifa libre y moneda elegida (ej. `Mensualidad Fuerza`, `50.00 USD` o `MXN`/`ARS`).
  2. Volver a `Pagos`, hacer clic en `+ Registrar pago externo`, seleccionar a `Diego Alumno`, el servicio recién creado y método `Efectivo` o `Transferencia bancaria`.
  3. Si **Diego Alumno** reportó un pago pendiente (`QA-CLI-05`), confirmarlo o rechazarlo desde aquí.
- **Qué vas a ver:** Banner verde `0% de comisión en pagos externos • Pasarela integrada opcional (Fase 2)`, resumen por moneda y tabla de pagos con columna/detalle de comisión `$0.00` (0%).
- **Qué debería pasar:** Precios libres sin imposición (**Regla #3**), `platform_fee_minor = 0` forzado en BD y UI (**Regla #4**), y sin ninguna restricción por no usar pasarela (**Regla #5**).

---

## 5. Bloque C — Rol Nutriólogo (`nutritionist`)

Usuario sugerido: `nutri.kinesis.demo@mailinator.com` (Dra. Laura Nutrióloga).

### QA-NUT-01 — Cartera de pacientes
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/patients`
- **Descripción y pasos:**
  1. Abrir `Pacientes` en el menú lateral.
  2. Revisar pestañas `Activos`, `Pendientes`, `Pausados / Finalizados`, buscador y acciones `Ver ficha 360°`, `Pausar` y `Finalizar`.
- **Qué vas a ver:** Título `Cartera de Pacientes`, botón `+ Invitar paciente` y a **Diego Alumno** en `Activos` con chip `Solo disciplina propia` (hasta que otorgue permisos adicionales).
- **Qué debería pasar:** Lista solo pacientes vinculados por disciplina `nutrition` y respeta la ausencia de consentimientos cruzados (**Regla #13**).

### QA-NUT-02 — Invitar paciente
- **Estado:** `[ ] Pendiente`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/patients`
- **Descripción y pasos:**
  1. Hacer clic en `+ Invitar paciente` y enviar una invitación a un correo de prueba.
  2. Revisar pestaña `Pendientes` y probar la cancelación de una invitación pendiente.
- **Qué vas a ver:** Solicitud listada en `Pendientes` con botón para cancelar.
- **Qué debería pasar:** Igual comportamiento que `QA-TRN-02`, pero con `discipline = 'nutrition'`.

### QA-NUT-03 — Biblioteca de alimentos, equivalentes y recetas
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/foods`
- **Descripción y pasos:**
  1. Verificar que existan alimentos globales en español (seed `0005`, 60 alimentos en 6 grupos equivalentes).
  2. Filtrar por búsqueda y grupo equivalente (`proteina_magra`, `cereal_sin_grasa`, `grasa_saludable`, `verdura`, `fruta`, `lacteo`).
  3. Crear un alimento personalizado con `+ Nuevo alimento`.
  4. Cambiar a la pestaña `Recetas` y crear una receta con `+ Nueva receta` agregando ingredientes dinámicos.
- **Qué vas a ver:** Pestañas `Alimentos` y `Recetas`, filtros por grupo equivalente y modales de alta.
- **Qué debería pasar:** Los alimentos globales **no** muestran opción de borrado (ni permiten edición por RLS); los alimentos y recetas propios sí pueden crearse y eliminarse.

### QA-NUT-04 — Constructor de planes nutricionales y comidas
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/plans`
- **Descripción y pasos:**
  1. Crear un plan nutricional asignado a `Diego Alumno` con metas de kcal y macros.
  2. Agregar al menos 2–3 alimentos o recetas en distintos tiempos de comida (ej. Desayuno, Almuerzo, Cena).
  3. Observar cómo se actualizan las barras de progreso de calorías y macros en vivo y confirmar que la unidad por defecto dice `porción`.
- **Qué vas a ver:** Formulario `Nuevo plan nutricional`, insignia `Guardado automático al añadir o quitar comidas`, unidad por defecto `porción`, barras `MacroProgressBar` (`kcal`, proteínas, carbohidratos, grasas) y comidas agrupadas por tiempo.
- **Qué debería pasar:** Cada comida se guarda automáticamente sin botón general extra, persiste tras recargar y queda visible como plan activo en `Nutrición` de **Diego Alumno** (`QA-CLI-02`).

### QA-NUT-05 — Evaluaciones nutricionales e historia clínica
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/assessments`
- **Descripción y pasos:**
  1. Seleccionar `Diego Alumno`, completar fecha, peso, estatura, cintura, historia dietética y notas clínicas, y guardar.
  2. Probar `Editar` sobre la evaluación guardada (modificar peso/notas y guardar cambios) y `Eliminar` sobre una evaluación de prueba.
- **Qué vas a ver:** Aviso verde explícito **Regla #13** indicando que `clinical_notes` es privado y solo visible para otros profesionales con consentimiento explícito del paciente, más el historial inferior con botones `Editar` y `Eliminar`.
- **Qué debería pasar:** Se crea, edita y elimina en `nutritional_assessments`. Carlos Entrenador **no** puede ver estas notas clínicas en la Vista 360° hasta que Diego active `clinical_notes` (`QA-MULTI-02`).

### QA-NUT-06 — Servicios libres y pagos externos (0% comisión)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Nutriólogo → `/app/nutritionist/payments`
- **Descripción y pasos:**
  1. Crear un servicio (ej. `Consulta inicial nutrición`, tarifa libre y moneda elegida).
  2. Registrar un pago externo en efectivo o transferencia para `Diego Alumno`.
- **Qué vas a ver:** Misma interfaz de `Servicios y Pagos Externos` con banner de `0% de comisión`, resumen por moneda y registro visible en el historial.
- **Qué debería pasar:** Comisión `0` (**Regla #4**), precios libres (**Regla #3**), y visibilidad únicamente de los pagos propios de la nutrióloga (aislamiento respecto a Carlos Entrenador).

---

## 6. Bloque D — Rol Alumno / Paciente (`client`)

Usuario sugerido: `alumno.kinesis.demo@mailinator.com` (Diego Alumno). Probar idealmente en tamaño de pantalla móvil (o DevTools responsive).

### QA-CLI-01 — Ejecución de entrenamiento y registro de progreso
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno → `/app/client/training`
- **Descripción y pasos:**
  1. Abrir la pestaña `Entrenar`, seleccionar la rutina asignada por Carlos (`QA-TRN-04`).
  2. Editar repeticiones, peso (kg), RIR y RPE de las series, y guardar la sesión.
  3. Ir a `Historial`, hacer clic en `Ver detalle` en la sesión y revisar el desglose por ejercicio y serie; luego revisar `Progreso`.
- **Qué vas a ver:** Interfaz mobile-first con 3 pestañas (`Entrenar`, `Historial`, `Progreso`), botón `Ver detalle` / `Ocultar detalle` en cada sesión del historial mostrando cada ejercicio con sus series (`kg × reps`, `RIR`/`RPE`). Si hay ejercicios RepDB, se muestra la atribución `Exercise data by RepDB (repdb.co)`.
- **Qué debería pasar:** La sesión queda guardada en `workout_sessions`, aparece en `Historial` con el detalle expandible completo y se refleja en la Vista 360° si corresponde (**Regla #13**).

### QA-CLI-02 — Plan nutricional, equivalentes y lista de súper
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno → `/app/client/nutrition`
- **Descripción y pasos:**
  1. En `Mi Plan`, revisar el plan activo creado por Dra. Laura (`QA-NUT-04`) y tocar un alimento para consultar sus equivalentes del mismo grupo.
  2. Ir a `Lista Súper` y alternar entre `1 día` y `7 días`, marcando ítems como comprados.
  3. Ir a `Registro Diario`, cargar adherencia (1–5), hidratación (`water_ml`) y notas, y guardar.
- **Qué vas a ver:** Tarjetas de totales (`kcal`, `Prot`, carbs, grasas), sugerencias de equivalentes, lista consolidada con checkboxes y formulario diario.
- **Qué debería pasar:** Las cantidades de la lista de súper escalan correctamente entre 1 y 7 días y el registro diario persiste en `nutrition_logs`.

### QA-CLI-03 — Bandeja de invitaciones y gestión de vínculos
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno → `/app/client/privacy`
- **Descripción y pasos:**
  1. Abrir `Privacidad` en la barra inferior.
  2. Revisar `1. Invitaciones pendientes` (aceptar o rechazar una invitación enviada desde `QA-TRN-02` / `QA-NUT-02`).
  3. Revisar `2. Mis profesionales activos` (Entrenadores y Nutriólogos) y probar `Pausar` y reactivar / `Finalizar vínculo`.
- **Qué vas a ver:** Secciones numeradas (`1. Invitaciones pendientes`, `2. Mis profesionales activos`, `Vínculos en pausa` si aplica) con botones `Aceptar`, `Rechazar`, `Pausar` y `Finalizar vínculo`.
- **Qué debería pasar:** Al aceptar una invitación, el profesional aparece en activos y puede operar con el alumno; al pausar o finalizar, pierde acceso activo inmediatamente.

### QA-CLI-04 — Matriz de consentimientos granulares (Regla #13)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno → `/app/client/privacy`
- **Descripción y pasos:**
  1. En la sección de matriz de permisos, localizar a **Carlos Entrenador** y **Dra. Laura Nutrióloga**.
  2. Activar y desactivar los 4 switches granulares:
     - `Medidas corporales y progreso físico` (`anthropometry`)
     - `Rutinas y sesiones de entrenamiento` (`workouts`)
     - `Planes nutricionales y adherencia` (`nutrition_plans`)
     - `Notas clínicas y evaluaciones nutricionales` (`clinical_notes`)
  3. Recargar la página (`F5`) para confirmar que el estado persiste.
- **Qué vas a ver:** Aviso superior sobre **Regla #13** y toggles claros por profesional y por módulo.
- **Qué debería pasar:** Cada toggle actualiza `data_sharing_consents` en tiempo real; al desactivar un permiso (`revoked_at` establecido), el acceso cruzado del profesional se corta de inmediato.

### QA-CLI-05 — Historial y reporte de pago externo
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno → `/app/client/payments`
- **Descripción y pasos:**
  1. Verificar el historial unificado de pagos registrados por Carlos y Dra. Laura.
  2. Hacer clic en `+ Reportar pago`, elegir un profesional activo, método (`Transferencia bancaria` o `Efectivo`), monto y moneda, y enviar.
- **Qué vas a ver:** Banner verde `$0 comisión`, botón `+ Reportar pago` y el nuevo pago listado con estado **Pendiente** (a la espera de confirmación por parte del profesional).
- **Qué debería pasar:** El alumno solo puede crear pagos externos en estado `pending` con `platform_fee_minor = 0`; no puede autoconfirmar el pago ni crear pagos `'gateway'` (**Reglas #4 y #5**).

---

## 7. Bloque E — Atención Multidisciplinaria 360° y Seguridad RLS

### QA-MULTI-01 — Vista 360° con acceso denegado por defecto (Regla #13)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Entrenador → `/app/professional/client/[clientId]` (desde `Ver ficha 360°` de Diego Alumno)
- **Descripción y pasos:**
  1. Logueado como **Carlos Entrenador**, asegurarse de que **Diego Alumno** NO tenga activados `nutrition_plans` ni `clinical_notes` para Carlos.
  2. Abrir `Ver ficha 360°` de Diego.
  3. Revisar las 4 pestañas: `Entrenamiento`, `Nutrición`, `Antropometría`, `Notas Clínicas`.
- **Qué vas a ver:**
  - `Entrenamiento` y `Antropometría` (con consentimiento inicial en el seed): muestran datos reales.
  - `Nutrición` y `Notas Clínicas`: muestran la tarjeta bloqueada **`Acceso restringido (Regla #13)`** con ícono de escudo y chips superiores en gris (`✕`).
- **Qué debería pasar:** Ningún dato nutricional ni clínico de Dra. Laura se filtra en pantalla ni en el payload de respuesta.

### QA-MULTI-02 — Otorgamiento y revocación en vivo de consentimiento (Regla #13)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Alumno (`/app/client/privacy`) + Entrenador (`/app/professional/client/[clientId]`)
- **Descripción y pasos:**
  1. Como **Diego Alumno**, activar `nutrition_plans` y `clinical_notes` para **Carlos Entrenador**.
  2. Como **Carlos Entrenador**, recargar la Vista 360° de Diego y abrir las pestañas `Nutrición` y `Notas Clínicas`.
  3. Volver a **Diego Alumno**, **revocar** ambos permisos.
  4. Recargar nuevamente la Vista 360° como Carlos.
- **Qué vas a ver:**
  - Tras otorgar: chips superiores en verde (`✓`) y visualización del plan nutricional/adherencia y notas clínicas.
  - Tras revocar: retorno inmediato al estado `Acceso restringido (Regla #13)`.
- **Qué debería pasar:** El otorgamiento y la revocación tienen efecto inmediato respaldado por PostgreSQL RLS (`has_sharing_consent`).

### QA-MULTI-03 — Aislamiento estricto entre usuarios no vinculados (Regla #12)
- **Estado:** `[x] Verificada`
- **Rol / Ruta:** Multi-rol sin vínculos (`multi.kinesis.demo@mailinator.com`) → `/app/professional/client/[diegoClientId]`
- **Descripción y pasos:**
  1. Copiar la URL `/app/professional/client/[clientId]` de **Diego Alumno** obtenida desde la sesión de Carlos.
  2. Cerrar sesión o usar otra ventana logueada como **Sofía Multidisciplinaria** (sin vínculo con Diego) y abrir esa URL directamente.
- **Qué vas a ver:** Pantalla de acceso no encontrado / sin permiso (sin mostrar nombre, país, rutinas, planes ni pagos de Diego).
- **Qué debería pasar:** RLS y la consulta server-side bloquean por completo cualquier fuga de datos entre usuarios no vinculados (**Regla #12**).

### QA-MULTI-04 — Validación de regla 0% comisión en pagos externos (Regla #4)
- **Estado:** `[ ] Pendiente`
- **Rol / Ruta:** Entrenador / Nutriólogo + SQL Editor de Supabase (opcional)
- **Descripción y pasos:**
  1. Con al menos un pago en efectivo y uno por transferencia registrados, verificar en UI que la comisión mostrada sea siempre `$0.00`.
  2. *(Opcional técnico)* En Supabase SQL Editor, consultar:
     ```sql
     SELECT id, payment_method, status, amount_minor_units, platform_fee_minor, net_amount_minor, currency_code
     FROM public.payment_records
     ORDER BY created_at DESC
     LIMIT 20;
     ```
- **Qué vas a ver:** Todos los registros con `payment_method IN ('cash', 'bank_transfer')` tienen `platform_fee_minor = 0` y `net_amount_minor = amount_minor_units`.
- **Qué debería pasar:** Ningún pago externo puede tener comisión distinta de `0` (garantizado por `CHECK` constraint en BD).

---

## 8. Registro rápido de hallazgos durante QA (solo temporales)

Cuando detectes un fallo durante las pruebas, anótalo temporalmente aquí (o pásalo en el chat) indicando:
- **ID de prueba:** (ej. `QA-TRN-05`)
- **Qué pasó vs. qué debería pasar**
- **Severidad:** Crítico (viola una de las 14 reglas / RLS) / Bug funcional / Mejora UI

Una vez corregido, se borra la nota temporal, se actualiza la prueba en su sección correspondiente y se registra el cambio y motivo en [00_BITACORA.md](file:///d:/ATP/Berton/Documentos/Desarrollo/Trabajos/Fitness/docs/00_BITACORA.md).
