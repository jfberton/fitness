import { NextResponse } from 'next/server';
import { createPrivateSignedUrl, isPrivateStorageConfigured } from '@/lib/storage';
import { createClient } from '@/lib/supabase/server';

interface PresignRequestBody {
  key?: string;
  method?: 'GET' | 'PUT';
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  let body: PresignRequestBody;
  try {
    body = (await request.json()) as PresignRequestBody;
  } catch {
    return NextResponse.json({ error: 'Cuerpo JSON inválido.' }, { status: 400 });
  }

  const key = String(body.key ?? '').replace(/^\/+/, '');
  const method = body.method === 'PUT' ? 'PUT' : 'GET';

  const isProgressKey = key.startsWith('progress/');
  const isAvatarKey = key.startsWith('avatars/');

  if (!key || (!isProgressKey && !isAvatarKey)) {
    return NextResponse.json(
      { error: 'Clave de archivo inválida para almacenamiento privado.' },
      { status: 400 }
    );
  }

  // Formato esperado: <prefix>/<ownerId>/<filename>
  const parts = key.split('/');
  const targetUserId = parts[1];
  if (!targetUserId || parts.length < 3) {
    return NextResponse.json({ error: 'Ruta de archivo incompleta.' }, { status: 400 });
  }

  if (isAvatarKey) {
    if (method === 'PUT' && targetUserId !== user.id) {
      return NextResponse.json(
        { error: 'Solo puedes actualizar tu propia foto de perfil.' },
        { status: 403 }
      );
    }
    if (method === 'GET' && targetUserId !== user.id) {
      const [{ data: linkedAsClient }, { data: linkedAsProf }] = await Promise.all([
        supabase.rpc('has_active_link', {
          p_client_id: targetUserId,
          p_professional_id: user.id,
        }),
        supabase.rpc('has_active_link', {
          p_client_id: user.id,
          p_professional_id: targetUserId,
        }),
      ]);
      if (!linkedAsClient && !linkedAsProf) {
        return NextResponse.json(
          { error: 'Sin permiso para ver esta foto de perfil.' },
          { status: 403 }
        );
      }
    }
  } else {
    // Validar Regla #12 y #13: dueño del dato o profesional con vínculo/consentimiento
    if (targetUserId !== user.id) {
      const { data: hasConsent } = await supabase.rpc('has_sharing_consent', {
        p_client_id: targetUserId,
        p_professional_id: user.id,
        p_scope: 'anthropometry',
      });

      const { data: hasTrainingLink } = await supabase.rpc('has_active_link', {
        p_client_id: targetUserId,
        p_professional_id: user.id,
        p_discipline: 'training',
      });

      const authorized =
        method === 'PUT' ? Boolean(hasTrainingLink) : Boolean(hasConsent || hasTrainingLink);
      if (!authorized) {
        return NextResponse.json(
          { error: 'Sin permiso para acceder a este archivo privado.' },
          { status: 403 }
        );
      }
    }
  }

  if (!isPrivateStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          'El almacenamiento privado aún no está configurado en variables de entorno.',
      },
      { status: 503 }
    );
  }

  try {
    const url = await createPrivateSignedUrl({
      key,
      method,
      expiresInSeconds: 300,
    });

    return NextResponse.json({ url });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No se pudo generar la URL firmada.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
