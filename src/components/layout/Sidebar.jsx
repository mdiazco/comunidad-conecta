import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Factory, Boxes, ClipboardList, CalendarClock, ClipboardCheck,
  FileText, Package, Truck, BarChart3, FolderOpen, Users, Settings,
  LogOut, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { base44 } from '@/api/base44Client';

const NAV_ITEMS = [
  { path: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/plants',      icon: Factory,         label: 'Plantas e instalaciones' },
  { path: '/assets',      icon: Boxes,           label: 'Activos y equipos' },
  { path: '/tasks',       icon: ClipboardList,   label: 'Órdenes de trabajo' },
  { path: '/maintenances', icon: CalendarClock,  label: 'Mantenimiento preventivo' },
  { path: '/inspections', icon: ClipboardCheck,  label: 'Inspecciones' },
  { path: '/procedures',  icon: FileText,        label: 'Procedimientos técnicos' },
  { path: '/spare-parts', icon: Package,         label: 'Repuestos e inventario' },
  { path: '/suppliers',   icon: Truck,           label: 'Contratistas y proveedores' },
  { path: '/reports',     icon: BarChart3,       label: 'Reportes e indicadores' },
  { path: '/documents',   icon: FolderOpen,      label: 'Documentación' },
  { path: '/users',       icon: Users,           label: 'Usuarios y permisos', superadminOnly: true },
  { path: '/settings',    icon: Settings,        label: 'Configuración', superadminOnly: true },
];

export default function Sidebar({ user, rbac, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const location = useLocation();
  const isSuperAdmin = rbac?.isSuperAdmin ?? (user?.role === 'superadmin' || user?.role === 'admin');

  const filteredItems = NAV_ITEMS.filter(item => {
    if (item.superadminOnly) return isSuperAdmin;
    return true;
  });

  const handleLogout = () => base44.auth.logout('/');

  const navContent = (
    <div className="flex flex-col h-full relative">
      {/* Brand */}
      <div className={cn(
        "relative z-[1] flex items-center shrink-0 border-b border-white/10",
        collapsed ? "p-3 justify-center h-[62px]" : "h-[62px] px-4 gap-2.5"
      )}>
        <div className="h-9 w-9 shrink-0 rounded-lg bg-white/10 border border-white/20 grid place-items-center">
          <span className="text-white font-extrabold text-base leading-none tracking-tight">V</span>
        </div>
        {!collapsed && (
          <div className="leading-none min-w-0">
            <p className="text-[13px] font-extrabold tracking-[0.18em] text-white">VERTEX</p>
            <p className="text-[7px] tracking-[0.12em] text-white/55 mt-1 leading-[1.5]">GESTIÓN INTELIGENTE<br />DE ACTIVOS INDUSTRIALES</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className={cn(
        "relative z-[1] flex-1 overflow-y-auto mt-3",
        collapsed ? "flex flex-col gap-[3px] px-1" : "grid gap-[3px] px-2"
      )}>
        {filteredItems.map((item, i) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "cc-nav-item group relative flex items-center rounded-lg no-underline",
                "text-white/70 hover:text-white hover:bg-white/[0.10]",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/80 focus-visible:outline-offset-2",
                "transition-[background,color] duration-150 ease-out",
                collapsed ? "justify-center min-h-[34px] p-2" : "min-h-[34px] gap-2.5 px-2.5 py-2",
                isActive && "cc-nav-active text-white bg-white/[0.14] shadow-[inset_2px_0_0_0_hsl(var(--sidebar-primary))]",
                !collapsed && "animate-[cc-rise_400ms_cubic-bezier(.22,1,.36,1)_both]"
              )}
              style={!collapsed ? { animationDelay: `${0.02 + i * 0.015}s` } : undefined}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-[16px] w-[16px] shrink-0" strokeWidth={1.8} />
              {!collapsed && <span className="truncate text-[12px] font-medium leading-tight">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="relative z-[1] border-t border-white/10 pt-3 px-2 pb-2 shrink-0">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-1 pb-2.5">
            <div className="h-8 w-8 rounded-full bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <span className="text-[11px] font-bold text-white">
                {(user.full_name || user.email || '?')[0].toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] font-semibold text-white truncate">
                {user.full_name || user.email}
              </p>
              <p className="text-[9px] text-white/50 truncate mt-[3px]">
                {user.role === 'superadmin' ? 'Super Admin VERTEX365' : user.role === 'admin' ? 'Administrador' : 'Usuario'}
              </p>
            </div>
          </div>
        )}
        {collapsed && user && (
          <div className="flex justify-center pb-2">
            <div className="h-7 w-7 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
              <span className="text-[11px] font-bold text-white">
                {(user.full_name || user.email || '?')[0].toUpperCase()}
              </span>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-2.5 rounded-lg text-white/55 hover:text-white hover:bg-white/[0.10]",
            "transition-[background,color] duration-150 text-[11px] font-medium",
            collapsed ? "justify-center p-2" : "px-2.5 py-2"
          )}
          title={collapsed ? "Cerrar sesión" : undefined}
        >
          <LogOut className="h-[15px] w-[15px] shrink-0" strokeWidth={1.8} />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 text-white transform transition-transform duration-300 ease-in-out lg:hidden bg-sidebar",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-3 text-white/60 hover:text-white z-10">
          <X className="h-4 w-4" />
        </button>
        {navContent}
      </aside>

      <aside className={cn(
        "hidden lg:flex flex-col text-white transition-all duration-300 ease-in-out shrink-0 relative bg-sidebar border-r border-sidebar-border",
        collapsed ? "w-[64px]" : "w-[248px]"
      )}>
        {navContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[74px] h-6 w-6 rounded-full bg-card border border-border flex items-center justify-center shadow-md hover:bg-accent transition-colors z-10"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>
    </>
  );
}