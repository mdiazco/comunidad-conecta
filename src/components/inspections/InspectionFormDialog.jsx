import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { INSPECTION_TYPES, INSPECTION_RESULTS } from '@/lib/industrial';

const today = () => new Date().toISOString().slice(0, 10);

export default function InspectionFormDialog({ open, onOpenChange, inspection }) {
  const { user } = useOutletContext() || {};
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    asset_id: '', inspection_type: 'equipos_produccion', inspection_date: today(),
    inspector_name: '', inspector_email: '', result: 'conforme', observations: '', findings: '', photos_url: '',
  });

  const { data: assets = [] } = useQuery({
    queryKey: ['assets'],
    queryFn: () => base44.entities.Asset.list('-created_date'),
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    if (inspection) {
      setForm({
        asset_id: inspection.asset_id || '',
        inspection_type: inspection.inspection_type || 'equipos_produccion',
        inspection_date: inspection.inspection_date || today(),
        inspector_name: inspection.inspector_name || '',
        inspector_email: inspection.inspector_email || '',
        result: inspection.result || 'conforme',
        observations: inspection.observations || '',
        findings: inspection.findings || '',
        photos_url: inspection.photos_url || '',
      });
    } else {
      setForm({
        asset_id: '', inspection_type: 'equipos_produccion', inspection_date: today(),
        inspector_name: user?.full_name || '', inspector_email: user?.email || '',
        result: 'conforme', observations: '', findings: '', photos_url: '',
      });
    }
  }, [open, inspection, user]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.asset_id) return;
    setSaving(true);
    try {
      const asset = assets.find(a => a.id === form.asset_id);
      const payload = {
        asset_id: form.asset_id,
        asset_name: asset?.name || '',
        asset_code: asset?.code || '',
        plant_id: asset?.plant_id || '',
        plant_name: asset?.plant_name || '',
        inspection_type: form.inspection_type,
        inspection_date: form.inspection_date,
        inspector_name: form.inspector_name,
        inspector_email: form.inspector_email,
        result: form.result,
        observations: form.observations,
        findings: form.findings,
        photos_url: form.photos_url,
      };
      if (inspection) await base44.entities.Inspection.update(inspection.id, payload);
      else await base44.entities.Inspection.create(payload);
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      queryClient.invalidateQueries({ queryKey: ['asset-inspections', form.asset_id] });
      toast.success(inspection ? 'Inspección actualizada' : 'Inspección registrada');
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'No se pudo guardar la inspección');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{inspection ? 'Editar inspección' : 'Nueva inspección técnica'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Label>Activo inspeccionado *</Label>
              <Select value={form.asset_id || 'none'} onValueChange={v => set('asset_id', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Seleccionar activo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Seleccionar activo</SelectItem>
                  {assets.map(a => <SelectItem key={a.id} value={a.id}>{a.code} · {a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tipo de inspección</Label>
              <Select value={form.inspection_type} onValueChange={v => set('inspection_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(INSPECTION_TYPES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Fecha</Label>
              <Input type="date" value={form.inspection_date} onChange={e => set('inspection_date', e.target.value)} required />
            </div>
            <div>
              <Label>Inspector</Label>
              <Input value={form.inspector_name} onChange={e => set('inspector_name', e.target.value)} />
            </div>
            <div>
              <Label>Email del inspector</Label>
              <Input type="email" value={form.inspector_email} onChange={e => set('inspector_email', e.target.value)} />
            </div>
            <div>
              <Label>Resultado</Label>
              <Select value={form.result} onValueChange={v => set('result', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(INSPECTION_RESULTS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>URL de evidencias</Label>
              <Input value={form.photos_url} onChange={e => set('photos_url', e.target.value)} placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <Label>Observaciones</Label>
              <Textarea rows={2} value={form.observations} onChange={e => set('observations', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Hallazgos y acciones recomendadas</Label>
              <Textarea rows={2} value={form.findings} onChange={e => set('findings', e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving || !form.asset_id}>
              {saving ? 'Guardando...' : inspection ? 'Guardar cambios' : 'Registrar inspección'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}