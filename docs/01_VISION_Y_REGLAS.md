# 01. Visión, Pilares, Roles y Reglas de Negocio

## 1. Visión del Ecosistema
Construir un **ecosistema global de fitness, nutrición y bienestar** de alcance internacional que conecte en una misma plataforma gratuita en su núcleo a:
- **Entrenadores personales y preparadores físicos**
- **Nutriólogos y especialistas en nutrición** (protagonistas al mismo nivel que los entrenadores)
- **Usuarios finales / alumnos / pacientes**
- **Instructores invitados** (clases especiales, talleres, eventos)
- **DJs y productores musicales** (sesiones y música con licencia comercial)
- **Proveedores comerciales / marcas** (suplementos, equipamiento, indumentaria, alimentos saludables)
- **Administradores de gimnasios y centros deportivos**

## 2. Principio Fundamental
**Software de gestión 100% gratuito** para entrenadores, nutriólogos y usuarios finales.  
La plataforma **no cobra suscripciones ni mensualidades obligatorias** por el uso del software de gestión profesional. La monetización ocurre exclusivamente a través de **actividades comerciales voluntarias y opcionales** (pasarela integrada opcional, canales de contenido, clase especial de la semana, marketplace de insumos y marketplace musical).

---

## 3. Tres Modalidades de Atención Obligatorias
Desde la arquitectura de datos y la experiencia de usuario, la plataforma soporta de forma nativa estas 3 modalidades:
1. **Entrenador independiente:** Atención de entrenamiento personalizado (rutinas, ejercicios, cargas, progreso físico).
2. **Nutriólogo independiente:** Atención nutricional personalizada (planes alimenticios, equivalentes, recetas, evaluación nutricional, hábitos).
3. **Atención multidisciplinaria:** Entrenamiento y nutrición coordinados sobre un mismo usuario/paciente, con compartición de datos **estrictamente sujeta a consentimiento explícito y revocable del usuario** (Regla #13).

---

## 4. Seis Pilares del Ecosistema
1. **Gestión profesional gratuita:**
   - *Entrenadores:* gestión de clientes, biblioteca de ejercicios (+1,300 base + personalizados), constructor de rutinas y programas, registro de entrenamientos, progreso físico y evaluaciones.
   - *Nutriólogos:* gestión de pacientes, biblioteca de alimentos/recetas/equivalentes, creador de planes nutricionales, lista de súper automática, evaluaciones nutricionales, consultas y seguimiento de adherencia/hábitos.
2. **Pasarela de pagos opcional:**
   - Pagos externos (efectivo, transferencia bancaria directa) = **0% de comisión** sin limitar ninguna funcionalidad del software.
   - Pasarela integrada opcional = comisión transparente y configurable por transacción.
3. **Canales individuales de contenido *(Fase 2)*:**
   - Membresías mensuales, clases sueltas, programas, talleres, sesiones en vivo y videos on-demand.
   - Suscripciones independientes por canal con esquema de *revenue share* para creadores.
4. **Clase especial de la semana *(Fase 2)*:**
   - Producto editorial propio de la plataforma (con instructores invitados y DJs).
   - Membresía colectiva mensual o compra individual por clase; completamente independiente de los canales individuales.
5. **Marketplace de insumos *(Fase 3)*:**
   - Precios diferenciados por perfil: **Usuario General** vs. **Preferencial Entrenador** vs. **Preferencial Nutriólogo**.
   - Descuentos por volumen, promociones y programa de afiliados/referidos transparente.
6. **Marketplace musical *(Fase 3)*:**
   - Catálogo de DJs y productores musicales con sesiones, paquetes y licencias/derechos de uso comercial para clases y gimnasios, con *revenue share*.

---

## 5. Ocho Roles del Sistema
Un mismo usuario (`profiles`) puede poseer **múltiples roles simultáneos** mediante la tabla `user_roles`:
1. `admin`: Administración global de la plataforma, moderación, configuración de comisiones y auditoría.
2. `trainer`: Entrenador personal / preparador físico.
3. `nutritionist`: Nutriólogo / dietista / especialista en nutrición.
4. `client`: Usuario final / alumno / paciente.
5. `guest_instructor`: Instructor invitado para clases especiales o talleres.
6. `dj_producer`: DJ o productor musical.
7. `vendor`: Proveedor comercial en el marketplace de insumos.
8. `gym_admin`: Administrador de gimnasio o centro deportivo.

---

## 6. Las 14 Reglas de Negocio NO NEGOCIABLES
> [!CAUTION]
> El incumplimiento de cualquiera de estas 14 reglas constituye un **ERROR CRÍTICO en QA** y bloquea cualquier despliegue a producción.

1. **Software de gestión gratuito:** Todas las herramientas core de gestión para entrenadores, nutriólogos y clientes son 100% gratuitas.
2. **Sin mensualidades obligatorias:** Prohibido cobrar suscripciones obligatorias para entrenadores o nutriólogos por operar su cartera de clientes/pacientes.
3. **Precios libres:** Cada profesional define libremente las tarifas de sus servicios de entrenamiento o nutrición.
4. **0% comisión en pagos externos:** Los pagos registrados en efectivo o transferencia bancaria externa generan `0` comisión de plataforma (`platform_fee_minor = 0`).
5. **Pasarela integrada opcional:** El uso de la pasarela de pago integrada es estrictamente voluntario; no usarla jamás restringe funciones core.
6. **Independencia de productos de contenido:** Los canales individuales de profesionales y la Clase Especial de la Semana son productos y suscripciones independientes entre sí.
7. **Precios preferenciales en marketplace:** Entrenadores y nutriólogos verificados acceden a precios preferenciales diferenciados respecto al usuario general.
8. **Remuneración a creadores:** Instructores, profesionales y DJs/productores reciben remuneración justa y trazable por el contenido o música comercializada.
9. **Comisiones transparentes y configurables:** Todo fee de plataforma es explícito, auditable en el Ledger y parametrizable sin hardcodeo opaco.
10. **Sin compras atadas:** Ninguna compra adicional (insumos, canales, pasarela) puede ser requisito obligatorio para usar el software gratuito.
11. **Permisos estrictos por producto contratado:** El acceso a contenidos, planes o servicios corresponde exclusivamente al producto o vínculo activo.
12. **Protección estricta de datos:** Datos personales, nutricionales, físicos, clínicos y financieros están protegidos bajo RLS estricto y URLs firmadas para media privada.
13. **Consentimiento explícito y revocable entre profesionales:** El acceso compartido de información entre profesionales (ej. entrenador <-> nutriólogo sobre un mismo cliente/paciente) requiere autorización explícita, granular y revocable por parte del usuario (`data_sharing_consents`).
14. **Independencia profesional y bienestar:** Las recomendaciones comerciales o de afiliados nunca deben comprometer el bienestar del usuario ni la independencia del criterio profesional.

---

## 7. Checklist de QA y Criterios de Validación

### Clasificación de Hallazgos
- **Error Crítico (Blocker):** Violación a cualquiera de las 14 reglas no negociables, fuga de datos entre usuarios (fallo de RLS), cobro indebido en pago externo, acceso entre profesionales sin consentimiento activo.
- **Bug Funcional:** Comportamiento incorrecto respecto a la especificación del sprint en curso.
- **Pendiente (Scope futuro):** Funcionalidad perteneciente a Fases 2 o 3 (no debe implementarse ni reportarse como bug en Fase 1, pero sí validarse que los contratos actuales la soporten).

### Criterios Obligatorios de Verificación
- [ ] **Reglas 1, 2, 10:** Un entrenador y un nutriólogo pueden registrarse, crear planes/rutinas y gestionar clientes ilimitados sin tarjeta ni suscripción.
- [ ] **Reglas 3, 4, 5:** Un profesional puede definir precios libres y registrar pagos en efectivo/transferencia con `platform_fee_minor = 0` sin restricciones.
- [ ] **Regla 12:** Ninguna consulta a Supabase retorna datos de otro usuario sin relación activa y permiso RLS validado.
- [ ] **Regla 13:** Un entrenador vinculado al mismo alumno que un nutriólogo NO ve planes nutricionales ni evaluaciones nutricionales a menos que exista un registro `granted = true` y no revocado en `data_sharing_consents` para ese módulo. Al revocar, el acceso desaparece inmediatamente.
- [ ] **Multi-rol:** Un mismo usuario puede tener rol `trainer` + `nutritionist` + `client` sin colisiones de sesión ni de datos.
- [ ] **Preparación Global (i18n / Multi-moneda / Multi-país):** Montos almacenados en `amount_minor_units` (enteros) + `currency_code` ISO 4217; textos preparados para internacionalización (`es` por defecto).
