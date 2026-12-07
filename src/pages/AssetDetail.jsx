import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  ArrowLeft, Pencil, Trash2, QrCode, MapPin, Calendar, Wrench, FileText,
  Boxes, ExternalLink, ClipboardCheck, Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import AssetFormDialog from '@/components/assets/AssetFormDialog';
import {
  ASSET_CATEGORIES, ASSET_STATUS, CRITICALITY, MAINTENANCE_FREQUENCY,
  INSPECTION_TYPES, INSPECTION_RESULTS, formatDate
} from '@/lib/industrial';

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 border-b border-border/60 last:border-0">
      <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide shrink-0">{label}</span>
      <span className="text-sm text-foreground text-right break-words">{value || '—'}</span>
    </div>
  );
}

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['asset', id],
    queryFn: () => base44.entities.Asset.filter({ id }),
  });
  const asset = assets[0];

  const { data: inspections = [] } = useQuery({
    queryKey: ['asset-inspections', id],
    queryFn: () => base44.entities.Inspection.filter({ asset_id: id }, '-inspection_date'),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Asset.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Activo eliminado');
      navigate('/assets');
    },
    onError: () => toast.error('No se pudo eliminar el activo'),
  });

  const notFound = !isLoading && !asset;

  useEffect(() => {
    if (!notFound) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [notFound]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 bg-muted rounded animate-pulse" />
        <Card className="p-6 animate-pulse"><div className="h-24 bg-muted rounded" /></Card>
      </div>
    );
  }

  if (notFound) {
    return (
      <Card className="py-16 text-center">
        <Boxes className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <h2 className="text-lg font-semibold">Activo no encontrado</h2>
        <p className="text-sm text-muted-foreground mt-1">El activo que buscas no existe o fue eliminado.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/assets">Volver a activos</Link>
        </Button>
      </Card>
    );
  }

  const status = ASSET_STATUS[asset.status] || ASSET_STATUS.operativo;
  const criticality = CRITICALITY[asset.criticality] || CRITICALITY.media;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(`${window.location.origin}/assets/${asset.id}`)}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <button onClick={() => navigate('/assets')} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> Activos y equipos
      </button>

      {/* Cabecera */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="h-14 w-14 rounded-xl bg-primary/10 grid place-items-center shrink-0">
              {asset.photo_url ? (
                <img src={asset.photo_url} alt={asset.name} className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <Boxes className="h-6 w-6 text-primary" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">{asset.code}</span>
                <Badge variant="outline" className={status.badge}>{status.label}</Badge>
                <Badge variant="outline" className={criticality.badge}>Criticidad {criticality.label.toLowerCase()}</Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold mt-2 break-words">{asset.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {ASSET_CATEGORIES[asset.category] || 'Activo'} · {asset.plant_name || 'Sin planta asignada'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" /> Editar
            </Button>
            <Button
              variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive"
              onClick={() => { if (confirm(`¿Eliminar el activo ${asset.code}?`)) deleteMutation.mutate(); }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <Wrench className="h-4 w-4 text-primary" /> Información técnica
            </h2>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <div>
                <InfoRow label="Marca" value={asset.brand} />
                <InfoRow label="Modelo" value={asset.model} />
                <InfoRow label="N° de serie" value={asset.serial_number} />
                <InfoRow label="Fabricante" value={asset.manufacturer} />
                <InfoRow label="Proveedor" value={asset.supplier_name} />
              </div>
              <div>
                <InfoRow label="Frecuencia" value={MAINTENANCE_FREQUENCY[asset.maintenance_frequency]} />
                <InfoRow label="Última mantención" value={formatDate(asset.last_maintenance_date)} />
                <InfoRow label="Próxima mantención" value={formatDate(asset.next_maintenance_date)} />
                <InfoRow label="Adquisición" value={formatDate(asset.acquisition_date)} />
                <InfoRow label="Instalación" value={formatDate(asset.installation_date)} />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-primary" /> Ubicación y responsables
            </h2>
            <div className="grid sm:grid-cols-2 gap-x-8">
              <div>
                <InfoRow label="Planta" value={asset.plant_name} />
                <InfoRow label="Área" value={asset.area} />
                <InfoRow label="Línea productiva" value={asset.production_line} />
              </div>
              <div>
                <InfoRow label="Ubicación" value={asset.location} />
                <InfoRow label="Responsable" value={asset.responsible_name} />
                <InfoRow label="Email" value={asset.responsible_email} />
              </div>
            </div>
          </Card>

          {asset.notes && (
            <Card className="p-5">
              <h2 className="text-sm font-bold flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-primary" /> Observaciones técnicas
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{asset.notes}</p>
            </Card>
          )}

          {/* Inspecciones */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-primary" /> Inspecciones del activo
              </h2>
              <Link to="/inspections" className="text-xs font-semibold text-primary hover:underline">Ver módulo</Link>
            </div>
            {inspections.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aún no hay inspecciones registradas para este activo.</p>
            ) : (
              <div className="space-y-2">
                {inspections.map(insp => {
                  const result = INSPECTION_RESULTS[insp.result] || INSPECTION_RESULTS.conforme;
                  return (
                    <div key={insp.id} className="flex items-start justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{INSPECTION_TYPES[insp.inspection_type] || 'Inspección'}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {formatDate(insp.inspection_date)} · {insp.inspector_name || 'Sin inspector'}
                        </p>
                      </div>
                      <Badge variant="outline" className={`text-[10px] shrink-0 ${result.badge}`}>{result.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          {/* QR */}
          <Card className="p-5 text-center">
            <h2 className="text-sm font-bold flex items-center justify-center gap-2 mb-1">
              <QrCode className="h-4 w-4 text-primary" /> Código QR del activo
            </h2>
            <p className="text-[11px] text-muted-foreground mb-3">Escanea para abrir esta ficha en terreno.</p>
            <img
              src={qrUrl}
              alt={`QR de ${asset.code}`}
              className="mx-auto h-[190px] w-[190px] rounded-lg border border-border bg-white p-1"
            />
            <a
              href={qrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Download className="h-3.5 w-3.5" /> Descargar QR
            </a>
          </Card>

          {/* Documentación */}
          <Card className="p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <FileText className="h-4 w-4 text-primary" /> Documentación
            </h2>
            <div className="space-y-2">
              {asset.manual_url ? (
                <a
                  href={asset.manual_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-accent/40 transition-colors"
                >
                  <span className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-muted-foreground" /> Manual técnico</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <p className="text-xs text-muted-foreground">Sin manual técnico adjunto.</p>
              )}
              {asset.photo_url && (
                <a
                  href={asset.photo_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-accent/40 transition-colors"
                >
                  <span className="flex items-center gap-2 truncate"><ExternalLink className="h-4 w-4 text-muted-foreground" /> Fotografía del activo</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </a>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-primary" /> Trazabilidad
            </h2>
            <InfoRow label="Creado" value={formatDate(asset.created_date)} />
            <InfoRow label="Actualizado" value={formatDate(asset.updated_date)} />
            <InfoRow label="ID" value={<span className="font-mono text-[11px]">{asset.id}</span>} />
          </Card>
        </div>
      </div>

      <AssetFormDialog open={editOpen} onOpenChange={setEditOpen} asset={asset} />
    </div>
  );
}