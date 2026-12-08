import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const BLOCK_REASON = 'El acceso a MPLANT es solo por invitación. Si necesitas una cuenta, solicita una demo desde el sitio o contacta al administrador de tu empresa.';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();

    if (!email) {
      return Response.json({ allow: false, reason: 'No se indicó un correo electrónico para validar el acceso.' });
    }

    const [users, leads] = await Promise.all([
      base44.asServiceRole.entities.User.list(),
      base44.asServiceRole.entities.Lead.list(),
    ]);

    const isKnownUser = users.some((u) => String(u.email || '').trim().toLowerCase() === email);
    const isAuthorizedLead = leads.some(
      (l) => String(l.email || '').trim().toLowerCase() === email && l.status === 'autorizado'
    );

    if (isKnownUser || isAuthorizedLead) {
      return Response.json({ allow: true });
    }

    return Response.json({ allow: false, reason: BLOCK_REASON });
  } catch (error) {
    return Response.json({ allow: false, reason: BLOCK_REASON, error: error.message }, { status: 500 });
  }
}