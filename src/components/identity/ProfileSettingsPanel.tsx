'use client';

import { useActionState, useRef, useState } from 'react';
import { AvatarCropperModal } from '@/components/identity/AvatarCropperModal';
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
  initialAvatarUrl?: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileSettingsPanel({
  userId,
  email,
  profile,
  roles,
  professionalProfiles,
  initialAvatarUrl = null,
}: ProfileSettingsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarKey, setAvatarKey] = useState(profile.avatar_r2_key ?? '');
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(initialAvatarUrl);
  const [cropperSrc, setCropperSrc] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadIsError, setUploadIsError] = useState(false);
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

  const openCropperForFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropperSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  async function handleConfirmCrop({
    blob,
    contentType,
    extension,
    previewDataUrl,
  }: {
    blob: Blob;
    contentType: string;
    extension: 'webp' | 'jpg';
    previewDataUrl: string;
  }) {
    setCropperSrc(null);
    setAvatarPreviewUrl(previewDataUrl);
    setUploadIsError(false);
    const sizeKb = Math.max(1, Math.round(blob.size / 1024));
    setUploadStatus(`Subiendo foto optimizada (${sizeKb} KB)...`);
    const targetKey = `avatars/${userId}/avatar.${extension}`;

    try {
      const res = await fetch('/api/storage/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: targetKey, method: 'PUT' }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadIsError(true);
        setUploadStatus(
          data.error
            ? `${data.error} Vista previa aplicada localmente (${sizeKb} KB).`
            : 'El almacenamiento aún no está configurado.'
        );
        return;
      }

      const uploadRes = await fetch(data.url, {
        method: 'PUT',
        body: blob,
        headers: { 'Content-Type': contentType },
      });

      if (!uploadRes.ok) {
        setUploadIsError(true);
        setUploadStatus('Error al subir la foto de perfil.');
        return;
      }

      setAvatarKey(targetKey);
      setUploadIsError(false);
      setUploadStatus(
        `Foto optimizada (${sizeKb} KB, ${extension.toUpperCase()}) y subida. Haz clic en "Guardar perfil" para aplicarla.`
      );
    } catch {
      setUploadIsError(true);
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

        {/* Avatar circular con vista previa y editor de encuadre/zoom */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-stone-900 bg-amber-100 shadow-[3px_3px_0px_#1c1917] cursor-pointer"
            title="Cambiar foto de perfil"
          >
            {avatarPreviewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarPreviewUrl}
                alt={profile.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-xl font-extrabold text-stone-800">
                {getInitials(profile.alias || profile.full_name)}
              </span>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-stone-900/75 py-1 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
              Cambiar
            </span>
          </button>

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-stone-800">Foto de perfil</p>
            <p className="text-[11px] text-stone-500">
              Haz clic en el círculo o en el botón para elegir una imagen y ajustar su zoom y
              encuadre.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => openCropperForFile(e.target.files?.[0])}
              className="hidden"
            />
            <div className="flex flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border-2 border-stone-900 bg-amber-200 px-3 py-1 text-xs font-bold text-stone-900 hover:bg-amber-300 cursor-pointer"
              >
                {avatarPreviewUrl ? 'Cambiar foto' : 'Subir foto'}
              </button>
              {(avatarPreviewUrl || avatarKey) && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarPreviewUrl(null);
                    setAvatarKey('');
                    setUploadStatus('Foto quitada. Haz clic en "Guardar perfil" para confirmar.');
                    setUploadIsError(false);
                  }}
                  className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Quitar foto
                </button>
              )}
            </div>
            {uploadStatus && (
              <p
                className={`text-[11px] ${
                  uploadIsError ? 'text-amber-800' : 'text-emerald-700'
                }`}
              >
                {uploadStatus}
              </p>
            )}
          </div>
        </div>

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

      {cropperSrc && (
        <AvatarCropperModal
          imageSrc={cropperSrc}
          onCancel={() => setCropperSrc(null)}
          onConfirm={handleConfirmCrop}
        />
      )}
    </div>
  );
}
