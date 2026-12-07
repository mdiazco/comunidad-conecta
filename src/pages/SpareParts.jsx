import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Search, Package, Pencil, Trash2, X, Minus, AlertTriangle, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import KpiCard from '@/components/dashboard/KpiCard';
import SparePartFormDialog from '@/components/inventory/SparePartFormDialog';
import { SPARE_CATEGORIES, SPARE_UNITS, formatCLP } from '@/lib/industrial';

export default function SpareParts() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [lowOnly, setLowOnly] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { data: parts = [], isLoading } = useQuery({
    queryKey: ['spare-parts'],
    queryFn: () => base44.entities.SparePart.list('-created_date'),
  });

  const adjustStock = useMutation({
    mutationFn: ({ part, delta }) => base44.entities.SparePart.update(part.id, {
      stock: Math.max(0, Number(part.stock || 0) + delta),
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['spare-parts'] }),
    onError: () => toast.error('No se pudo actualizar el stock'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SparePart.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spare-parts'] });
      toast.success('Repuesto eliminado');
    },
    onError: () => toast.error('No se pudo eliminar el repuesto'),
  });

  const isLow = (p) => Number(p.stock || 0) <= Number(p.min_stock || 0);
  const inventoryValue = parts.reduce((sum, p) => sum + Number(p.stock || 0) * Number(p.unit_cost || 0), 0);

  const filtered = parts.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.code || '').toLowerCase().includes(q) ||
      (p.location || '').toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchLow = !lowOnly || isLow(p);
    return matchSearch && matchCategory && matchLow;
  });

  const hasFilters = search || categoryFilter !== 'all' || lowOnly;
  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p) => { setEditing(p); setFormOpen(true); };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Package className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Bodega</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Repuestos e inventario</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Stock actual y mínimo, ubicación, costos y alertas de reposición.
          </p>
        </div>
        <Button onClick={openNew} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Nuevo repuesto
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="Ítems" value={parts.length} hint="Repuestos registrados" icon={Package} tone="primary" />
        <KpiCard label="Stock bajo" value={parts.filter(isLow).length} hint="Bajo el mínimo" icon={AlertTriangle} tone="danger" />
        <KpiCard label="Valor inventario" value={formatCLP(inventoryValue)} hint="Stock × costo unitario" icon={Wallet} tone="success" />
        <KpiCard label="Bodegas" value={new Set(parts.map(p => p.location).filter(Boolean)).size} hint="Ubicaciones con stock" icon={Package} tone="muted" />
      </div>

      <div className="flex flex-wrap gap-2.5 p-3.5 bg-card border border-border rounded-xl shadow-sm">
        <div className="relative min-w-[180px] max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar por código, nombre o ubicación..."
            className="pl-8 h-9 text-sm bg-background"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px] h-9 text-sm bg-background"><SelectValue placeholder="Categoría" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toda categoría</SelectItem>
            {Object.entries(SPARE_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button
          variant={lowOnly ? 'default' : 'outline'}
          size="sm"
          className="h-9 text-xs gap-1.5"
          onClick={() => setLowOnly(v => !v)}
        >
          <AlertTriangle className="h-3.5 w-3.5" /> Solo stock bajo
        </Button>
        {hasFilters && (
          <Button
            variant="ghost" size="sm" className="h-9 text-xs gap-1 text-muted-foreground hover:text-destructive"
            onClick={() => { setSearch(''); setCategoryFilter('all'); setLowOnly(false); }}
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
            <Package className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No hay repuestos registrados</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {hasFilters ? 'Prueba con otros filtros.' : 'Carga tu primer repuesto para controlar el stock de bodega.'}
          </p>
          {!hasFilters && (
            <Button onClick={openNew} className="mt-4 gap-2">
              <Plus className="h-4 w-4" /> Nuevo repuesto
            </Button>
          )}
        </Card>
      ) : (
        <div className="rounded-xl overflow-hidden border border-border shadow-sm bg-card">
          <div className="hidden lg:grid grid-cols-[minmax(220px,2fr)_1fr_1fr_160px_90px_110px_96px] items-center gap-4 px-5 py-3 bg-muted/40 border-b border-border">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Artículo</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Categoría</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ubicación</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Stock</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right">Mínimo</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right">Costo unit.</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right pr-2">Acciones</span>
          </div>
          <div className="divide-y divide-border/60">
            {filtered.map(p => {
              const low = isLow(p);
              return (
                <div key={p.id} className="grid grid-cols-1 lg:grid-cols-[minmax(220px,2fr)_1fr_1fr_160px_90px_110px_96px] items-center gap-2 lg:gap-4 px-5 py-4 hover:bg-accent/30 transition-colors">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0">{p.code}</span>
                      <p className="text-sm font-semibold truncate">{p.name}</p>
                      {low && <Badge variant="outline" className="text-[9px] bg-red-50 text-red-700 border-red-200">Stock bajo</Badge>}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      {p.supplier_name || 'Sin proveedor'} · {p.plant_name || 'Sin planta'}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{SPARE_CATEGORIES[p.category] || '—'}</div>
                  <div className="text-xs text-muted-foreground truncate">{p.location || '—'}</div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => adjustStock.mutate({ part: p, delta: -1 })}
                      className="h-6 w-6 rounded border border-border grid place-items-center text-muted-foreground hover:bg-muted transition-colors"
                      title="Descontar 1"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className={`text-sm font-bold tabular-nums w-12 text-center ${low ? 'text-red-600' : 'text-foreground'}`}>
                      {p.stock || 0}
                    </span>
                    <button
                      onClick={() => adjustStock.mutate({ part: p, delta: 1 })}
                      className="h-6 w-6 rounded border border-border grid place-items-center text-muted-foreground hover:bg-muted transition-colors"
                      title="Agregar 1"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <span className="text-[10px] text-muted-foreground ml-1">{SPARE_UNITS[p.unit] || ''}</span>
                  </div>
                  <div className="text-xs text-muted-foreground text-right tabular-nums">{p.min_stock || 0}</div>
                  <div className="text-xs text-muted-foreground text-right tabular-nums">{formatCLP(p.unit_cost)}</div>
                  <div className="flex items-center justify-end gap-0.5">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-amber-50 text-muted-foreground hover:text-amber-600 transition-colors" title="Editar">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => { if (confirm(`¿Eliminar ${p.name}?`)) deleteMutation.mutate(p.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors" title="Eliminar"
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
              <span className="font-semibold text-foreground">{parts.length}</span> ítems
            </p>
            <p className="text-xs text-muted-foreground">
              Valor filtrado: <span className="font-semibold text-foreground">{formatCLP(filtered.reduce((s, p) => s + Number(p.stock || 0) * Number(p.unit_cost || 0), 0))}</span>
            </p>
          </div>
        </div>
      )}

      <SparePartFormDialog open={formOpen} onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }} part={editing} />
    </div>
  );
}