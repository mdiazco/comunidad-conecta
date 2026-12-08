import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, ListOrdered } from 'lucide-react';
import FileLink from '@/components/common/FileLink';

const CLASS_LABELS = {
  administrativo: 'Administrativo',
  mantenimiento: 'Mantenimiento',
  seguridad: 'Seguridad',
  emergencia: 'Emergencia',
};

export default function ProcedureDetailDialog({ procedure, open, onOpenChange }) {
  if (!procedure) return null;
  const steps = procedure.flow_steps || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="secondary">{CLASS_LABELS[procedure.classification] || procedure.classification}</Badge>
            <Badge variant="outline">{procedure.procedure_type === 'documento' ? 'Documento' : 'Flujo'}</Badge>
          </div>
          <DialogTitle className="text-left leading-snug">{procedure.name}</DialogTitle>
          {procedure.description && (
            <DialogDescription className="text-left">{procedure.description}</DialogDescription>
          )}
        </DialogHeader>

        {procedure.file_url && (
          <FileLink
            fileUri={procedure.file_url}
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <ExternalLink className="h-4 w-4" /> Abrir documento adjunto
          </FileLink>
        )}

        {steps.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-muted-foreground" /> Pasos del flujo ({steps.length})
            </p>
            <ol className="space-y-3">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="h-6 w-6 shrink-0 rounded-full bg-primary/10 text-primary text-xs font-bold grid place-items-center">
                    {s.step_number || i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{s.title}</p>
                    {s.description && <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}