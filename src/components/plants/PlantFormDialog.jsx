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

const EMPTY = {
  name: '', code: '', company_id: '', address: '', region: '', comuna: '',
  manager_name: '', manager_email: '', description: '', status: 'active',
  areasText: '', linesText: '',
};

const toList = (text) => (text || '').split(',').map(s => s.trim()).filter(Boolean);

export default function PlantFormDialog({ open, onOpenChange, plant }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list('-created_date'),
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    setForm(plant ? {
      ...EMPTY,
      ...plant,
      areasText: (plant.areas || []).join(', '),
      linesText: (plant.production_lines || []).join(', '),
    } : EMPTY);
  }, [open, plant]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    setSaving(true);
    try {
      const company = companies.find(c => c.id === form.company_id);
      const payload = {
        name: form.name.trim(),
        code: form.code.trim(),
        company_id: form.company_id || '',
        company_name: company?.name || '',
        address: form.address,
        region: form.region,
        comuna: form.comuna,
        manager_name: form.manager_name,
        manager_email: form.manager_email,
        description: form.description,
        status: form.status,
        areas: toList(form.areasText),
        production_lines: toList(form.linesText),
      };
      if (plant) await base44.entities.Plant.update(plant.id, payload);
      else await base44.entities.Plant.create(payload);
      queryClient.invalidateQueries({ queryKey: ['plants'] });
      toast.success(plant ? 'Planta actualizada' : 'Planta creada');
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'No se pudo guardar la planta');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plant ? 'Editar planta' : 'Nueva planta o instalación'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Empresa</Label>
              <Select value={form.company_id || 'none'} onValueChange={v => set('company_id', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Seleccionar empresa" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin empresa asignada</SelectItem>
                  {companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Código *</Label>
              <Input value={form.code} onChange={e => set('code', e.target.value)} placeholder="PL-01" required />
            </div>
            <div className="sm:col-span-2">
              <Label>Nombre de la planta *</Label>
              <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Planta Tucapel Norte" required />
            </div>
            <div>
              <Label>Región</Label>
              <Input value={form.region} onChange={e => set('region', e.target.value)} placeholder="Biobío" />
            </div>
            <div>
              <Label>Comuna</Label>
              <Input value={form.comuna} onChange={e => set('comuna', e.target.value)} placeholder="Los Ángeles" />
            </div>
            <div className="sm:col-span-2">
              <Label>Dirección</Label>
              <Input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Camino a Nacimiento km 8" />
            </div>
            <div>
              <Label>Jefe de planta</Label>
              <Input value={form.manager_name} onChange={e => set('manager_name', e.target.value)} />
            </div>
            <div>
              <Label>Email del jefe de planta</Label>
              <Input type="email" value={form.manager_email} onChange={e => set('manager_email', e.target.value)} />
            </div>
            <div>
              <Label>Áreas</Label>
              <Input value={form.areasText} onChange={e => set('areasText', e.target.value)} placeholder="Producción, Bodega, Mantención" />
              <p className="text-[11px] text-muted-foreground mt-1">Separa cada área con una coma.</p>
            </div>
            <div>
              <Label>Líneas productivas</Label>
              <Input value={form.linesText} onChange={e => set('linesText', e.target.value)} placeholder="Línea 1, Línea 2" />
              <p className="text-[11px] text-muted-foreground mt-1">Separa cada línea con una coma.</p>
            </div>
            <div>
              <Label>Estado</Label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activa</SelectItem>
                  <SelectItem value="inactive">Inactiva</SelectItem>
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
            <Button type="submit" disabled={saving || !form.name.trim() || !form.code.trim()}>
              {saving ? 'Guardando...' : plant ? 'Guardar cambios' : 'Crear planta'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}