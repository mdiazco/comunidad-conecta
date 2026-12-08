import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import {
  Plus, Search, Boxes, Eye, Pencil, Trash2, X, AlertTriangle, CheckCircle2, Wrench, PowerOff, QrCode
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import KpiCard from '@/components/dashboard/KpiCard';
import AssetFormDialog from '@/components/assets/AssetFormDialog';
import { ASSET_CATEGORIES, ASSET_STATUS, CRITICALITY, formatDate } from '@/lib/industrial';
import { useCompany } from '@/lib/CompanyContext';

export default function Assets() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [plantFilter, setPlantFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [criticalityFilter, setCriticalityFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { activeCompanyId } = useCompany();
  const { data: allAssets = [], isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: () => base44.entities.Asset.list('-created_date'),
  });
  const { data: allPlants = [] } = useQuery({
    queryKey: ['plants'],
    queryFn: () => base44.entities.Plant.list('-created_date'),
  });
  // Multitenant: sólo activos de la empresa activa
  const plants = activeCompanyId ? allPlants.filter(p => p.company_id === activeCompanyId) : allPlants;
  const assets = activeCompanyId ? allAssets.filter(a => a.company_id === activeCompanyId) : allAssets;

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Asset.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Activo eliminado');
    },
    onError: () => toast.error('No se pudo eliminar el activo'),
  });

  const filtered = assets.filter(a => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (a.name || '').toLowerCase().includes(q) ||
      (a.code || '').toLowerCase().includes(q) ||
      (a.brand || '').toLowerCase().includes(q) ||
      (a.serial_number || '').toLowerCase().includes(q);
    const matchPlant = plantFilter === 'all' || a.plant_id === plantFilter;
    const matchCategory = categoryFilter === 'all' || a.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchCriticality = criticalityFilter === 'all' || a.criticality === criticalityFilter;
    return matchSearch && matchPlant && matchCategory && matchStatus && matchCriticality;
  });

  const hasFilters = search || plantFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all' || criticalityFilter !== 'all';

  const stats = {
    total: assets.length,
    operativos: assets.filter(a => a.status === 'operativo').length,
    mantenimiento: assets.filter(a => a.status === 'en_mantenimiento').length,
    fueraServicio: assets.filter(a => a.status === 'fuera_de_servicio').length,
    criticos: assets.filter(a => a.criticality === 'critica').length,
  };

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (asset) => { setEditing(asset); setFormOpen(true); };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Boxes className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Registro maestro</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Activos y equipos</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Ficha técnica, criticidad, documentación y QR individual por equipo.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Nuevo activo
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KpiCard label="Activos" value={stats.total} hint="Registrados" icon={Boxes} tone="primary" />
        <KpiCard label="Operativos" value={stats.operativos} hint="Disponibles" icon={CheckCircle2} tone="success" />
        <KpiCard label="En mantenimiento" value={stats.mantenimiento} hint="Intervención en curso" icon={Wrench} tone="warning" />
        <KpiCard label="Fuera de servicio" value={stats.fueraServicio} hint="Detenidos" icon={PowerOff} tone="danger" />
        <KpiCard label="Críticos" value={stats.criticos} hint="Criticidad crítica" icon={AlertTriangle} tone="danger" />
      </div>

      <div className="flex flex-wrap gap-2.5 p-3.5 bg-card border border-border rounded-xl shadow-sm">
        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar por código, nombre, marca o serie..."
            className="pl-8 h-9 text-sm bg-background"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={plantFilter} onValueChange={setPlantFilter}>
          <SelectTrigger className="w-[170px] h-9 text-sm bg-background"><SelectValue placeholder="Planta" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las plantas</SelectItem>
            {plants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[170px] h-9 text-sm bg-background"><SelectValue placeholder="Categoría" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toda categoría</SelectItem>
            {Object.entries(ASSET_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] h-9 text-sm bg-background"><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo estado</SelectItem>
            {Object.entries(ASSET_STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={criticalityFilter} onValueChange={setCriticalityFilter}>
          <SelectTrigger className="w-[140px] h-9 text-sm bg-background"><SelectValue placeholder="Criticidad" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toda criticidad</SelectItem>
            {Object.entries(CRITICALITY).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost" size="sm" className="h-9 text-xs gap-1 text-muted-foreground hover:text-destructive"
            onClick={() => { setSearch(''); setPlantFilter('all'); setCategoryFilter('all'); setStatusFilter('all'); setCriticalityFilter('all'); }}
          >
            <X className="h-3.5 w-3.5" /> Limpiar
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="p-4 animate-pulse"><div className="h-4 bg-muted rounded w-1/2" /></Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted grid place-items-center mx-auto mb-4">
            <Boxes className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No hay activos registrados</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasFilters ? 'Prueba con otros filtros.' : 'Registra tu primer equipo para comenzar a controlar su mantenimiento.'}
          </p>
          {!hasFilters && (
            <Button onClick={openNew} className="mt-4 gap-2">
              <Plus className="h-4 w-4" /> Nuevo activo
            </Button>
          )}
        </Card>
      ) : (
        <div className="rounded-xl overflow-hidden border border-border shadow-sm bg-card">
          <div className="hidden lg:grid grid-cols-[minmax(220px,2fr)_1.2fr_1fr_110px_140px_110px_100px] items-center gap-4 px-5 py-3 bg-muted/40 border-b border-border">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Activo</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ubicación</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Categoría</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Criticidad</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Estado</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Próx. mant.</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right pr-2">Acciones</span>
          </div>

          <div className="divide-y divide-border/60">
            {filtered.map(a => {
              const status = ASSET_STATUS[a.status] || ASSET_STATUS.operativo;
              const criticality = CRITICALITY[a.criticality] || CRITICALITY.media;
              return (
                <div
                  key={a.id}
                  className="group grid grid-cols-1 lg:grid-cols-[minmax(220px,2fr)_1.2fr_1fr_110px_140px_110px_100px] items-center gap-2 lg:gap-4 px-5 py-4 hover:bg-accent/30 transition-colors cursor-pointer"
                  onClick={() => navigate(`/assets/${a.id}`)}
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${status.dot}`} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0">{a.code}</span>
                        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">{a.name}</p>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {[a.brand, a.model].filter(Boolean).join(' · ') || 'Sin marca / modelo'}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 text-xs text-muted-foreground">
                    <p className="truncate font-medium text-foreground">{a.plant_name || 'Sin planta'}</p>
                    <p className="truncate">{[a.area, a.production_line].filter(Boolean).join(' · ') || '—'}</p>
                  </div>

                  <div className="text-xs text-muted-foreground truncate">{ASSET_CATEGORIES[a.category] || '—'}</div>

                  <div>
                    <Badge variant="outline" className={`text-[10px] ${criticality.badge}`}>{criticality.label}</Badge>
                  </div>

                  <div>
                    <Badge variant="outline" className={`text-[10px] ${status.badge}`}>{status.label}</Badge>
                  </div>

                  <div className="text-xs text-muted-foreground">{formatDate(a.next_maintenance_date)}</div>

                  <div className="flex items-center justify-end gap-0.5" onClick={e => e.stopPropagation()}>
                    <Link to={`/assets/${a.id}`} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="Ver ficha">
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => openEdit(a)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 text-muted-foreground hover:text-amber-600 transition-colors"
                      title="Editar"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => { if (confirm(`¿Eliminar el activo ${a.code}?`)) deleteMutation.mutate(a.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3 bg-muted/20 border-t border-border flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{filtered.length}</span> de{' '}
              <span className="font-semibold text-foreground">{assets.length}</span> activos
            </p>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <QrCode className="h-3 w-3" /> Cada activo tiene su ficha con QR
            </span>
          </div>
        </div>
      )}

      <AssetFormDialog open={formOpen} onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }} asset={editing} />
    </div>
  );
}