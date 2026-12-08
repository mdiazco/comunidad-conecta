import React from 'react';
import { ArrowRight } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';

const NAV = [
  ['#plataforma', 'Plataforma'],
  ['#modulos', 'Módulos'],
  ['#roles', 'Perfiles'],
  ['#como-funciona', 'Cómo funciona'],
  ['#acceso', 'Acceso'],
];

export default function LandingHeader({ onLogin }) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <a href="#plataforma" className="flex items-center gap-2.5 no-underline shrink-0">
          <BrandLogo className="h-10 w-fit bg-transparent" />
        </a>

        <nav className="hidden lg:flex items-center gap-7">
          {NAV.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="text-[13px] font-medium text-muted-foreground hover:text-primary transition-colors no-underline"
            >
              {label}
            </a>
          ))}
        </nav>

        <button
          onClick={onLogin}
          className="inline-flex items-center gap-1.5 font-semibold px-4 py-2 rounded-lg text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Ingresar <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}