import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Todos los correos de la app salen como notificacion@mplant.cl (dirección de envío
// configurada en Dominios). El remitente nunca se toma del cliente.

// Envía un correo SOLO al usuario autenticado. El destinatario nunca se toma del
// body de la petición: así la función no puede usarse como relay abierto.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user?.email) {
      return Response.json({ error: "No autenticado" }, { status: 401 });
    }

    const body = await req.json();
    const { subject, html, text } = body || {};

    if (!subject || (!html && !text)) {
      return Response.json({ error: "Faltan campos obligatorios: subject y contenido" }, { status: 400 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      subject: String(subject).slice(0, 200),
      ...(html ? { html: String(html) } : { text: String(text) }),
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}