import React from 'react';
import {
  Factory, Boxes, ClipboardList, CalendarClock, ClipboardCheck,
  Package, Truck, FileText, BarChart3
} from 'lucide-react';

const MODULES = [
  { icon: Factory, title: 'Plantas e instalaciones', desc: 'Jerarquía empresa → planta → área → línea productiva, con responsables y equipos asignados.' },
  { icon: Boxes, title: 'Activos y equipos', desc: 'Ficha técnica, criticidad, documentación, historial y código QR individual por activo.' },
  { icon: ClipboardList, title: 'Órdenes de trabajo', desc: 'Solicitud, aprobación, asignación, ejecución y cierre con trazabilidad de cada transición.' },
  { icon: CalendarClock, title: 'Mantenimiento preventivo', desc: 'Planes por activo, frecuencias configurables, generación de órdenes y alertas de vencimiento.' },
  { icon: ClipboardCheck, title: 'Inspecciones', desc: 'Resultado conforme, con observaciones o no conforme, con hallazgos y evidencias.' },
  { icon: Package, title: 'Repuestos e inventario', desc: 'Stock actual y mínimo, ubicación en bodega, costos y alertas de reposición.' },
  { icon: Truck, title: 'Contratistas y proveedores', desc: 'Datos comerciales, contratos por servicio y evaluación de desempeño.' },
  { icon: FileText, title: 'Procedimientos y documentación', desc: 'Procedimientos técnicos, flujos de trabajo y repositorio de documentos.' },
  { icon: BarChart3, title: 'Reportes e indicadores', desc: 'MTTR, cumplimiento preventivo y reportes mensuales por planta en PDF.' },
];

export default function LandingModules() {
  return (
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
          {MODULES.map(({ icon: Icon, title, desc }) => (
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
  );
}