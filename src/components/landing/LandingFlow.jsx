import React from 'react';
import { Layers, Lock, ShieldCheck, FileSearch } from 'lucide-react';

const STEPS = [
  { n: '01', title: 'Estructura tu operación', desc: 'Registra empresas, plantas, áreas y líneas productivas.' },
  { n: '02', title: 'Levanta tus activos', desc: 'Carga equipos, criticidad y documentación. Cada activo obtiene su QR.' },
  { n: '03', title: 'Opera el mantenimiento', desc: 'Programa preventivos, registra fallas, ejecuta inspecciones y órdenes.' },
  { n: '04', title: 'Mide y decide', desc: 'Indicadores de cumplimiento, MTTR y carga operacional por planta.' },
];

const GOVERNANCE = [
  { icon: Layers, title: 'Multiempresa', desc: 'Datos aislados por empresa e instalación.' },
  { icon: Lock, title: 'Permisos granulares', desc: 'Acceso por módulo y por rol en cada planta.' },
  { icon: ShieldCheck, title: 'Flujos de aprobación', desc: 'Comité técnico y aprobación final con registro.' },
  { icon: FileSearch, title: 'Auditoría', desc: 'Historial de cambios, evidencias y responsables.' },
];

export default function LandingFlow() {
  return (
    <section id="como-funciona" className="py-20 px-5 bg-card">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Implementación</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">De la planilla al control operacional</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map(s => (
            <div key={s.n} className="rounded-xl border border-border bg-background p-5">
              <span className="text-2xl font-extrabold text-primary/25">{s.n}</span>
              <h3 className="font-bold text-[15px] text-foreground mt-2">{s.title}</h3>
              <p className="text-[13px] text-muted-foreground mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-primary text-primary-foreground p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {GOVERNANCE.map(({ icon: Icon, title, desc }) => (
              <div key={title}>
                <Icon className="h-5 w-5 text-white/70 mb-3" />
                <h3 className="font-bold text-[14px]">{title}</h3>
                <p className="text-[12.5px] text-white/60 mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}