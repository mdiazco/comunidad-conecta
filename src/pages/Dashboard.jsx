import React, { useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Boxes, ClipboardList, AlertTriangle, CalendarClock, CheckCircle2,
  PowerOff, ClipboardCheck, ArrowRight, Wrench, Gauge
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import KpiCard from '@/components/dashboard/KpiCard';
import KeyIndicatorsPanel from '@/components/dashboard/KeyIndicatorsPanel';
import { isSuperAdmin } from '@/lib/permissions';
import { getMyTasks } from '@/lib/votingApi';
import { ASSET_STATUS, CRITICALITY, WORK_ORDER_STATUS, isWorkOrderOpen, formatDate } from '@/lib/industrial';
import { useCompany } from '@/lib/CompanyContext';

const DAY = 86400000;
const CHART_COLORS = ['#2E7FD9', '#16A34A', '#EA8A24', '#DC2626', '#143A66', '#64748B', '#7C3AED', '#0EA5E9'];

function EmptyChart({ text }) {
  return <div className="h-full grid place-items-center text-sm text-muted-foreground px-4 text-center">{text}</div>;
}

export default function Dashboard() {
  const { user } = useOutletContext();
  const isAdmin = isSuperAdmin(user);
  const { activeCompanyId, communityIds } = useCompany();

  const [companyFilter, setCompanyFilter] = useState(activeCompanyId || 'all');
  const [plantFilter, setPlantFilter] = useState('all');
  const [period, setPeriod] = useState('90');

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list('-created_date'),
  });
  const { data: plants = [] } = useQuery({
    queryKey: ['plants'],
    queryFn: () => base44.entities.Plant.list('-created_date'),
  });
  const { data: assets = [] } = useQuery({
    queryKey: ['assets'],
    queryFn: () => base44.entities.Asset.list('-created_date'),
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => isAdmin
      ? base44.entities.Task.list('-created_date', 300)
      : getMyTasks().then(r => r.tasks || []),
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

  const filteredAssets = assets.filter(a =>
    (companyFilter === 'all' || a.company_id === companyFilter) &&
    (plantFilter === 'all' || a.plant_id === plantFilter)
  );
  // Multitenant: sólo datos de la empresa activa
  const inCompany = (communityId) => !communityIds || communityIds.includes(communityId);
  const filteredTasks = tasks.filter(t => inPeriod(t.created_date) && inCompany(t.community_id));
  const filteredInspections = inspections.filter(i =>
    inPeriod(i.inspection_date) && (plantFilter === 'all' || i.plant_id === plantFilter)
  );
  const availablePlants = plants.filter(p => companyFilter === 'all' || p.company_id === companyFilter);

  const activeMaintenances = maintenances.filter(m => m.active && inCompany(m.community_id));
  const overdueMaintenances = activeMaintenances.filter(m => m.next_execution && new Date(m.next_execution) < new Date(now.toDateString()));
  const withDate = activeMaintenances.filter(m => m.next_execution);
  const onTime = withDate.filter(m => new Date(m.next_execution) >= new Date(now.toDateString()));
  const compliance = withDate.length ? (onTime.length / withDate.length) * 100 : null;

  const openOrders = filteredTasks.filter(isWorkOrderOpen);
  const overdueOrders = openOrders.filter(t => t.due_date && new Date(t.due_date) < now);
  const operative = filteredAssets.filter(a => a.status === 'operativo').length;
  const outOfService = filteredAssets.filter(a => a.status === 'fuera_de_servicio').length;
  const noConformes = filteredInspections.filter(i => i.result === 'no_conforme').length;

  const statusData = Object.entries(WORK_ORDER_STATUS)
    .map(([key, cfg]) => ({ name: cfg.label, value: filteredTasks.filter(t => t.status === key).length }))
    .filter(d => d.value > 0);

  const preventive = filteredTasks.filter(t => t.task_type === 'preventiva').length;
  const corrective = filteredTasks.filter(t => ['reparacion', 'emergencia'].includes(t.task_type)).length;
  const otherType = filteredTasks.length - preventive - corrective;
  const typeData = [
    { name: 'Preventivo', value: preventive, color: '#16A34A' },
    { name: 'Correctivo', value: corrective, color: '#EA8A24' },
    { name: 'Otros', value: otherType, color: '#94A3B8' },
  ].filter(d => d.value > 0);

  const criticalityColors = { critica: '#DC2626', alta: '#EA8A24', media: '#2E7FD9', baja: '#16A34A' };
  const criticalityData = Object.entries(CRITICALITY)
    .map(([key, cfg]) => ({
      name: cfg.label,
      value: filteredAssets.filter(a => a.criticality === key).length,
      color: criticalityColors[key],
    }))
    .filter(d => d.value > 0);

  const statusColors = { operativo: '#16A34A', en_mantenimiento: '#EA8A24', fuera_de_servicio: '#DC2626', en_observacion: '#2E7FD9', dado_de_baja: '#94A3B8' };
  const assetStatusData = Object.entries(ASSET_STATUS)
    .map(([key, cfg]) => ({
      name: cfg.label,
      value: filteredAssets.filter(a => a.status === key).length,
      color: statusColors[key],
    }))
    .filter(d => d.value > 0);

  const criticalAssets = filteredAssets.filter(a => a.criticality === 'critica').slice(0, 5);

  const upcoming = activeMaintenances
    .filter(m => m.next_execution)
    .sort((a, b) => new Date(a.next_execution) - new Date(b.next_execution))
    .slice(0, 5);

  const firstName = user?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || '';
  const dateFormatted = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Encabezado */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Gauge className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Panel operacional</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            {firstName ? `Hola, ${firstName}` : 'Dashboard'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 capitalize">{dateFormatted}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={companyFilter} onValueChange={(v) => { setCompanyFilter(v); setPlantFilter('all'); }}>
            <SelectTrigger className="w-[180px] h-9 text-sm bg-card"><SelectValue placeholder="Empresa" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las empresas</SelectItem>
              {companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={plantFilter} onValueChange={setPlantFilter}>
            <SelectTrigger className="w-[180px] h-9 text-sm bg-card"><SelectValue placeholder="Planta" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las plantas</SelectItem>
              {availablePlants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[160px] h-9 text-sm bg-card"><SelectValue placeholder="Período" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 días</SelectItem>
              <SelectItem value="90">90 días</SelectItem>
              <SelectItem value="365">12 meses</SelectItem>
              <SelectItem value="all">Histórico</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Onboarding */}
      {plants.length === 0 && assets.length === 0 && (
        <Card className="p-5 border-primary/20 bg-accent/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-foreground">Comienza configurando tu operación</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              Crea tu primera planta y registra tus activos para activar los indicadores operacionales.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button asChild size="sm"><Link to="/plants">Crear planta</Link></Button>
            <Button asChild size="sm" variant="outline"><Link to="/assets">Registrar activo</Link></Button>
          </div>
        </Card>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Activos registrados" value={filteredAssets.length} hint="Equipos en el registro maestro" icon={Boxes} tone="primary" />
        <KpiCard label="Activos operativos" value={operative} hint="Disponibles para producción" icon={CheckCircle2} tone="success" />
        <KpiCard label="Fuera de servicio" value={outOfService} hint="Detenidos" icon={PowerOff} tone="danger" />
        <KpiCard
          label="Cumplimiento preventivo"
          value={compliance === null ? 'Sin datos' : `${compliance.toFixed(1)}%`}
          hint={`${withDate.length} planes con fecha`}
          icon={Gauge}
          tone="primary"
        />
        <KpiCard label="OT abiertas" value={openOrders.length} hint="Órdenes en curso" icon={ClipboardList} tone="primary" />
        <KpiCard label="OT vencidas" value={overdueOrders.length} hint="Requieren atención" icon={AlertTriangle} tone="danger" />
        <KpiCard label="Preventivos vencidos" value={overdueMaintenances.length} hint="Planes atrasados" icon={CalendarClock} tone="warning" />
        <KpiCard label="Inspecciones no conformes" value={noConformes} hint="Del período" icon={ClipboardCheck} tone="warning" />
      </div>

      <KeyIndicatorsPanel assets={filteredAssets} maintenances={activeMaintenances} tasks={filteredTasks} />

      {/* Gráficos */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold">Órdenes de trabajo por estado</h2>
            <Link to="/tasks" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
              Ver módulo <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-[240px]">
            {statusData.length === 0 ? (
              <EmptyChart text="Sin órdenes de trabajo en el período seleccionado." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#2E7FD9" barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Preventivo versus correctivo</h2>
          <div className="h-[240px]">
            {typeData.length === 0 ? (
              <EmptyChart text="Sin órdenes de trabajo registradas." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={2}>
                    {typeData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Activos por criticidad</h2>
          <div className="h-[240px]">
            {criticalityData.length === 0 ? (
              <EmptyChart text="Aún no hay activos con criticidad definida." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={criticalityData} margin={{ top: 4, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={38}>
                    {criticalityData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Activos por estado operacional</h2>
          <div className="h-[240px]">
            {assetStatusData.length === 0 ? (
              <EmptyChart text="Registra activos para ver su distribución por estado." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={assetStatusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={2}>
                    {assetStatusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Listados */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" /> Activos críticos
            </h2>
            <Link to="/assets" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
              Ver activos <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {criticalAssets.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Sin activos de criticidad crítica.</p>
          ) : (
            <div className="space-y-2">
              {criticalAssets.map(a => (
                <Link
                  key={a.id}
                  to={`/assets/${a.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 hover:bg-accent/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{a.name}</p>
                    <p className="text-[11px] text-muted-foreground">{a.code} · {a.plant_name || 'Sin planta'}</p>
                  </div>
                  <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 shrink-0 ${ASSET_STATUS[a.status]?.badge || ''}`}>
                    {ASSET_STATUS[a.status]?.label || 'Sin estado'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Wrench className="h-4 w-4 text-primary" /> Próximos mantenimientos
            </h2>
            <Link to="/maintenances" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
              Ver planes <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Sin mantenimientos programados.</p>
          ) : (
            <div className="space-y-2">
              {upcoming.map(m => {
                const days = Math.round((new Date(m.next_execution) - new Date(now.toDateString())) / DAY);
                const late = days < 0;
                const soon = days >= 0 && days <= 7;
                return (
                  <div key={m.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{m.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{m.community_name || m.provider_name || 'Sin ubicación'}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-semibold ${late ? 'text-red-600' : soon ? 'text-amber-600' : 'text-muted-foreground'}`}>
                        {formatDate(m.next_execution)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {late ? `Hace ${Math.abs(days)}d` : days === 0 ? 'Hoy' : `En ${days}d`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}