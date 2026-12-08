import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'mplant_active_company_id';
const CompanyContext = createContext(null);

/**
 * Contexto multiempresa (multi-tenant).
 * Las empresas disponibles se derivan de las instalaciones (Community) a las que
 * el usuario tiene acceso según getMyCommunity. La empresa activa se guarda en
 * el navegador y es la que filtra todos los módulos.
 */
export function CompanyProvider({ children }) {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  // Por sesión: cada ingreso obliga a elegir empresa (validación multitenant).
  const [activeCompanyId, setActiveCompanyIdState] = useState(() => sessionStorage.getItem(STORAGE_KEY));

  useEffect(() => {
    let alive = true;
    base44.functions.invoke('getMyCommunity', {})
      .then(res => { if (alive) setCommunities(res?.data?.communities || []); })
      .catch(() => { if (alive) setCommunities([]); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const setActiveCompany = useCallback((id) => {
    if (id) sessionStorage.setItem(STORAGE_KEY, id);
    else sessionStorage.removeItem(STORAGE_KEY);
    setActiveCompanyIdState(id || null);
  }, []);

  const companies = useMemo(() => {
    const map = new Map();
    for (const c of communities) {
      const id = c.company_id || 'sin-empresa';
      if (!map.has(id)) map.set(id, { id, name: c.company_name || 'MPLANT', communities: [] });
      map.get(id).communities.push({ id: c.id, name: c.name, role: c.role || null });
    }
    return [...map.values()];
  }, [communities]);

  // Con una sola empresa disponible se selecciona automáticamente.
  useEffect(() => {
    if (loading || companies.length === 0) return;
    if (companies.some(c => c.id === activeCompanyId)) return;
    if (companies.length === 1) setActiveCompany(companies[0].id);
    else if (activeCompanyId) setActiveCompany(null);
  }, [loading, companies, activeCompanyId, setActiveCompany]);

  const activeCompany = companies.find(c => c.id === activeCompanyId) || null;

  const value = {
    companies,
    loading,
    activeCompany,
    activeCompanyId: activeCompany?.id || null,
    setActiveCompany,
    // IDs de instalaciones de la empresa activa; null = sin filtro
    communityIds: activeCompany ? activeCompany.communities.map(c => c.id) : null,
  };

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error('useCompany debe usarse dentro de CompanyProvider');
  return ctx;
}