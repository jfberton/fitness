'use client';

import { useActionState, useState } from 'react';
import {
  updatePasswordAction,
  updateProfileAction,
  updateRolesAndProfessionalProfileAction,
  type AuthActionState,
} from '@/modules/identity/actions';
import type {
  ActiveContext,
  ProfessionalProfile,
  Profile,
  SystemRole,
} from '@/modules/identity/types';

const initialState: AuthActionState = {};

const ROLE_OPTIONS: Array<{
  role: ActiveContext;
  title: string;
  description: string;
}> = [
  {
    role: 'client',
    title: 'Alumno / Paciente',
    description: 'Sigue tus rutinas, planes nutricionales, progreso y permisos.',
  },
  {
    role: 'trainer',
    title: 'Entrenador',
    description: 'Gestiona clientes, rutinas, ejercicios y pagos externos.',
  },
  {
    role: 'nutritionist',
    title: 'Nutriólogo',
    description: 'Atiende pacientes, planes alimenticios, recetas y evaluaciones.',
  },
];

interface ProfileSettingsPanelProps {
  userId: string;
  email: string | null;
  profile: Profile;
  roles: SystemRole[];
  professionalProfiles: ProfessionalProfile[];
}

export function ProfileSettingsPanel({
  userId,
  email,
  profile,
  roles,
  professionalProfiles,
}: ProfileSettingsPanelProps) {
  const [avatarKey, setAvatarKey] = useState(profile.avatar_r2_key ?? '');
  const [uploadStatus, setUploadStatus] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<ActiveContext[]>(() =>
    ROLE_OPTIONS.map((o) => o.role).filter((r) => roles.includes(r))
  );

  const trainerProf = professionalProfiles.find((p) => p.discipline === 'trainer');
  const nutriProf = professionalProfiles.find((p) => p.discipline === 'nutritionist');

  const [profileState, profileAction, isSavingProfile] = useActionState(
    updateProfileAction,
    initialState
  );
  const [passwordState, passwordAction, isSavingPassword] = useActionState(
    updatePasswordAction,
    initialState
  );
  const [rolesState, rolesAction, isSavingRoles] = useActionState(
    updateRolesAndProfessionalProfileAction,
    initialState
  );

  const toggleRole = (role: ActiveContext) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return;
    setUploadStatus('Solicitando URL firmada en Cloudflare R2...');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetKey = `avatars/${userId}/${Date.now()}-${safeName}`;

    try {
      const res = await fetch('/api/storage/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: targetKey, method: 'PUT' }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadStatus(
          data.error ?? 'R2 no está configurado aún. Puedes guardar tu perfil sin foto.'
        );
        return;
      }

      const uploadRes = await fetch(data.url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
      });

      if (!uploadRes.ok) {
        setUploadStatus('Error al subir la foto de perfil a R2.');
        return;
      }

      setAvatarKey(targetKey);
      setUploadStatus('Foto subida. Haz clic en "Guardar perfil" para aplicarla.');
    } catch {
      setUploadStatus('No se pudo conectar con el servicio de almacenamiento.');
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Mi Perfil</h1>
        <p className="text-xs text-stone-500">
          Administra tus datos personales, contraseña, roles activos y perfil profesional.
        </p>
      </div>

      {/* Card 1: Datos personales y avatar */}
      <form
        action={profileAction}
        className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[3px_3px_0px_#1c1917]"
      >
        <div>
          <h2 className="text-sm font-bold text-stone-900">1. Datos personales</h2>
          <p className="text-xs text-stone-500">{email ?? 'Correo no disponible'}</p>
        </div>

        <input type="hidden" name="avatarR2Key" value={avatarKey} />

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Nombre completo
            </label>
            <input
              name="fullName"
              required
              defaultValue={profile.full_name}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Alias / nombre corto (opcional)
            </label>
            <input
              name="alias"
              defaultValue={profile.alias ?? ''}
              placeholder="Ej. Coach Carlos"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              País (ISO 2 letras)
            </label>
            <input
              name="countryCode"
              maxLength={2}
              defaultValue={profile.country_code}
              placeholder="MX"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm uppercase outline-none focus:border-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Moneda preferida (ISO 3 letras)
            </label>
            <select
              name="preferredCurrency"
              defaultValue={profile.preferred_currency}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
            >
              <option value="USD">USD ($ Dólar)</option>
              <option value="MXN">MXN ($ Peso mexicano)</option>
              <option value="ARS">ARS ($ Peso argentino)</option>
              <option value="COP">COP ($ Peso colombiano)</option>
              <option value="CLP">CLP ($ Peso chileno)</option>
              <option value="EUR">EUR (€ Euro)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700">
            Foto de perfil (R2 opcional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
            className="mt-1 block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-stone-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
          />
          {avatarKey && (
            <p className="mt-1 text-[11px] text-emerald-700">
              Clave de imagen configurada: <code>{avatarKey}</code>
            </p>
          )}
          {uploadStatus && <p className="mt-1 text-[11px] text-stone-500">{uploadStatus}</p>}
        </div>

        {profileState.error && (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {profileState.error}
          </p>
        )}
        {profileState.message && (
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {profileState.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSavingProfile}
          className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          {isSavingProfile ? 'Guardando...' : 'Guardar perfil'}
        </button>
      </form>

      {/* Card 2: Cambiar contraseña */}
      <form
        action={passwordAction}
        className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5"
      >
        <div>
          <h2 className="text-sm font-bold text-stone-900">2. Cambiar contraseña</h2>
          <p className="text-xs text-stone-500">
            Usa al menos 6 caracteres. El cambio se aplica de forma inmediata.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Nueva contraseña
            </label>
            <input
              name="newPassword"
              type="password"
              minLength={6}
              required
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Confirmar contraseña
            </label>
            <input
              name="confirmPassword"
              type="password"
              minLength={6}
              required
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
          </div>
        </div>

        {passwordState.error && (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {passwordState.error}
          </p>
        )}
        {passwordState.message && (
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {passwordState.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSavingPassword}
          className="rounded-xl border-2 border-stone-900 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100 cursor-pointer"
        >
          {isSavingPassword ? 'Actualizando...' : 'Actualizar contraseña'}
        </button>
      </form>

      {/* Card 3: Roles activos y perfil profesional */}
      <form
        action={rolesAction}
        className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5"
      >
        <div>
          <h2 className="text-sm font-bold text-stone-900">
            3. Roles activos y perfil profesional
          </h2>
          <p className="text-xs text-stone-500">
            Puedes activar roles adicionales cuando quieras. Los nuevos roles profesionales
            comienzan como no verificados hasta validación administrativa.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {ROLE_OPTIONS.map((opt) => {
            const checked = selectedRoles.includes(opt.role);
            const alreadyAssigned = roles.includes(opt.role);
            return (
              <label
                key={opt.role}
                className={`rounded-xl border-2 p-3 cursor-pointer transition ${
                  checked
                    ? 'border-stone-900 bg-amber-50/70'
                    : 'border-stone-200 bg-white hover:border-stone-400'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-stone-900">{opt.title}</span>
                  <input
                    type="checkbox"
                    name="roles"
                    value={opt.role}
                    checked={checked}
                    disabled={alreadyAssigned}
                    onChange={() => toggleRole(opt.role)}
                    className="mt-0.5 accent-stone-900"
                  />
                </div>
                {alreadyAssigned && (
                  <input type="hidden" name="roles" value={opt.role} />
                )}
                <p className="mt-1 text-[11px] text-stone-500">{opt.description}</p>
                {alreadyAssigned && (
                  <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                    Activo
                  </span>
                )}
              </label>
            );
          })}
        </div>

        {selectedRoles.includes('trainer') && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-amber-900">
              Perfil de Entrenador
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                name="trainerHeadline"
                defaultValue={trainerProf?.headline ?? ''}
                placeholder="Título o especialidad"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <input
                name="trainerLicense"
                defaultValue={trainerProf?.license_number ?? ''}
                placeholder="Cédula / matrícula (opcional)"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <textarea
              name="trainerBio"
              rows={2}
              defaultValue={trainerProf?.bio ?? ''}
              placeholder="Presentación breve..."
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
            />
          </div>
        )}

        {selectedRoles.includes('nutritionist') && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-900">
              Perfil de Nutriólogo
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                name="nutritionistHeadline"
                defaultValue={nutriProf?.headline ?? ''}
                placeholder="Título o especialidad"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <input
                name="nutritionistLicense"
                defaultValue={nutriProf?.license_number ?? ''}
                placeholder="Cédula / matrícula (opcional)"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <textarea
              name="nutritionistBio"
              rows={2}
              defaultValue={nutriProf?.bio ?? ''}
              placeholder="Presentación breve..."
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
            />
          </div>
        )}

        {rolesState.error && (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {rolesState.error}
          </p>
        )}
        {rolesState.message && (
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {rolesState.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSavingRoles}
          className="rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-xs font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200 cursor-pointer"
        >
          {isSavingRoles ? 'Guardando...' : 'Guardar roles y perfil profesional'}
        </button>
      </form>
    </div>
  );
}
