import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, FileDown, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function MonthlyReportDialog({ plants = [] }) {
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [plantId, setPlantId] = useState('');
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!plantId && plants.length > 0) setPlantId(plants[0].id);
  }, [plants, plantId]);

  const reset = () => {
    setResult(null);
    setError('');
  };

  const generate = async () => {
    setLoading(true);
    reset();
    try {
      const res = await base44.functions.invoke('generateMonthlyPlantReport', {
        plant_id: plantId,
        month: Number(month),
        year: Number(year),
      });
      const data = res.data || {};
      if (data.error) throw new Error(data.error);
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: data.file_uri, expires_in: 3600 });
      setResult({ ...data, url: signed_url });
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'No se pudo generar el reporte.');
    } finally {
      setLoading(false);
    }
  };

  const canGenerate = plantId && month && year && !loading;

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <FileText className="h-3.5 w-3.5" /> Reporte mensual
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" /> Reporte mensual por planta
          </DialogTitle>
          <DialogDescription>
            Genera un PDF profesional con los indicadores de mantenimiento y el estado de activos de una planta para el mes seleccionado.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Planta / instalación *</Label>
            <Select value={plantId} onValueChange={(v) => { setPlantId(v); reset(); }}>
              <SelectTrigger><SelectValue placeholder="Seleccionar planta" /></SelectTrigger>
              <SelectContent>
                {plants.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}{p.code ? ` · ${p.code}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Mes *</Label>
              <Select value={month} onValueChange={(v) => { setMonth(v); reset(); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m, i) => (
                    <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Año *</Label>
              <Input
                type="number"
                min={2000}
                max={2100}
                value={year}
                onChange={(e) => { setYear(e.target.value); reset(); }}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 space-y-2">
              <p className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> Reporte generado · {result.summary?.period}
              </p>
              <p className="text-xs text-emerald-700">
                {result.summary?.activos || 0} activos · {result.summary?.ordenes_finalizadas || 0} OT finalizadas ·{' '}
                {result.summary?.ordenes_abiertas || 0} OT abiertas · {result.summary?.inspecciones_no_conformes || 0} inspecciones no conformes
              </p>
              <Button asChild size="sm" className="gap-1.5">
                <a href={result.url} target="_blank" rel="noreferrer">
                  <FileDown className="h-3.5 w-3.5" /> Abrir PDF
                </a>
              </Button>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-1">
            <Button variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
            <Button onClick={generate} disabled={!canGenerate} className="gap-1.5">
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
              {loading ? 'Generando...' : 'Generar PDF'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}