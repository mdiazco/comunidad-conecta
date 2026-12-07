// Roles de acceso a la plataforma VERTEX MAINTENANCE

// Mapeo entre rol del miembro y nombre del rol RBAC (permisos por módulo)
export const COMMUNITY_ROLE_TO_RBAC = {
  administrador: 'Administrador de planta',
  equipo: 'Planificador de mantenimiento',
  comite: 'Comité de mantenimiento',
  operativo: 'Técnico de mantenimiento',
};

export const ROLE_META = {
  administrador: {
    label: 'Administrador de planta',
    description: 'Acceso total a la instalación: equipos, planes, órdenes, repuestos, usuarios y configuración.',
    color: 'bg-primary/10 text-primary border-primary/20',
    access: ['Dashboard', 'Plantas', 'Activos', 'Órdenes de trabajo', 'Preventivo', 'Inspecciones', 'Procedimientos', 'Repuestos', 'Contratistas', 'Reportes', 'Documentación', 'Usuarios'],
  },
  equipo: {
    label: 'Planificador de mantenimiento',
    description: 'Programa y asigna órdenes de trabajo, planes preventivos, inspecciones y repuestos.',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    access: ['Dashboard', 'Activos', 'Órdenes de trabajo', 'Preventivo', 'Inspecciones', 'Procedimientos', 'Repuestos', 'Reportes', 'Documentación'],
  },
  comite: {
    label: 'Comité de mantenimiento',
    description: 'Revisa y aprueba presupuestos, vota órdenes de trabajo y registra observaciones.',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    access: ['Dashboard', 'Activos', 'Órdenes de trabajo', 'Preventivo', 'Inspecciones', 'Repuestos', 'Reportes', 'Documentación'],
  },
  operativo: {
    label: 'Técnico de mantenimiento',
    description: 'Ejecuta las órdenes asignadas y registra avances, evidencias e inspecciones en terreno.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    access: ['Dashboard', 'Activos', 'Órdenes de trabajo', 'Preventivo', 'Inspecciones', 'Procedimientos', 'Repuestos', 'Documentación'],
  },
};

export const ROLE_OPTIONS = Object.keys(ROLE_META);

export const roleLabel = (key) => ROLE_META[key]?.label || COMMUNITY_ROLE_TO_RBAC[key] || key;