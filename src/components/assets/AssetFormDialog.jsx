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
import { ASSET_CATEGORIES, ASSET_STATUS, CRITICALITY, MAINTENANCE_FREQUENCY } from '@/lib/industrial';

const EMPTY = {
  code: '', name: '', category: 'equipos_produccion', brand: '', model: '', serial_number: '',
  manufacturer: '', supplier_name: '', company_id: '', plant_id: '', area: '', production_line: '',
  location: '', acquisition_date: '', installation_date: '', responsible_name: '', responsible_email: '',
  criticality: 'media', status: 'operativo', maintenance_frequency: 'mensual',
  last_maintenance_date: '', next_maintenance_date: '', manual_url: '', photo_url: '', notes: '',
};

export default function AssetFormDialog({ open, onOpenChange, asset }) {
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
    setForm(asset ? { ...EMPTY, ...asset } : EMPTY);
  }, [open, asset]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handlePlantChange = (plantId) => {
    const plant = plants.find(p => p.id === plantId);
    setForm(prev => ({
      ...prev,
      plant_id: plantId === 'none' ? '' : plantId,
      company_id: plant?.company_id || prev.company_id,
    }));
  };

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
        brand: form.brand,
        model: form.model,
        serial_number: form.serial_number,
        manufacturer: form.manufacturer,
        supplier_name: form.supplier_name,
        company_id: plant?.company_id || form.company_id || '',
        company_name: plant?.company_name || '',
        plant_id: form.plant_id || '',
        plant_name: plant?.name || '',
        area: form.area,
        production_line: form.production_line,
        location: form.location,
        acquisition_date: form.acquisition_date || '',
        installation_date: form.installation_date || '',
        responsible_name: form.responsible_name,
        responsible_email: form.responsible_email,
        criticality: form.criticality,
        status: form.status,
        maintenance_frequency: form.maintenance_frequency,
        last_maintenance_date: form.last_maintenance_date || '',
        next_maintenance_date: form.next_maintenance_date || '',
        manual_url: form.manual_url,
        photo_url: form.photo_url,
        notes: form.notes,
      };
      if (asset) await base44.entities.Asset.update(asset.id, payload);
      else await base44.entities.Asset.create(payload);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['asset', asset?.id] });
      toast.success(asset ? 'Activo actualizado' : 'Activo registrado');
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'No se pudo guardar el activo');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{asset ? 'Editar activo' : 'Nuevo activo industrial'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <section>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Identificación</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Código único *</Label>
                <Input value={form.code} onChange={e => set('code', e.target.value)} placeholder="TC-PL1-MOT-001" required />
              </div>
              <div>
                <Label>Nombre del equipo *</Label>
                <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Motor principal extrusora" required />
              </div>
              <div>
                <Label>Categoría *</Label>
                <Select value={form.category} onValueChange={v => set('category', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(ASSET_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Marca</Label>
                <Input value={form.brand} onChange={e => set('brand', e.target.value)} />
              </div>
              <div>
                <Label>Modelo</Label>
                <Input value={form.model} onChange={e => set('model', e.target.value)} />
              </div>
              <div>
                <Label>Número de serie</Label>
                <Input value={form.serial_number} onChange={e => set('serial_number', e.target.value)} />
              </div>
              <div>
                <Label>Fabricante</Label>
                <Input value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} />
              </div>
              <div>
                <Label>Proveedor</Label>
                <Input value={form.supplier_name} onChange={e => set('supplier_name', e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Ubicación</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Planta</Label>
                <Select value={form.plant_id || 'none'} onValueChange={handlePlantChange}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar planta" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin planta asignada</SelectItem>
                    {plants.map(p => <SelectItem key={p.id} value={p.id}>{p.code} · {p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Área</Label>
                <Input value={form.area} onChange={e => set('area', e.target.value)} placeholder="Producción" />
              </div>
              <div>
                <Label>Línea productiva</Label>
                <Input value={form.production_line} onChange={e => set('production_line', e.target.value)} placeholder="Línea 1" />
              </div>
              <div>
                <Label>Ubicación específica</Label>
                <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Sala de máquinas, sector B" />
              </div>
            </div>
          </section>

          <section>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Operación y criticidad</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Criticidad</Label>
                <Select value={form.criticality} onValueChange={v => set('criticality', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CRITICALITY).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Estado operacional</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(ASSET_STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Frecuencia de mantenimiento</Label>
                <Select value={form.maintenance_frequency} onValueChange={v => set('maintenance_frequency', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(MAINTENANCE_FREQUENCY).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Responsable</Label>
                <Input value={form.responsible_name} onChange={e => set('responsible_name', e.target.value)} />
              </div>
              <div>
                <Label>Email del responsable</Label>
                <Input type="email" value={form.responsible_email} onChange={e => set('responsible_email', e.target.value)} />
              </div>
              <div>
                <Label>Fecha de adquisición</Label>
                <Input type="date" value={form.acquisition_date || ''} onChange={e => set('acquisition_date', e.target.value)} />
              </div>
              <div>
                <Label>Fecha de instalación</Label>
                <Input type="date" value={form.installation_date || ''} onChange={e => set('installation_date', e.target.value)} />
              </div>
              <div>
                <Label>Última mantención</Label>
                <Input type="date" value={form.last_maintenance_date || ''} onChange={e => set('last_maintenance_date', e.target.value)} />
              </div>
              <div>
                <Label>Próxima mantención</Label>
                <Input type="date" value={form.next_maintenance_date || ''} onChange={e => set('next_maintenance_date', e.target.value)} />
              </div>
            </div>
          </section>

          <section>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Documentación</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>URL del manual técnico</Label>
                <Input value={form.manual_url} onChange={e => set('manual_url', e.target.value)} placeholder="https://..." />
              </div>
              <div>
                <Label>URL de fotografía</Label>
                <Input value={form.photo_url} onChange={e => set('photo_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="sm:col-span-2">
                <Label>Observaciones técnicas</Label>
                <Textarea rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} />
              </div>
            </div>
          </section>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving || !form.code.trim() || !form.name.trim()}>
              {saving ? 'Guardando...' : asset ? 'Guardar cambios' : 'Registrar activo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}