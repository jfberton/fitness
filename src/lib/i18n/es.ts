export const es = {
  brand: {
    name: 'Kinesis & Vida',
    tagline: 'Ecosistema gratuito de entrenamiento, nutrición y bienestar',
    freeBadge: 'Software 100% gratuito • 0% comisión en pagos externos',
  },
  auth: {
    loginTitle: 'Bienvenido de vuelta',
    loginSubtitle: 'Accede a tu espacio de entrenamiento, nutrición o gestión profesional.',
    registerTitle: 'Crea tu cuenta gratuita',
    registerSubtitle: 'Sin mensualidades obligatorias ni tarjeta de crédito.',
    forgotTitle: 'Recuperar contraseña',
    forgotSubtitle: 'Te enviaremos un enlace seguro para restablecer tu acceso.',
    fullNameLabel: 'Nombre completo',
    fullNamePlaceholder: 'Ej. Sofía Martínez',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@correo.com',
    passwordLabel: 'Contraseña',
    passwordPlaceholder: 'Mínimo 6 caracteres',
    loginButton: 'Iniciar sesión',
    registerButton: 'Crear cuenta gratis',
    forgotButton: 'Enviar enlace de recuperación',
    noAccount: '¿Aún no tienes cuenta?',
    hasAccount: '¿Ya tienes cuenta?',
    forgotLink: '¿Olvidaste tu contraseña?',
    backToLogin: 'Volver a iniciar sesión',
    checkEmailReset:
      'Si el correo existe en nuestra plataforma, recibirás un enlace para restablecer tu contraseña.',
    checkEmailConfirm:
      '¡Cuenta creada! Revisa tu bandeja de entrada para confirmar tu correo o inicia sesión si ya está activa.',
  },
  onboarding: {
    title: '¿Cómo usarás la plataforma?',
    subtitle:
      'Puedes elegir uno o varios roles simultáneos. Siempre podrás cambiar de vista sin cerrar sesión.',
    noCardNotice:
      'Gestión ilimitada 100% gratuita. Nunca te pediremos tarjeta para trabajar con tus clientes o pacientes.',
    roles: {
      client: {
        title: 'Alumno / Paciente',
        description: 'Sigue tus rutinas, planes nutricionales, progreso físico y controla tus permisos.',
      },
      trainer: {
        title: 'Entrenador',
        description: 'Gestiona clientes, diseña rutinas, biblioteca de ejercicios y registra pagos externos.',
      },
      nutritionist: {
        title: 'Nutriólogo',
        description: 'Atiende pacientes, crea planes alimenticios, recetas, lista de súper y evaluaciones.',
      },
    },
    profDetailsTitle: 'Tu perfil profesional',
    headlineLabel: 'Título o especialidad',
    headlinePlaceholderTrainer: 'Ej. Entrenador de fuerza y recomposición corporal',
    headlinePlaceholderNutritionist: 'Ej. Nutriólogo clínico y deportivo',
    licenseLabel: 'Cédula / Matrícula profesional (opcional)',
    licensePlaceholder: 'Ej. CED-123456',
    bioLabel: 'Presentación breve (opcional)',
    bioPlaceholder: 'Cuenta brevemente tu enfoque de trabajo...',
    submitButton: 'Guardar y entrar a mi espacio',
    selectAtLeastOne: 'Selecciona al menos un rol para continuar.',
  },
  app: {
    contextLabel: 'Vista activa',
    contexts: {
      trainer: 'Entrenador',
      nutritionist: 'Nutriólogo',
      client: 'Alumno / Paciente',
    },
    logout: 'Cerrar sesión',
    nav: {
      trainer: [
        { key: 'overview', label: 'Resumen', href: '/app' },
        { key: 'clients', label: 'Clientes', href: '/app/trainer/clients' },
        { key: 'routines', label: 'Rutinas', href: '/app/trainer/routines' },
        { key: 'exercises', label: 'Biblioteca de Ejercicios', href: '/app/trainer/exercises' },
        { key: 'assessments', label: 'Evaluaciones', href: '/app/trainer/assessments' },
        { key: 'payments', label: 'Pagos', href: '/app/trainer/payments' },
      ],
      nutritionist: [
        { key: 'overview', label: 'Resumen', href: '/app' },
        { key: 'patients', label: 'Pacientes', href: '/app/nutritionist/patients' },
        { key: 'plans', label: 'Planes Nutricionales', href: '/app/nutritionist/plans' },
        { key: 'foods', label: 'Alimentos / Recetas', href: '/app/nutritionist/foods' },
        { key: 'assessments', label: 'Evaluaciones', href: '/app/nutritionist/assessments' },
        { key: 'payments', label: 'Pagos', href: '/app/nutritionist/payments' },
      ],
      client: [
        { key: 'home', label: 'Inicio', href: '/app' },
        { key: 'training', label: 'Entreno', href: '/app/client/training' },
        { key: 'nutrition', label: 'Nutrición', href: '/app/client/nutrition' },
        { key: 'privacy', label: 'Privacidad', href: '/app/client/privacy' },
        { key: 'payments', label: 'Pagos', href: '/app/client/payments' },
      ],
    },
    welcome: {
      trainerTitle: 'Panel de Entrenador',
      trainerDesc:
        'Tu espacio de trabajo está listo. En el próximo sprint conectarás clientes, rutinas y tu biblioteca de ejercicios.',
      nutritionistTitle: 'Panel de Nutriólogo',
      nutritionistDesc:
        'Tu consultorio digital está listo. En el próximo sprint gestionarás pacientes, planes nutricionales y listas de súper.',
      clientTitle: 'Tu espacio de bienestar',
      clientDesc:
        'Aquí verás tus rutinas, tu plan nutricional y tendrás control total sobre qué información compartes con cada profesional.',
    },
    placeholderBadge: 'Disponible en próximos sprints',
    multidisciplinaryNote:
      'Recuerda: ningún profesional puede ver los datos de otra disciplina sin tu consentimiento explícito y revocable (Regla #13).',
  },
} as const;
