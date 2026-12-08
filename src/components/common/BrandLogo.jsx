import React from 'react';
import { cn } from '@/lib/utils';

export const VERTEX_LOGO_URL =
  'https://base44.app/api/apps/69be92d9b179f726fbced205/files/mp/public/69be92d9b179f726fbced205/e5efd1feae5e47368f3a110b9937f5f0_vertex-logo.png';

/**
 * Logo corporativo VERTEX 365.
 * variant="full" → logo completo (icono + wordmark + bajada)
 * variant="mark" → sólo el isotipo, recortado al cuadrado izquierdo
 */
export default function BrandLogo({ variant = 'full', fullWidth = false, className }) {
  const isMark = variant === 'mark';

  return (
    <div
      className={cn(
        'bg-white rounded-lg overflow-hidden flex items-center justify-center shrink-0',
        className
      )}
    >
      <img
        src={VERTEX_LOGO_URL}
        alt="VERTEX 365 — Gestión inteligente de activos industriales"
        className={cn(
          isMark && 'h-full w-full object-cover object-left',
          fullWidth && 'block w-full h-auto',
          !isMark && !fullWidth && 'h-full w-auto object-contain'
        )}
      />
    </div>
  );
}