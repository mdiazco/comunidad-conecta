import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const EMPTY = { name: '', rut: '', industry: '', contact_name: '', contact_email: '', contact_phone: '', address: '', description: '', status: 'active' };

export default function CompanyFormDialog({ open, onOpenChange, company }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(company ? { ...EMPTY, ...company } : EMPTY);
  }, [open, company]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        rut: form.rut,
        industry: form.industry,
        contact_name: form.contact_name,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        address: form.address,
        description: form.description,
        status: form.status,
      };
      if (company) await base44.entities.Company.update(company.id, payload);
      else await base44.entities.Company.create(payload);
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success(company ? 'Empresa actualizada' : 'Empresa creada');
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.message || 'No se pudo guardar la empresa');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{company ? 'Editar empresa' : 'Nueva empresa'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Label>Razón social *</Label>
              <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Empresas Tucapel S.A." required />
            </div>
            <div>
              <Label>RUT</Label>
              <Input value={form.rut} onChange={e => set('rut', e.target.value)} placeholder="76.543.210-8" />
            </div>
            <div>
              <Label>Industria</Label>
              <Input value={form.industry} onChange={e => set('industry', e.target.value)} placeholder="Manufactura / alimentos" />
            </div>
            <div>
              <Label>Contacto</Label>
              <Input value={form.contact_name} onChange={e => set('contact_name', e.target.value)} />
            </div>
            <div>
              <Label>Email de contacto</Label>
              <Input type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input value={form.contact_phone} onChange={e => set('contact_phone', e.target.value)} />
            </div>
            <div>
              <Label>Dirección</Label>
              <Input value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Descripción</Label>
              <Textarea rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving || !form.name.trim()}>
              {saving ? 'Guardando...' : company ? 'Guardar cambios' : 'Crear empresa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}