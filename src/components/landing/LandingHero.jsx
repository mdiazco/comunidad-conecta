import React from 'react';
import { ArrowRight, ShieldCheck, Gauge, Smartphone, QrCode, Wrench } from 'lucide-react';

const TRUST = [
  { icon: ShieldCheck, label: 'Trazabilidad completa' },
  { icon: Gauge, label: 'Indicadores reales' },
  { icon: Smartphone, label: 'Operación en terreno' },
  { icon: QrCode, label: 'QR por activo' },
];

const ROWS = [
  { n: 'Línea 2 · Compresor', s: 'En ejecución', c: 'text-amber-700 bg-amber-50 border-amber-200' },
  { n: 'Planta 1 · Caldera', s: 'Vencido', c: 'text-red-700 bg-red-50 border-red-200' },
  { n: 'Línea 1 · Transportador', s: 'Programado', c: 'text-blue-700 bg-blue-50 border-blue-200' },
];

export default function LandingHero({ onLogin }) {
  return (
    <section id="plataforma" className="pt-16">
      <div className="bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-white/5" />

        <div className="relative max-w-6xl mx-auto px-5 py-16 lg:py-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 bg-white/10 border border-white/15 rounded-full px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              SaaS de mantenimiento industrial
            </span>

            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold leading-[1.1] text-balance">
              El sistema operativo del mantenimiento de tus plantas.
            </h1>

            <p className="mt-5 text-[15px] leading-relaxed text-white/70 max-w-xl">
              Gestiona plantas, activos, órdenes de trabajo, mantenimiento preventivo y correctivo,
              inspecciones, repuestos y contratistas. Todo con trazabilidad y permisos por instalación.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={onLogin}
                className="inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-lg bg-white text-primary hover:bg-white/90 transition-colors"
              >
                Ingresar a la plataforma <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#acceso"
                className="inline-flex items-center font-semibold px-6 py-3 rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors no-underline"
              >
                Solicitar acceso
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
              {TRUST.map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-2 text-[12px] text-white/65">
                  <Icon className="h-4 w-4" /> {label}
                </span>
              ))}
            </div>
          </div>

          {/* Panel operacional */}
          <div className="rounded-2xl bg-card border border-white/10 shadow-2xl overflow-hidden text-foreground">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold">Panel operacional</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                En línea
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { k: 'Activos', v: '1.248', t: 'text-foreground' },
                  { k: 'OT abiertas', v: '37', t: 'text-primary' },
                  { k: 'Vencidas', v: '5', t: 'text-destructive' },
                ].map(s => (
                  <div key={s.k} className="rounded-lg border border-border bg-background p-3">
                    <p className={`text-xl font-extrabold tabular-nums ${s.t}`}>{s.v}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{s.k}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold text-muted-foreground">Cumplimiento preventivo</span>
                  <span className="text-[11px] font-bold text-emerald-600">92%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full w-[92%] rounded-full bg-emerald-500" />
                </div>
                <div className="mt-3 space-y-2">
                  {ROWS.map(r => (
                    <div key={r.n} className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground truncate pr-2">{r.n}</span>
                      <span className={`shrink-0 border rounded-full px-2 py-0.5 font-semibold ${r.c}`}>{r.s}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-end gap-1.5 h-16">
                {[38, 52, 45, 68, 60, 78, 72, 88, 64, 92, 80, 96].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t bg-primary/20" style={{ height: `${h}%` }} />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground text-center">Evolución de órdenes de trabajo</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}