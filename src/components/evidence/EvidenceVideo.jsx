import React, { useEffect, useState } from 'react';
import { resolveFileUrl } from '@/lib/files';

// Reproductor de video de evidencia (archivo privado con URL firmada).
export default function EvidenceVideo({ fileUri, className }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let active = true;
    if (!fileUri) { setSrc(''); return; }
    resolveFileUrl(fileUri)
      .then(url => { if (active) setSrc(url); })
      .catch(() => {});
    return () => { active = false; };
  }, [fileUri]);

  if (!src) return null;
  return <video src={src} controls className={className} />;
}