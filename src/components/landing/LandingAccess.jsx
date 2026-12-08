import React from 'react';
import { CheckCircle2, LogIn } from 'lucide-react';
import LeadForm from '@/components/leads/LeadForm';

const BENEFITS = [
  'Configuración asistida de plantas y activos',
  'Carga inicial de equipos y documentación técnica',
  'Capacitación de supervisores y técnicos',
];

export default function LandingAccess({ onLogin }) {
  return (
    <section id="acceso" className="py-20 px-5 bg-background">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Acceso</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">Entra a tu plataforma</h2>
          <p className="text-[15px] text-muted-foreground mt-3 leading-relaxed">
            Si tu empresa ya está habilitada, ingresa con tu cuenta corporativa y accede a tus plantas,
            órdenes de trabajo e indicadores.
          </p>

          <button
            onClick={onLogin}
            className="mt-7 inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <LogIn className="h-4 w-4" /> Ingresar a la plataforma
          </button>

          <p className="text-[12px] text-muted-foreground mt-3">
            El acceso se habilita por invitación con el correo de tu empresa.
          </p>

          <ul className="mt-8 space-y-3">
            {BENEFITS.map(item => (
              <li key={item} className="flex items-start gap-3 text-[14px] text-foreground">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-card p-7 shadow-sm">
          <h3 className="font-bold text-lg text-foreground">Solicita una demo</h3>
          <p className="text-sm text-muted-foreground mb-5">
            Déjanos tus datos y te contactamos para habilitar tu empresa.
          </p>
          <LeadForm />
        </div>
      </div>
    </section>
  );
}