import { secrets } from "base44:runtime";
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const FROM_EMAIL = "notificacion@comunidadconecta.com";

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

    const apiKey = secrets.get("RESEND_API_KEY");
    if (!apiKey) {
      return Response.json({ error: "RESEND_API_KEY no configurado" }, { status: 500 });
    }

    const payload = {
      from: FROM_EMAIL,
      to: user.email,
      subject: String(subject).slice(0, 200),
      ...(html ? { html: String(html) } : {}),
      ...(text ? { text: String(text) } : {}),
    };

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return Response.json({ error: data?.message || "Error enviando email", details: data }, { status: res.status });
    }

    return Response.json({ success: true, id: data.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}