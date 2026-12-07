import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, FolderOpen, FileText, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/industrial';

export default function Documents() {
  const [search, setSearch] = useState('');

  const { data: evidence = [], isLoading } = useQuery({
    queryKey: ['evidence'],
    queryFn: () => base44.entities.Evidence.list('-created_date'),
  });
  const { data: procedures = [] } = useQuery({
    queryKey: ['procedures'],
    queryFn: () => base44.entities.Procedure.list('-created_date'),
  });

  const q = search.toLowerCase();
  const evidenceFiltered = evidence.filter(e =>
    !q || (e.file_name || '').toLowerCase().includes(q) || (e.comment || '').toLowerCase().includes(q)
  );
  const procedureDocs = procedures.filter(p =>
    p.file_url && (!q || (p.name || '').toLowerCase().includes(q))
  );

  const total = evidenceFiltered.length + procedureDocs.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 bg-primary/10 rounded-lg">
            <FolderOpen className="h-4 w-4 text-primary" />
          </div>
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Repositorio</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Documentación</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Fotografías, informes y fichas técnicas asociadas a órdenes de trabajo y procedimientos.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre de archivo o comentario..."
          className="pl-8 h-9 text-sm bg-card"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <Card key={i} className="p-4 animate-pulse"><div className="h-4 bg-muted rounded w-1/2" /></Card>)}
        </div>
      ) : total === 0 ? (
        <Card className="py-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted grid place-items-center mx-auto mb-4">
            <FolderOpen className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No hay documentos</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Los archivos se cargan como evidencia desde la orden de trabajo o el procedimiento correspondiente.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-primary" /> Evidencias de intervención
              </h2>
              <Badge variant="secondary">{evidenceFiltered.length}</Badge>
            </div>
            {evidenceFiltered.length === 0 ? (
              <Card className="p-5 text-sm text-muted-foreground">Sin evidencias que coincidan con la búsqueda.</Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {evidenceFiltered.map(e => (
                  <a
                    key={e.id}
                    href={e.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 grid place-items-center shrink-0">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <p className="text-sm font-semibold mt-3 truncate">{e.file_name || 'Archivo'}</p>
                    {e.comment && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{e.comment}</p>}
                    <p className="text-[11px] text-muted-foreground mt-2">
                      {e.uploaded_by_name || 'Sin autor'} · {formatDate(e.created_date)}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Documentos de procedimientos
              </h2>
              <Badge variant="secondary">{procedureDocs.length}</Badge>
            </div>
            {procedureDocs.length === 0 ? (
              <Card className="p-5 text-sm text-muted-foreground">Sin documentos de procedimientos que coincidan.</Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {procedureDocs.map(p => (
                  <a
                    key={p.id}
                    href={p.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="secondary" className="capitalize text-[10px]">{p.classification}</Badge>
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <p className="text-sm font-semibold mt-3 truncate">{p.name}</p>
                    {p.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
                    <p className="text-[11px] text-muted-foreground mt-2">Procedimiento técnico</p>
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}