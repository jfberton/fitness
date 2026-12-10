import { SketchNotebook } from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';

const SECTION_TITLES: Record<string, string> = {
  clients: 'Clientes',
  routines: 'Rutinas y Programas',
  exercises: 'Biblioteca de Ejercicios',
  patients: 'Pacientes',
  'nutrition-plans': 'Planes Nutricionales',
  foods: 'Alimentos y Recetas',
  training: 'Mi Entrenamiento',
  nutrition: 'Mi Nutrición y Lista de Súper',
  privacy: 'Privacidad y Consentimientos Compartidos',
  payments: 'Pagos Externos (0% Comisión)',
};

export default async function AppSectionPlaceholderPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const key = slug[0] ?? '';
  const title = SECTION_TITLES[key] ?? 'Sección en preparación';

  return (
    <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-8 text-center">
      <SketchNotebook className="mx-auto h-12 w-12 text-stone-500" />
      <span className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
        {es.app.placeholderBadge}
      </span>
      <h1 className="mt-3 text-xl font-bold text-stone-900">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
        Esta vista ya cuenta con su ruta protegida y estructura modular lista para los próximos
        sprints de la Fase 1.
      </p>
    </div>
  );
}
