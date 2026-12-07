import React from 'react';
import { Card } from '@/components/ui/card';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LabelList
} from 'recharts';
import { Activity } from 'lucide-react';

const DAY = 86400000;

function EmptyChart({ text }) {
  return <div className="h-full grid place-items-center text-sm text-muted-foreground px-4 text-center">{text}</div>;
}

function Chip({ label, value }) {
  return (
    <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px]">
      <span className="text-muted-foreground">{label}</span>{' '}
      <strong className="text-foreground tabular-nums">{value}</strong>
    </span>
  );
}

export default function KeyIndicatorsPanel({ assets = [], maintenances = [], tasks = [] }) {
  const today = new Date(new Date().toDateString());

  // ── Estado del mantenimiento preventivo ──────────────────
  const withDate = maintenances.filter(m => m.next_execution);
  const late = withDate.filter(m => new Date(m.next_execution) < today);
  const soon = withDate.filter(m => {
    const d = new Date(m.next_execution);
    return d >= today && (d - today) / DAY <= 7;
  });
  const onTime = withDate.filter(m => (new Date(m.next_execution) - today) / DAY > 7);
  const noDate = maintenances.length - withDate.length;
  const onTimePct = withDate.length ? (onTime.length / withDate.length) * 100 : null;

  const preventiveData = [
    { name: 'Al día', value: onTime.length, color: '#16A34A' },
    { name: 'Por vencer', value: soon.length, color: '#EA8A24' },
    { name: 'Vencidos', value: late.length, color: '#DC2626' },
    { name: 'Sin fecha', value: noDate, color: '#94A3B8' },
  ].filter(d => d.value > 0);

  // ── Tiempo promedio de reparación por activo ─────────────
  const assetMap = new Map(assets.map(a => [a.id, a]));
  const closed = tasks.filter(t => t.finished_at && (t.started_at || t.created_date));

  const durations = closed
    .map(t => (new Date(t.finished_at) - new Date(t.started_at || t.created_date)) / 3600000)
    .filter(h => Number.isFinite(h) && h >= 0);
  const globalMttr = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : null;

  const byAsset = new Map();
  let unlinked = 0;
  closed.forEach(t => {
    const hours = (new Date(t.finished_at) - new Date(t.started_at || t.created_date)) / 3600000;
    if (!Number.isFinite(hours) || hours < 0) return;
    const asset = t.asset_id ? assetMap.get(t.asset_id) : null;
    if (!asset) {
      unlinked += 1;
      return;
    }
    const prev = byAsset.get(asset.id) || { name: asset.code || asset.name, fullName: asset.name, total: 0, count: 0 };
    prev.total += hours;
    prev.count += 1;
    byAsset.set(asset.id, prev);
  });

  const mttrData = [...byAsset.values()]
    .map(a => ({ name: a.name, fullName: a.fullName, hours: Number((a.total / a.count).toFixed(1)), orders: a.count }))
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 8);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" /> Indicadores clave de mantenimiento
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip label="MTTR global" value={globalMttr === null ? 'Sin datos' : `${globalMttr.toFixed(1)} h`} />
          <Chip label="Planes al día" value={onTimePct === null ? 'Sin datos' : `${onTimePct.toFixed(0)}%`} />
          <Chip label="OT sin activo" value={unlinked} />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Estado del mantenimiento preventivo</h3>
            <span className="text-[11px] text-muted-foreground">{maintenances.length} planes activos</span>
          </div>
          <div className="h-[250px]">
            {preventiveData.length === 0 ? (
              <EmptyChart text="Registra planes de mantenimiento preventivo para ver su estado." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={preventiveData} margin={{ top: 14, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                    formatter={(value) => [`${value} planes`, 'Cantidad']}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={46}>
                    {preventiveData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                    <LabelList dataKey="value" position="top" style={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            {late.length} planes vencidos y {soon.length} por vencer en los próximos 7 días.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold">Tiempo promedio de reparación por activo</h3>
            <span className="text-[11px] text-muted-foreground">MTTR en horas</span>
          </div>
          <div className="h-[250px]">
            {mttrData.length === 0 ? (
              <EmptyChart text="Sin órdenes cerradas con activo asociado y tiempos registrados." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mttrData} layout="vertical" margin={{ top: 4, right: 30, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" unit=" h" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={112} tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                    formatter={(value, key, item) => [`${value} h · ${item?.payload?.orders || 0} OT`, item?.payload?.fullName || 'Activo']}
                  />
                  <Bar dataKey="hours" radius={[0, 4, 4, 0]} fill="#2E7FD9" barSize={14}>
                    <LabelList dataKey="hours" position="right" formatter={(v) => `${v} h`} style={{ fontSize: 10, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            Calculado desde el inicio de ejecución (o la creación de la OT) hasta su cierre.
          </p>
        </Card>
      </div>
    </div>
  );
}