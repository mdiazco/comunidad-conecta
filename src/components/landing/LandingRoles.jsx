import React from 'react';
import { Building2, Crown, CalendarClock, HardHat, Users, Wrench, Package, Eye } from 'lucide-react';

const ROLES = [
  { icon: Building2, name: 'Administrador de planta', desc: 'Acceso total a su instalación, usuarios y aprobaciones.' },
  { icon: Crown, name: 'Jefe de planta', desc: 'Supervisa indicadores, presupuestos y cumplimiento.' },
  { icon: CalendarClock, name: 'Planificador', desc: 'Programa el preventivo y genera las órdenes de trabajo.' },
  { icon: HardHat, name: 'Supervisor', desc: 'Asigna, controla la ejecución y valida los cierres.' },
  { icon: Users, name: 'Comité técnico', desc: 'Evalúa y vota los presupuestos de reparación.' },
  { icon: Wrench, name: 'Técnico', desc: 'Ejecuta órdenes, completa checklists y sube evidencias.' },
  { icon: Package, name: 'Bodega', desc: 'Administra repuestos, stock mínimo y consumos.' },
  { icon: Eye, name: 'Consulta', desc: 'Visualiza información y reportes sin editar.' },
];

export default function LandingRoles() {
  return (
    <section id="roles" className="py-20 px-5 bg-background bg-grid-dark">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Perfiles</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Cada persona ve exactamente lo que necesita
          </h2>
          <p className="text-[15px] text-muted-foreground mt-3">
            Permisos por módulo y por instalación: una empresa, varias plantas y usuarios con alcances distintos.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLES.map(({ icon: Icon, name, desc }) => (
            <div key={name} className="rounded-xl border border-border bg-card p-5">
              <div className="h-9 w-9 rounded-lg bg-accent grid place-items-center mb-3">
                <Icon className="h-4 w-4 text-accent-foreground" />
              </div>
              <h3 className="font-bold text-[13.5px] text-foreground">{name}</h3>
              <p className="text-[12.5px] text-muted-foreground mt-1.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}