import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { SPARE_CATEGORIES, SPARE_UNITS } from '@/lib/industrial';

const EMPTY = {
  code: '', name: '', category: 'mecanico', unit: 'unidad', stock: 0, min_stock: 0,
  location: '', supplier_name: '', unit_cost: 0, plant_id: '', status: 'active', description: '',
};

export default function SparePartFormDialog({ open, onOpenChange, part }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const { data: plants = [] } = useQuery({
    queryKey: ['plants'],
    queryFn: () => base44.entities.Plant.list('-created_date'),
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    setForm(part ? { ...EMPTY, ...part } : EMPTY);
  }, [open, part]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) return;
    setSaving(true);
    try {
      const plant = plants.find(p => p.id === form.plant_id);
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        category: form.category,
        unit: form.unit,
        stock: Number(form.stock) || 0,
        min_stock: Number(form.min_stock) || 0,
        location: form.location,
        supplier_name: form.supplier_name,
        unit_cost: Number(form.unit_cost) || 0,
        plant_id: form.plant_id || '',
        plant_name: plant?.name || '',
        status: form.status,
        description: form.description,
      };
      if (part) await base44.entities.SparePart.update(part.id, payload);
      else await base44.entities.SparePart.create(payload);
      queryClient.invalidateQueries({ queryKey: ['spare-parts'] });
      toast.success(part ? 'Repuesto actualizado' : 'Repuesto creado');
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'No se pudo guardar el repuesto');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{part ? 'Editar repuesto' : 'Nuevo repuesto o material'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Código *</Label>
              <Input value={form.code} onChange={e => set('code', e.target.value)} placeholder="REP-0001" required />
            </div>
            <div>
              <Label>Nombre *</Label>
              <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Rodamiento SKF 6205" required />
            </div>
            <div>
              <Label>Categoría</Label>
              <Select value={form.category} onValueChange={v => set('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SPARE_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Unidad de medida</Label>
              <Select value={form.unit} onValueChange={v => set('unit', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SPARE_UNITS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Stock actual</Label>
              <Input type="number" min="0" value={form.stock} onChange={e => set('stock', e.target.value)} />
            </div>
            <div>
              <Label>Stock mínimo</Label>
              <Input type="number" min="0" value={form.min_stock} onChange={e => set('min_stock', e.target.value)} />
            </div>
            <div>
              <Label>Costo unitario (CLP)</Label>
              <Input type="number" min="0" value={form.unit_cost} onChange={e => set('unit_cost', e.target.value)} />
            </div>
            <div>
              <Label>Ubicación en bodega</Label>
              <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Estante B-3" />
            </div>
            <div>
              <Label>Proveedor</Label>
              <Input value={form.supplier_name} onChange={e => set('supplier_name', e.target.value)} />
            </div>
            <div>
              <Label>Planta</Label>
              <Select value={form.plant_id || 'none'} onValueChange={v => set('plant_id', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Sin planta" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin planta</SelectItem>
                  {plants.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Estado</Label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Descripción</Label>
              <Textarea rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving || !form.code.trim() || !form.name.trim()}>
              {saving ? 'Guardando...' : part ? 'Guardar cambios' : 'Crear repuesto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}