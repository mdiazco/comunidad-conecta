import React from 'react';

export default function LandingFooter({ onLogin }) {
  return (
    <footer className="py-10 px-5 bg-sidebar text-white">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-white/10 border border-white/15 grid place-items-center">
            <span className="text-white font-extrabold text-sm leading-none">V</span>
          </div>
          <div className="leading-none">
            <p className="text-[12px] font-extrabold tracking-[0.18em]">VERTEX</p>
            <p className="text-[7px] tracking-[0.12em] text-white/50 mt-1 leading-[1.5]">GESTIÓN INTELIGENTE<br />DE ACTIVOS INDUSTRIALES</p>
          </div>
        </div>

        <p className="text-xs text-white/50 text-center">
          © {new Date().getFullYear()} VERTEX365 · Plataforma de mantenimiento industrial
        </p>

        <button onClick={onLogin} className="text-xs font-semibold text-white/80 hover:text-white">
          Ingresar
        </button>
      </div>
    </footer>
  );
}