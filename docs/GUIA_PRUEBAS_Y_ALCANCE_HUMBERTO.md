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

## 2. Recorrido guiado paso a paso (qué hacer y qué vas a ver)

Este recorrido sigue una historia completa entre las **4 cuentas de prueba** (entrenador, nutrióloga, alumno y usuario multi-rol) para que puedas probar de corrido todas las pantallas y ver cómo se conectan entre sí.

> **Sugerencia:** seguí los 5 pasos en orden, porque los datos que creás con **Carlos** y **Dra. Laura** son los mismos que después vas a ver y aprobar con **Diego** y con la **Ficha 360°**.

---

### Paso 1 — Entrar como Entrenador (`Carlos Entrenador`)

- **Iniciar sesión:** `trainer.kinesis.demo@mailinator.com` / `Password123!`
- **Qué vas a ver al entrar:** pantalla de bienvenida del **Panel de Entrenador**, cabecera **Kinesis & Vida**, menú lateral izquierdo (`Resumen`, `Clientes`, `Rutinas`, `Biblioteca de Ejercicios`, `Evaluaciones`, `Pagos`) y el aviso de software 100% gratuito sin tarjeta.

1. **Mi Perfil** (hacé clic en **`Carlos Entrenador`** arriba a la derecha):
   - **Qué hacer:** cargá un alias (ej. `Coach Carlos`), tocá **`Subir foto`** (o hacé clic en el círculo), elegí cualquier imagen, arrastrala y usá el zoom para encuadrarla, tocá **`Aplicar recorte`** y luego **`Guardar perfil`**.
   - **Qué vas a ver:** la imagen optimizada y encuadrada dentro del círculo (que persiste al recargar con `F5`). Abajo también ves las opciones para cambiar contraseña y administrar roles/perfil profesional.
2. **Clientes** (menú izquierdo → `Clientes`):
   - **Qué hacer:** revisá la pestaña `Activos`, probá escribir `Diego` en el buscador y alterná a `Pendientes` y `Pausados / Finalizados`. *(No toques `Pausar` ni `Finalizar` sobre Diego así lo seguimos usando).*
   - **Qué vas a ver:** a **Diego Alumno** en `Activos (1)` con el permiso inicial **`Antropometría`** en verde y el botón **`Ver ficha 360°`**.
3. **Biblioteca de Ejercicios** (`Biblioteca de Ejercicios`):
   - **Qué hacer:** probá filtrar por grupo muscular y dificultad; abrí cualquier ejercicio del catálogo para ver sus pasos y consejos técnicos. Luego tocá **`+ Crear ejercicio personalizado`**, creá uno de prueba (ej. `Sentadilla búlgara demo`, grupo `Piernas`) y guardalo.
   - **Qué vas a ver:** los **708 ejercicios base** con sus **ilustraciones animadas** (posición inicial y punto máximo), atribución `Exercise data by RepDB (repdb.co)` y tu ejercicio nuevo marcado como **`Propio`**.
4. **Programas y Rutinas** (`Rutinas`):
   - **Qué hacer:**
     1. En **`1. Nuevo Programa (opcional)`**, creá uno para `Diego Alumno` (ej. `Fuerza Base`, `4` semanas).
     2. Probá en **`Mis Programas`** los botones **`Filtrar rutinas`** y **`Editar`**.
     3. En **`2. Nueva Rutina / Sesión`**, creá una rutina asignada a `Diego Alumno` vinculada a ese programa (ej. `Día 1 - Piernas`, día `Lunes`).
     4. Dentro de la rutina, escribí **`piernas`** en el buscador de ejercicios (filtra por nombre o músculo), elegí tu ejercicio propio y agregalo con `3` series y `10-12` reps.
     5. *(Opcional)* Volvé a **`Biblioteca de Ejercicios`**, abrí tu ejercicio propio y tocá **`Eliminar ejercicio propio`**: **vas a ver** un aviso claro indicando en qué rutina está asignado (con enlace `Ir a Rutinas` y botón para quitarlo de la rutina y borrarlo si querés). *No lo borres todavía si querés verlo con Diego.*
   - **Qué vas a ver:** el programa, la rutina y el ejercicio guardados tras recargar (`F5`).
5. **Evaluaciones Físicas** (`Evaluaciones`):
   - **Qué hacer:** seleccioná `Diego Alumno`, cargá peso, % de grasa, cintura, **cadera**, notas y (si querés) una **foto de progreso**, y tocá **`Guardar evaluación`**. Luego probá **`Editar`** en el registro guardado.
   - **Qué vas a ver:** la evaluación listada con todas las medidas cargadas, la foto privada optimizada (servida con enlace temporal firmado) y la opción de editar o eliminar.
6. **Pagos** (`Pagos`):
   - **Qué hacer:** en **`Mis Servicios y Tarifas`**, creá un servicio con tarifa libre (ej. `Mensualidad Fuerza`, `USD 50.00` mensual). Volvé a **`Historial y Registro de Pagos`**, tocá **`+ Registrar pago externo`**, elegí `Diego Alumno`, ese servicio y método `Efectivo` o `Transferencia bancaria`, y guardá.
   - **Qué vas a ver:** banner verde de `0% de comisión`, tarjeta resumen **`Cobrado en USD (1 pago)`** y el pago registrado con **`Comisión: USD 0.00`**.
7. **Ficha 360° (primera verificación de privacidad):**
   - **Qué hacer:** andá a **`Clientes`** → **`Ver ficha 360°`** de **Diego Alumno** y recorré las 4 pestañas (`Entrenamiento`, `Nutrición`, `Antropometría`, `Notas Clínicas`).
   - **Qué vas a ver:** `Entrenamiento` y `Antropometría` muestran los datos que recién cargaste; **`Nutrición` y `Notas Clínicas` aparecen bloqueadas** con el cartel **`Acceso restringido (Regla #13)`** (Diego aún no autorizó compartirlas con Carlos).
8. Cerrá sesión con el botón **`Cerrar sesión`** arriba a la derecha.

---

### Paso 2 — Entrar como Nutrióloga (`Dra. Laura Nutrióloga`)

- **Iniciar sesión:** `nutri.kinesis.demo@mailinator.com` / `Password123!`
- **Qué vas a ver al entrar:** menú lateral del **Panel de Nutriólogo** (`Resumen`, `Pacientes`, `Planes Nutricionales`, `Alimentos / Recetas`, `Evaluaciones`, `Pagos`).

1. **Pacientes** (`Pacientes`):
   - **Qué vas a ver:** a **Diego Alumno** en `Activos (1)` con chip **`Solo disciplina propia`**.
2. **Alimentos / Recetas** (`Alimentos / Recetas`):
   - **Qué hacer:** filtrá los **60 alimentos globales en español** por grupo equivalente (proteína magra, verdura, fruta, etc.). Creá 1 alimento propio (**`+ Nuevo alimento`**) y 1 receta en la pestaña **`Recetas`** (**`+ Nueva receta`**).
   - **Qué vas a ver:** los alimentos globales **no** muestran botón `Eliminar` (están protegidos); tus alimentos y recetas propios **sí**.
3. **Planes Nutricionales** (`Planes Nutricionales`):
   - **Qué hacer:** creá un plan para `Diego Alumno` (ej. `Plan Recomposición`, `2000 kcal`, `140` prot, `200` carbs, `65` grasas). Agregale 2 o 3 alimentos/recetas en distintos tiempos de comida (ej. Desayuno y Almuerzo).
   - **Qué vas a ver:** insignia **`Guardado automático al añadir o quitar comidas`**, unidad por defecto `porción` y **barras de progreso de calorías y macros** actualizándose en vivo.
4. **Evaluaciones Nutricionales** (`Evaluaciones`):
   - **Qué hacer:** seleccioná `Diego Alumno`, cargá peso, estatura, cintura, historia dietética y una **nota clínica** de prueba, y guardá. Probá **`Editar`** en el registro guardado.
   - **Qué vas a ver:** aviso verde sobre privacidad de `clinical_notes` (Regla #13) y el registro guardado (totalmente separado de las evaluaciones físicas del entrenador).
5. **Pagos** (`Pagos`):
   - **Qué vas a ver primero:** la lista está vacía (**no aparece** el pago de `USD 50.00` de Carlos — cada profesional solo ve sus propios cobros).
   - **Qué hacer:** creá un servicio (ej. `Consulta nutrición`, `USD 30.00`) y registrá un pago externo en efectivo para `Diego Alumno`.
   - **Qué vas a ver:** el pago registrado con **`Comisión: USD 0.00`**.
6. Cerrá sesión con **`Cerrar sesión`**.

---

### Paso 3 — Entrar como Alumno / Paciente (`Diego Alumno`)

- **Iniciar sesión:** `alumno.kinesis.demo@mailinator.com` / `Password123!`
- **Qué vas a ver al entrar:** vista **mobile-first** (podés achicar la ventana del navegador o probarlo desde el celular) con **barra inferior fija**: `Inicio`, `Entreno`, `Nutrición`, `Privacidad`, `Pagos`.

1. **Entreno** (`Entreno`):
   - **Qué hacer:** en **`Entrenar`**, elegí la rutina que creó Carlos, cargá pesos/reps y tocá **`Finalizar y guardar entreno`**. Luego entrá a **`Historial`**, tocá **`Ver detalle`** y revisá **`Progreso`**.
   - **Qué vas a ver:** en `Historial` se despliegan los ejercicios y series registradas (`kg × reps`, `RIR`/`RPE`); en `Progreso` aparece la evaluación física que cargó Carlos.
2. **Nutrición** (`Nutrición`):
   - **Qué hacer:**
     - En **`Mi Plan`**, revisá el plan de Dra. Laura y tocá un alimento para ver sus **equivalentes**.
     - En **`Lista Súper`**, alterná entre `1 día` y `7 días` y marcá algún ítem como comprado.
     - En **`Registro Diario`**, cargá adherencia (`1–5`), agua, sueño, pasos y guardá.
   - **Qué vas a ver:** los totales diarios de calorías/macros, la lista de compras que escala entre 1 y 7 días y el registro diario guardado.
3. **Privacidad y Consentimientos** (`Privacidad`):
   - **Qué hacer:** confirmá que aparecen **Carlos Entrenador** y **Dra. Laura Nutrióloga** en `Mis profesionales activos`. En la matriz de permisos de **Carlos Entrenador**, **activá** los switches de **`Planes nutricionales y adherencia`** y **`Notas clínicas y evaluaciones nutricionales`**. Recargá (`F5`).
   - **Qué vas a ver:** los 4 switches quedan activos en verde y persisten al recargar.
4. **Pagos** (`Pagos`):
   - **Qué hacer:** revisá el listado (ves **los 2 pagos**: `USD 50.00` de Carlos y `USD 30.00` de Dra. Laura, ambos con `$0.00` de comisión). Tocá **`+ Reportar pago`**, reportá una transferencia (ej. `USD 10.00`) para **Carlos Entrenador** y guardá.
   - **Qué vas a ver:** el nuevo pago aparece con estado **`Pendiente de confirmar`** (el alumno no puede autoconfirmarlo).
5. Cerrá sesión con **`Cerrar sesión`**.

---

### Paso 4 — Verificar la Ficha 360° en vivo y confirmar el pago (`Carlos Entrenador`)

- **Iniciar sesión:** `trainer.kinesis.demo@mailinator.com` / `Password123!`

1. **Ficha 360° con permisos otorgados:**
   - **Qué hacer:** andá a **`Clientes`** → **`Ver ficha 360°`** de **Diego Alumno**. **Copiá la URL completa** de la barra del navegador (`/app/professional/client/...`) para el Paso 5.
   - **Qué vas a ver:** ahora los **4 chips superiores están en verde (`✓`)**, y en **`Nutrición`** y **`Notas Clínicas`** ya ves el plan de Dra. Laura, el registro diario y la nota clínica de Diego. *(Si más tarde Diego apaga esos switches desde `Privacidad`, el acceso se vuelve a bloquear al instante).*
2. **Confirmar pago reportado:**
   - **Qué hacer:** andá a **`Pagos`**, buscá el bloque amarillo **`Pagos pendientes por confirmar (1)`** y tocá **`Confirmar recibido`** en el pago de `USD 10.00` de Diego.
   - **Qué vas a ver:** el total cobrado pasa a `USD 60.00` (`2 pagos`) y la comisión sigue siendo **`USD 0.00`**.
3. Cerrá sesión con **`Cerrar sesión`**.

---

### Paso 5 — Probar Multi-Rol y Seguridad / Aislamiento (`Sofía Multidisciplinaria`)

- **Iniciar sesión:** `multi.kinesis.demo@mailinator.com` / `Password123!`

1. **Cambio de rol sin cerrar sesión:**
   - **Qué hacer:** en la barra superior, alterná entre **`Entrenador`**, **`Nutriólogo`** y **`Alumno / Paciente`**. Estando en `Alumno / Paciente`, recargá la página (`F5`).
   - **Qué vas a ver:** la interfaz cambia al instante entre dashboard profesional (menú lateral colapsable) y app móvil (barra inferior), y al recargar mantiene la última vista elegida.
2. **Prueba de seguridad / aislamiento (Regla #12):**
   - **Qué hacer:** pegá en el navegador la **URL de la Ficha 360° de Diego** que copiaste en el Paso 4 (`/app/professional/client/...`) y presioná Enter.
   - **Qué vas a ver:** pantalla **`Acceso no disponible — No tienes un vínculo activo con este cliente o paciente`**, sin mostrar ningún dato, nombre ni evaluación de Diego.
3. **Prueba de ruta protegida (sin sesión):**
   - **Qué hacer:** tocá **`Cerrar sesión`** e intentá entrar directo a `/app/trainer/clients`.
   - **Qué vas a ver:** redirección automática a `/login`.

---

## 3. Qué ya está listo para probar (Fase 1 — Core Gratuito Multidisciplinario)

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

## 4. Reglas de negocio ya verificadas en Fase 1

- **Software 100% gratuito y sin mensualidades obligatorias** para entrenadores, nutriólogos y usuarios finales.
- **Precios libres** definidos por cada profesional.
- **0% de comisión** en pagos externos (efectivo o transferencia bancaria), garantizado tanto en la interfaz como en la base de datos.
- **Privacidad y protección estricta de datos** mediante Row Level Security (RLS) en PostgreSQL y URLs firmadas para archivos privados.
- **Consentimiento explícito, granular y revocable** para compartir información entre profesionales de distintas disciplinas.

---

## 5. Qué queda pendiente del plan original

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
