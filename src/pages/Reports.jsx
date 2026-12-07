import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { jsPDF } from 'jspdf';
import {
  Download, FileSpreadsheet, Gauge, Timer, TrendingDown, ClipboardList,
  AlertTriangle, CheckCircle2, ClipboardCheck, Boxes
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import KpiCard from '@/components/dashboard/KpiCard';
import MonthlyReportDialog from '@/components/reports/MonthlyReportDialog';
import { isSuperAdmin } from '@/lib/permissions';
import { getMyTasks } from '@/lib/votingApi';
import { WORK_ORDER_STATUS, isWorkOrderOpen, formatDate } from '@/lib/industrial';

const DAY = 86400000;

export default function Reports() {
  const { user } = useOutletContext();
  const isAdmin = isSuperAdmin(user);
  const [plantFilter, setPlantFilter] = useState('all');
  const [period, setPeriod] = useState('90');

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => isAdmin
      ? base44.entities.Task.list('-created_date', 300)
      : getMyTasks().then(r => r.tasks || []),
  });
  const { data: assets = [] } = useQuery({
    queryKey: ['assets'],
    queryFn: () => base44.entities.Asset.list('-created_date'),
  });
  const { data: plants = [] } = useQuery({
    queryKey: ['plants'],
    queryFn: () => base44.entities.Plant.list('-created_date'),
  });
  const { data: maintenances = [] } = useQuery({
    queryKey: ['maintenances'],
    queryFn: () => base44.entities.Maintenance.list('-created_date'),
  });
  const { data: inspections = [] } = useQuery({
    queryKey: ['inspections'],
    queryFn: () => base44.entities.Inspection.list('-inspection_date'),
  });

  const now = new Date();
  const periodDays = period === 'all' ? null : Number(period);
  const inPeriod = (d) => !periodDays || (d && new Date(d) >= new Date(now.getTime() - periodDays * DAY));

  const filteredAssets = assets.filter(a => plantFilter === 'all' || a.plant_id === plantFilter);
  const filteredTasks = tasks.filter(t => inPeriod(t.created_date));
  const filteredInspections = inspections.filter(i => inPeriod(i.inspection_date) && (plantFilter === 'all' || i.plant_id === plantFilter));

  const operativos = filteredAssets.filter(a => a.status === 'operativo').length;
  const disponibilidad = filteredAssets.length ? (operativos / filteredAssets.length) * 100 : null;

  const activeMaintenances = maintenances.filter(m => m.active);
  const withDate = activeMaintenances.filter(m => m.next_execution);
  const onTime = withDate.filter(m => new Date(m.next_execution) >= new Date(now.toDateString()));
  const cumplimiento = withDate.length ? (onTime.length / withDate.length) * 100 : null;

  const closed = filteredTasks.filter(t => t.status === 'finalizada');
  const mttrSamples = closed
    .filter(t => t.started_at && t.finished_at)
    .map(t => (new Date(t.finished_at) - new Date(t.started_at)) / 3600000)
    .filter(h => Number.isFinite(h) && h >= 0);
  const mttr = mttrSamples.length ? mttrSamples.reduce((a, b) => a + b, 0) / mttrSamples.length : null;

  const attentionSamples = closed
    .filter(t => t.created_date && t.finished_at)
    .map(t => (new Date(t.finished_at) - new Date(t.created_date)) / DAY)
    .filter(d => Number.isFinite(d) && d >= 0);
  const attention = attentionSamples.length ? attentionSamples.reduce((a, b) => a + b, 0) / attentionSamples.length : null;

  const openOrders = filteredTasks.filter(isWorkOrderOpen).length;
  const overdue = filteredTasks.filter(t => isWorkOrderOpen(t) && t.due_date && new Date(t.due_date) < now).length;

  const preventive = filteredTasks.filter(t => t.task_type === 'preventiva').length;
  const corrective = filteredTasks.filter(t => ['reparacion', 'emergencia'].includes(t.task_type)).length;
  const correctivePct = filteredTasks.length ? (corrective / filteredTasks.length) * 100 : null;

  const noConformes = filteredInspections.filter(i => i.result === 'no_conforme').length;

  const metricRows = [
    ['Disponibilidad operacional', disponibilidad === null ? 'Sin datos' : `${disponibilidad.toFixed(1)}%`],
    ['Cumplimiento preventivo', cumplimiento === null ? 'Sin datos' : `${cumplimiento.toFixed(1)}%`],
    ['MTTR (tiempo medio de reparación)', mttr === null ? 'Sin datos' : `${mttr.toFixed(1)} h`],
    ['Tiempo medio de atención', attention === null ? 'Sin datos' : `${attention.toFixed(1)} días`],
    ['Órdenes de trabajo abiertas', String(openOrders)],
    ['Órdenes de trabajo vencidas', String(overdue)],
    ['% mantenimiento correctivo', correctivePct === null ? 'Sin datos' : `${correctivePct.toFixed(1)}%`],
    ['Inspecciones no conformes', String(noConformes)],
  ];

  const statusRows = Object.entries(WORK_ORDER_STATUS)
    .map(([key, cfg]) => [cfg.label, filteredTasks.filter(t => t.status === key).length])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const plantRows = plants
    .filter(p => plantFilter === 'all' || p.id === plantFilter)
    .map(p => {
      const list = assets.filter(a => a.plant_id === p.id);
      return {
        id: p.id,
        name: p.name,
        code: p.code,
        total: list.length,
        operativos: list.filter(a => a.status === 'operativo').length,
        detenidos: list.filter(a => a.status === 'fuera_de_servicio').length,
      };
    })
    .filter(r => r.total > 0);

  const criticalAssets = filteredAssets
    .filter(a => a.criticality === 'critica' || a.criticality === 'alta')
    .slice(0, 6);

  const exportCSV = () => {
    const rows = [
      ['VERTEX MAINTENANCE — Indicadores de mantenimiento'],
      ['Generado', new Date().toLocaleString('es-CL')],
      ['Período', period === 'all' ? 'Histórico' : `Últimos ${period} días`],
      [],
      ['Indicador', 'Valor'],
      ...metricRows,
      [],
      ['Órdenes de trabajo por estado', 'Cantidad'],
      ...statusRows,
      [],
      ['Planta', 'Activos', 'Operativos', 'Fuera de servicio'],
      ...plantRows.map(r => [r.name, r.total, r.operativos, r.detenidos]),
    ];
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vertex-indicadores.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('VERTEX MAINTENANCE', 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Reporte de indicadores de mantenimiento', 14, 25);
    doc.text(new Date().toLocaleString('es-CL'), 14, 31);
    doc.setTextColor(20);

    let y = 44;
    doc.setFontSize(12);
    doc.text('Indicadores', 14, y);
    y += 7;
    doc.setFontSize(10);
    metricRows.forEach(([k, v]) => {
      if (y > 275) { doc.addPage(); y = 20; }
      doc.text(`${k}: ${v}`, 14, y);
      y += 6;
    });

    y += 4;
    doc.setFontSize(12);
    doc.text('Órdenes de trabajo por estado', 14, y);
    y += 7;
    doc.setFontSize(10);
    statusRows.forEach(([k, v]) => {
      if (y > 275) { doc.addPage(); y = 20; }
      doc.text(`${k}: ${v}`, 14, y);
      y += 6;
    });

    doc.save('vertex-indicadores.pdf');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Gauge className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Analítica</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Reportes e indicadores</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Calculados con los registros reales de la plataforma. Sin datos suficientes se indica explícitamente.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && <MonthlyReportDialog plants={plants} />}
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
          </Button>
          <Button variant="outline" size="sm" onClick={exportPDF} className="gap-1.5">
            <Download className="h-3.5 w-3.5" /> PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 p-3.5 bg-card border border-border rounded-xl shadow-sm">
        <Select value={plantFilter} onValueChange={setPlantFilter}>
          <SelectTrigger className="w-[220px] h-9 text-sm bg-background"><SelectValue placeholder="Planta" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las plantas</SelectItem>
            {plants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px] h-9 text-sm bg-background"><SelectValue placeholder="Período" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="30">Últimos 30 días</SelectItem>
            <SelectItem value="90">Últimos 90 días</SelectItem>
            <SelectItem value="365">Últimos 12 meses</SelectItem>
            <SelectItem value="all">Histórico completo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Disponibilidad" value={disponibilidad === null ? 'Sin datos' : `${disponibilidad.toFixed(1)}%`} hint="Activos operativos" icon={Gauge} tone="success" />
        <KpiCard label="Cumplimiento preventivo" value={cumplimiento === null ? 'Sin datos' : `${cumplimiento.toFixed(1)}%`} hint="Planes al día" icon={CheckCircle2} tone="primary" />
        <KpiCard label="MTTR" value={mttr === null ? 'Sin datos' : `${mttr.toFixed(1)} h`} hint="Tiempo medio de reparación" icon={Timer} tone="warning" />
        <KpiCard label="Correctivo" value={correctivePct === null ? 'Sin datos' : `${correctivePct.toFixed(1)}%`} hint="Del total de OT" icon={TrendingDown} tone="danger" />
        <KpiCard label="OT abiertas" value={openOrders} hint="En curso" icon={ClipboardList} tone="primary" />
        <KpiCard label="OT vencidas" value={overdue} hint="Requieren atención" icon={AlertTriangle} tone="danger" />
        <KpiCard label="Tiempo de atención" value={attention === null ? 'Sin datos' : `${attention.toFixed(1)} d`} hint="Promedio de cierre" icon={Timer} tone="muted" />
        <KpiCard label="No conformes" value={noConformes} hint="Inspecciones del período" icon={ClipboardCheck} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Órdenes de trabajo por estado</h2>
          {statusRows.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Sin órdenes en el período seleccionado.</p>
          ) : (
            <div className="space-y-3">
              {statusRows.map(([label, count]) => {
                const pct = filteredTasks.length ? (count / filteredTasks.length) * 100 : 0;
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-semibold tabular-nums">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Activos por planta</h2>
          {plantRows.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">Aún no hay activos asociados a plantas.</p>
          ) : (
            <div className="space-y-3">
              {plantRows.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{r.name}</p>
                    <p className="text-[11px] text-muted-foreground">{r.code}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="text-muted-foreground"><span className="font-semibold text-foreground">{r.total}</span> activos</span>
                    <span className="text-emerald-600 font-semibold">{r.operativos} op.</span>
                    {r.detenidos > 0 && <span className="text-red-600 font-semibold">{r.detenidos} det.</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Boxes className="h-4 w-4 text-primary" /> Activos de mayor criticidad
          </h2>
          <span className="text-[11px] text-muted-foreground">{criticalAssets.length} registros</span>
        </div>
        {criticalAssets.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Sin activos críticos o de criticidad alta registrados.</p>
        ) : (
          <div className="space-y-2">
            {criticalAssets.map(a => (
              <div key={a.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{a.name}</p>
                  <p className="text-[11px] text-muted-foreground">{a.code} · {a.plant_name || 'Sin planta'} · {formatDate(a.next_maintenance_date)}</p>
                </div>
                <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 shrink-0 ${a.criticality === 'critica' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                  {a.criticality === 'critica' ? 'Crítica' : 'Alta'}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}