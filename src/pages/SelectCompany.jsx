import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CompanyProvider, useCompany } from '@/lib/CompanyContext';
import { Building2, Factory, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const ROLE_LABELS = {
  administrador: 'Administrador',
  comite: 'Comité técnico',
  equipo: 'Equipo',
  operativo: 'Operativo',
};

export default function SelectCompany() {
  return (
    <CompanyProvider>
      <SelectCompanyContent />
    </CompanyProvider>
  );
}

function SelectCompanyContent() {
  const navigate = useNavigate();
  const { companies, loading, activeCompanyId, setActiveCompany } = useCompany();

  useEffect(() => {
    if (!loading && companies.length <= 1) navigate('/dashboard', { replace: true });
  }, [loading, companies.length, navigate]);

  const choose = (id) => {
    setActiveCompany(id);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-[#0B1F35] flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/80 text-xs font-medium mb-5">
            <Building2 className="w-3.5 h-3.5" />
            MPLANT
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white">Selecciona una empresa</h1>
          <p className="text-sm text-white/60 mt-2">
            Elige la empresa con la que quieres trabajar. Los datos de cada empresa se mantienen aislados.
          </p>
        </div>

        <div className="grid gap-3">
          {companies.map((company) => {
            const isActive = company.id === activeCompanyId;
            const role = company.communities.find(c => c.role)?.role;
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => choose(company.id)}
                className={`group w-full text-left rounded-xl border p-4 lg:p-5 transition-all ${
                  isActive
                    ? 'bg-white border-white shadow-lg'
                    : 'bg-white/95 border-white/20 hover:bg-white hover:shadow-lg'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Factory className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-foreground truncate">{company.name}</p>
                      {isActive && <Badge variant="secondary">Actual</Badge>}
                      {role && <Badge variant="outline">{ROLE_LABELS[role] || role}</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {company.communities.map(c => c.name).join(' · ') || 'Sin instalaciones'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium ${
                      isActive ? 'bg-primary text-primary-foreground' : 'border border-input text-foreground'
                    }`}
                  >
                    {isActive ? 'Continuar' : 'Ingresar'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-white/40 mt-6">
          Podrás cambiar de empresa en cualquier momento desde la barra superior.
        </p>
      </div>
    </div>
  );
}