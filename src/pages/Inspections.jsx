import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Search, ClipboardCheck, Pencil, Trash2, X, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import KpiCard from '@/components/dashboard/KpiCard';
import InspectionFormDialog from '@/components/inspections/InspectionFormDialog';
import { INSPECTION_TYPES, INSPECTION_RESULTS, formatDate } from '@/lib/industrial';

export default function Inspections() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [resultFilter, setResultFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { data: inspections = [], isLoading } = useQuery({
    queryKey: ['inspections'],
    queryFn: () => base44.entities.Inspection.list('-inspection_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Inspection.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      toast.success('Inspección eliminada');
    },
    onError: () => toast.error('No se pudo eliminar la inspección'),
  });

  const filtered = inspections.filter(i => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (i.asset_name || '').toLowerCase().includes(q) ||
      (i.asset_code || '').toLowerCase().includes(q) ||
      (i.inspector_name || '').toLowerCase().includes(q);
    const matchType = typeFilter === 'all' || i.inspection_type === typeFilter;
    const matchResult = resultFilter === 'all' || i.result === resultFilter;
    return matchSearch && matchType && matchResult;
  });

  const hasFilters = search || typeFilter !== 'all' || resultFilter !== 'all';
  const stats = {
    total: inspections.length,
    conformes: inspections.filter(i => i.result === 'conforme').length,
    observaciones: inspections.filter(i => i.result === 'con_observaciones').length,
    noConformes: inspections.filter(i => i.result === 'no_conforme').length,
  };

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (i) => { setEditing(i); setFormOpen(true); };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <ClipboardCheck className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Control técnico</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Inspecciones</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Registro conforme / no conforme con observaciones y hallazgos por activo.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Nueva inspección
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Inspecciones" value={stats.total} hint="Registradas" icon={ClipboardCheck} tone="primary" />
        <KpiCard label="Conformes" value={stats.conformes} hint="Sin hallazgos" icon={CheckCircle2} tone="success" />
        <KpiCard label="Con observaciones" value={stats.observaciones} hint="Requieren seguimiento" icon={AlertTriangle} tone="warning" />
        <KpiCard label="No conformes" value={stats.noConformes} hint="Requieren acción" icon={XCircle} tone="danger" />
      </div>

      <div className="flex flex-wrap gap-2.5 p-3.5 bg-card border border-border rounded-xl shadow-sm">
        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar por activo o inspector..."
            className="pl-8 h-9 text-sm bg-background"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[210px] h-9 text-sm bg-background"><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo tipo</SelectItem>
            {Object.entries(INSPECTION_TYPES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={resultFilter} onValueChange={setResultFilter}>
          <SelectTrigger className="w-[170px] h-9 text-sm bg-background"><SelectValue placeholder="Resultado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo resultado</SelectItem>
            {Object.entries(INSPECTION_RESULTS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost" size="sm" className="h-9 text-xs gap-1 text-muted-foreground hover:text-destructive"
            onClick={() => { setSearch(''); setTypeFilter('all'); setResultFilter('all'); }}
          >
            <X className="h-3.5 w-3.5" /> Limpiar
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <Card key={i} className="p-4 animate-pulse"><div className="h-4 bg-muted rounded w-1/2" /></Card>)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted grid place-items-center mx-auto mb-4">
            <ClipboardCheck className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No hay inspecciones registradas</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasFilters ? 'Prueba con otros filtros.' : 'Registra la primera inspección técnica de tus equipos.'}
          </p>
          {!hasFilters && (
            <Button onClick={openNew} className="mt-4 gap-2">
              <Plus className="h-4 w-4" /> Nueva inspección
            </Button>
          )}
        </Card>
      ) : (
        <div className="rounded-xl overflow-hidden border border-border shadow-sm bg-card">
          <div className="hidden lg:grid grid-cols-[minmax(220px,2fr)_1.4fr_120px_1.2fr_140px_96px] items-center gap-4 px-5 py-3 bg-muted/40 border-b border-border">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Activo</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tipo</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Fecha</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Inspector</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Resultado</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right pr-2">Acciones</span>
          </div>
          <div className="divide-y divide-border/60">
            {filtered.map(i => {
              const result = INSPECTION_RESULTS[i.result] || INSPECTION_RESULTS.conforme;
              return (
                <div key={i.id} className="grid grid-cols-1 lg:grid-cols-[minmax(220px,2fr)_1.4fr_120px_1.2fr_140px_96px] items-center gap-2 lg:gap-4 px-5 py-4 hover:bg-accent/30 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{i.asset_name || 'Activo sin nombre'}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      {i.asset_code || '—'} · {i.plant_name || 'Sin planta'}
                    </p>
                    {i.observations && <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">{i.observations}</p>}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{INSPECTION_TYPES[i.inspection_type] || '—'}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(i.inspection_date)}</div>
                  <div className="text-xs text-muted-foreground truncate">{i.inspector_name || '—'}</div>
                  <div><Badge variant="outline" className={`text-[10px] ${result.badge}`}>{result.label}</Badge></div>
                  <div className="flex items-center justify-end gap-0.5">
                    <button onClick={() => openEdit(i)} className="p-1.5 rounded-lg hover:bg-amber-50 text-muted-foreground hover:text-amber-600 transition-colors" title="Editar">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => { if (confirm('¿Eliminar esta inspección?')) deleteMutation.mutate(i.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <InspectionFormDialog open={formOpen} onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }} inspection={editing} />
    </div>
  );
}