import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Plus, Search, Factory, MapPin, Pencil, Trash2, Boxes, Layers, Building2, X, User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import KpiCard from '@/components/dashboard/KpiCard';
import PlantFormDialog from '@/components/plants/PlantFormDialog';
import CompanyFormDialog from '@/components/companies/CompanyFormDialog';
import { useCompany } from '@/lib/CompanyContext';

export default function Plants() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);

  const { activeCompanyId } = useCompany();
  const { data: allPlants = [], isLoading } = useQuery({
    queryKey: ['plants'],
    queryFn: () => base44.entities.Plant.list('-created_date'),
  });
  // Multitenant: sólo las plantas de la empresa activa
  const plants = activeCompanyId ? allPlants.filter(p => p.company_id === activeCompanyId) : allPlants;
  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list('-created_date'),
  });
  const { data: assets = [] } = useQuery({
    queryKey: ['assets'],
    queryFn: () => base44.entities.Asset.list('-created_date'),
  });

  const deletePlant = useMutation({
    mutationFn: (id) => base44.entities.Plant.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plants'] });
      toast.success('Planta eliminada');
    },
    onError: () => toast.error('No se pudo eliminar la planta'),
  });

  const deleteCompany = useMutation({
    mutationFn: (id) => base44.entities.Company.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Empresa eliminada');
    },
    onError: () => toast.error('No se pudo eliminar la empresa'),
  });

  const assetsByPlant = assets.reduce((acc, a) => {
    if (a.plant_id) acc[a.plant_id] = (acc[a.plant_id] || 0) + 1;
    return acc;
  }, {});

  const filtered = plants.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.code || '').toLowerCase().includes(q) ||
      (p.comuna || '').toLowerCase().includes(q);
    const matchCompany = companyFilter === 'all' || p.company_id === companyFilter;
    const matchStatus = statusFilter === 'all' || (p.status || 'active') === statusFilter;
    return matchSearch && matchCompany && matchStatus;
  });

  const hasFilters = search || companyFilter !== 'all' || statusFilter !== 'all';

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p) => { setEditing(p); setFormOpen(true); };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Factory className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Estructura</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Plantas e instalaciones</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Empresa → planta → área → línea productiva. Base de la jerarquía operacional.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Nueva planta
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Plantas" value={plants.length} hint="Instalaciones registradas" icon={Factory} tone="primary" />
        <KpiCard label="Activas" value={plants.filter(p => (p.status || 'active') !== 'inactive').length} hint="En operación" icon={Layers} tone="success" />
        <KpiCard label="Empresas" value={companies.length} hint="Clientes en la plataforma" icon={Building2} tone="muted" />
        <KpiCard label="Activos" value={assets.length} hint="Equipos asociados" icon={Boxes} tone="warning" />
      </div>

      {/* Empresas */}
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" /> Empresas
          </p>
          <Button size="sm" variant="outline" onClick={() => { setEditingCompany(null); setCompanyOpen(true); }}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Empresa
          </Button>
        </div>
        {companies.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Aún no hay empresas registradas. Crea la primera para agrupar tus plantas.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {companies.map(c => (
              <div key={c.id} className="flex items-center gap-2 border border-border rounded-lg px-2.5 py-1.5 bg-background">
                <span className="text-xs font-medium text-foreground">{c.name}</span>
                {c.rut && <span className="text-[10px] text-muted-foreground">{c.rut}</span>}
                <button
                  onClick={() => { setEditingCompany(c); setCompanyOpen(true); }}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  title="Editar empresa"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  onClick={() => { if (confirm(`¿Eliminar la empresa ${c.name}?`)) deleteCompany.mutate(c.id); }}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                  title="Eliminar empresa"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2.5 p-3.5 bg-card border border-border rounded-xl shadow-sm">
        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, código o comuna..."
            className="pl-8 h-9 text-sm bg-background"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={companyFilter} onValueChange={setCompanyFilter}>
          <SelectTrigger className="w-[180px] h-9 text-sm bg-background">
            <SelectValue placeholder="Empresa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las empresas</SelectItem>
            {companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-9 text-sm bg-background">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo estado</SelectItem>
            <SelectItem value="active">Activas</SelectItem>
            <SelectItem value="inactive">Inactivas</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost" size="sm" className="h-9 text-xs gap-1 text-muted-foreground hover:text-destructive"
            onClick={() => { setSearch(''); setCompanyFilter('all'); setStatusFilter('all'); }}
          >
            <X className="h-3.5 w-3.5" /> Limpiar
          </Button>
        )}
      </div>

      {/* Listado */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="p-5 animate-pulse space-y-3">
              <div className="h-3 bg-muted rounded w-1/3" />
              <div className="h-4 bg-muted rounded w-2/3" />
              <div className="h-16 bg-muted rounded" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted grid place-items-center mx-auto mb-4">
            <Factory className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No hay plantas registradas</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasFilters ? 'Prueba con otros filtros.' : 'Crea tu primera instalación para comenzar a cargar activos.'}
          </p>
          {!hasFilters && (
            <Button onClick={openNew} className="mt-4 gap-2">
              <Plus className="h-4 w-4" /> Nueva planta
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(p => {
            const inactive = (p.status || 'active') === 'inactive';
            return (
              <Card key={p.id} className="p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">{p.code}</span>
                      <Badge variant="outline" className={inactive ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}>
                        {inactive ? 'Inactiva' : 'Activa'}
                      </Badge>
                    </div>
                    <h3 className="font-bold text-[15px] mt-2 truncate">{p.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{p.company_name || 'Sin empresa asignada'}</p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)} title="Editar">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => { if (confirm(`¿Eliminar la planta ${p.name}?`)) deletePlant.mutate(p.id); }}
                      title="Eliminar"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{[p.comuna, p.region].filter(Boolean).join(', ') || 'Sin ubicación'}</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-muted/50 p-2 text-center">
                    <p className="text-sm font-bold tabular-nums">{(p.areas || []).length}</p>
                    <p className="text-[10px] text-muted-foreground">Áreas</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2 text-center">
                    <p className="text-sm font-bold tabular-nums">{(p.production_lines || []).length}</p>
                    <p className="text-[10px] text-muted-foreground">Líneas</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2 text-center">
                    <p className="text-sm font-bold tabular-nums">{assetsByPlant[p.id] || 0}</p>
                    <p className="text-[10px] text-muted-foreground">Activos</p>
                  </div>
                </div>

                {p.manager_name && (
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <User className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{p.manager_name}</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <PlantFormDialog open={formOpen} onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }} plant={editing} />
      <CompanyFormDialog open={companyOpen} onOpenChange={(v) => { setCompanyOpen(v); if (!v) setEditingCompany(null); }} company={editingCompany} />
    </div>
  );
}