import React, { useState } from 'react';
import { openFile } from '@/lib/files';
import { toast } from 'sonner';

// Enlace a un archivo privado: genera la URL firmada al hacer clic.
export default function FileLink({ fileUri, className, children }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!fileUri || busy) return;
    setBusy(true);
    try {
      await openFile(fileUri);
    } catch {
      toast.error('No se pudo abrir el archivo');
    } finally {
      setBusy(false);
    }
  };

  return (
    <a href={fileUri} onClick={handleClick} className={className} aria-busy={busy}>
      {children}
    </a>
  );
}