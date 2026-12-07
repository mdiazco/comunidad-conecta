import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  Factory, Boxes, ClipboardList, CalendarClock, ClipboardCheck, Package,
  BarChart3, ArrowRight, CheckCircle2, ShieldCheck, Smartphone, Gauge, Wrench, QrCode
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import LeadForm from '@/components/leads/LeadForm';

const modules = [
  { icon: Factory, title: 'Plantas e instalaciones', desc: 'Jerarquía empresa → planta → área → línea productiva, con responsables y equipos asignados.' },
  { icon: Boxes, title: 'Activos y equipos', desc: 'Ficha técnica completa, criticidad, documentación y código QR individual por activo.' },
  { icon: ClipboardList, title: 'Órdenes de trabajo', desc: 'Solicitud, aprobación, asignación, ejecución y cierre con trazabilidad de cada transición.' },
  { icon: CalendarClock, title: 'Mantenimiento preventivo', desc: 'Planes por activo, frecuencias configurables, calendario y alertas de vencimiento.' },
  { icon: ClipboardCheck, title: 'Inspecciones', desc: 'Registro conforme / no conforme con observaciones, hallazgos y evidencias.' },
  { icon: Package, title: 'Repuestos e inventario', desc: 'Stock actual y mínimo, ubicación, costos y alertas de reposición.' },
];

const steps = [
  { n: '01', title: 'Estructura tu operación', desc: 'Registra empresas, plantas, áreas y líneas productivas.' },
  { n: '02', title: 'Levanta tus activos', desc: 'Carga equipos, criticidad y documentación técnica. Cada activo obtiene su QR.' },
  { n: '03', title: 'Opera el mantenimiento', desc: 'Programa preventivos, registra fallas, ejecuta inspecciones y órdenes de trabajo.' },
  { n: '04', title: 'Mide y decide', desc: 'Indicadores reales de disponibilidad, cumplimiento y carga operacional.' },
];

export default function Landing() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const handleLogin = () => base44.auth.redirectToLogin('/dashboard');

  if (!isLoadingAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background font-inter">

      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-primary grid place-items-center">
              <span className="text-primary-foreground font-extrabold text-base leading-none">V</span>
            </div>
            <div className="leading-none">
              <p className="text-[13px] font-extrabold tracking-[0.18em] text-foreground">VERTEX</p>
              <p className="text-[9px] tracking-[0.24em] text-muted-foreground mt-1">MAINTENANCE</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7">
            {[['#plataforma', 'Plataforma'], ['#modulos', 'Módulos'], ['#como-funciona', 'Cómo funciona'], ['#contacto', 'Contacto']].map(([href, label]) => (
              <a key={href} href={href} className="text-[13px] font-medium text-muted-foreground hover:text-primary transition-colors">
                {label}
              </a>
            ))}
          </nav>

          <button
            onClick={handleLogin}
            className="font-semibold px-5 py-2 rounded-lg text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Ingresar
          </button>
        </div>
      </header>

      {/* HERO */}
      <section id="plataforma" className="pt-16">
        <div className="bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/5" />
          <div className="relative max-w-6xl mx-auto px-5 py-16 lg:py-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 bg-white/10 border border-white/15 rounded-full px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                SaaS de mantenimiento industrial
              </span>
              <h1 className="mt-5 text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold leading-[1.1] text-balance">
                Centraliza, controla y optimiza el mantenimiento de tus activos industriales.
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-white/70 max-w-xl">
                Activos, órdenes de trabajo, mantenimiento preventivo y correctivo, inspecciones,
                contratistas e indicadores en una sola plataforma multiempresa.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={handleLogin}
                  className="font-semibold px-6 py-3 rounded-lg bg-white text-primary hover:bg-white/90 transition-colors flex items-center gap-2"
                >
                  Ingresar a la plataforma <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#contacto"
                  className="font-semibold px-6 py-3 rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors"
                >
                  Solicitar una demo
                </a>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
                {[
                  { icon: ShieldCheck, label: 'Trazabilidad completa' },
                  { icon: Gauge, label: 'Indicadores reales' },
                  { icon: Smartphone, label: 'Operación móvil' },
                  { icon: QrCode, label: 'QR por activo' },
                ].map(({ icon: Icon, label }) => (
                  <span key={label} className="flex items-center gap-2 text-[12px] text-white/65">
                    <Icon className="h-4 w-4" /> {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Panel operacional */}
            <div className="relative">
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
                      {[
                        { n: 'Línea 1 · Extrusora', s: 'Programado', c: 'text-blue-700 bg-blue-50 border-blue-200' },
                        { n: 'Línea 2 · Compresor', s: 'En ejecución', c: 'text-amber-700 bg-amber-50 border-amber-200' },
                        { n: 'Planta 1 · Tablero', s: 'Vencido', c: 'text-red-700 bg-red-50 border-red-200' },
                      ].map(r => (
                        <div key={r.n} className="flex items-center justify-between text-[11px]">
                          <span className="text-muted-foreground truncate pr-2">{r.n}</span>
                          <span className={`shrink-0 border rounded-full px-2 py-0.5 font-semibold ${r.c}`}>{r.s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end gap-1.5 h-16">
                    {[38, 52, 45, 68, 60, 78, 72, 88, 64, 92, 80, 96].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t bg-primary/20" style={{ height: `${h}%` }}>
                        <div className="w-full rounded-t bg-primary/70" style={{ height: '60%', marginTop: '40%' }} />
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground text-center">Evolución de órdenes de trabajo</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODULOS */}
      <section id="modulos" className="py-20 px-5 bg-card">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Módulos</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
              Todo el ciclo de vida de tus activos, en un solo sistema
            </h2>
            <p className="text-[15px] text-muted-foreground mt-3">
              Diseñado para plantas industriales y manufactureras que necesitan control operacional real.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-border bg-background p-5 hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-primary/10 grid place-items-center mb-3">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-bold text-[15px] text-foreground">{title}</h3>
                <p className="text-[13px] text-muted-foreground mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="py-20 px-5 bg-background bg-grid-dark">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Implementación</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">De la planilla al control operacional</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map(s => (
              <div key={s.n} className="rounded-xl border border-border bg-card p-5">
                <span className="text-2xl font-extrabold text-primary/25">{s.n}</span>
                <h3 className="font-bold text-[15px] text-foreground mt-2">{s.title}</h3>
                <p className="text-[13px] text-muted-foreground mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INDICADORES */}
      <section className="py-16 px-5 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="relative max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: BarChart3, title: 'MTTR y disponibilidad', desc: 'Calculados con tu historial real de órdenes y activos.' },
            { icon: CalendarClock, title: 'Cumplimiento preventivo', desc: 'Programado versus ejecutado, por planta y período.' },
            { icon: ClipboardCheck, title: 'Inspecciones trazables', desc: 'Cada hallazgo queda asociado a su activo y responsable.' },
            { icon: Package, title: 'Inventario bajo control', desc: 'Alertas de stock mínimo y valorización de bodega.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title}>
              <Icon className="h-5 w-5 text-white/70 mb-3" />
              <h3 className="font-bold text-[15px]">{title}</h3>
              <p className="text-[13px] text-white/60 mt-1.5 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACTO */}
      <section id="contacto" className="py-20 px-5 bg-card">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary mb-2">Acceso</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">Solicita tu acceso</h2>
            <p className="text-[15px] text-muted-foreground mt-3 leading-relaxed">
              Déjanos tus datos y el equipo de VERTEX365 te contactará para habilitar tu empresa y
              configurar tus plantas y activos.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                'Configuración asistida de plantas y activos',
                'Carga inicial de equipos y documentación técnica',
                'Capacitación de supervisores y técnicos',
              ].map(item => (
                <li key={item} className="flex items-start gap-3 text-[14px] text-foreground">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-background p-7 shadow-sm">
            <h3 className="font-bold text-lg text-foreground">Formulario de contacto</h3>
            <p className="text-sm text-muted-foreground mb-5">Completa tus datos para comenzar.</p>
            <LeadForm />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 px-5 bg-sidebar text-white">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-white/10 border border-white/15 grid place-items-center">
              <span className="text-white font-extrabold text-sm leading-none">V</span>
            </div>
            <div className="leading-none">
              <p className="text-[12px] font-extrabold tracking-[0.18em]">VERTEX</p>
              <p className="text-[8px] tracking-[0.24em] text-white/50 mt-1">MAINTENANCE</p>
            </div>
          </div>
          <p className="text-xs text-white/50 text-center">
            © {new Date().getFullYear()} VERTEX365 · Plataforma de mantenimiento industrial
          </p>
          <button onClick={handleLogin} className="text-xs font-semibold text-white/80 hover:text-white">
            Ingresar
          </button>
        </div>
      </footer>

    </div>
  );
}