// Catálogos y etiquetas del dominio de mantenimiento industrial — VERTEX MAINTENANCE

export const ASSET_CATEGORIES = {
  motores: 'Motores',
  bombas: 'Bombas',
  compresores: 'Compresores',
  tableros_electricos: 'Tableros eléctricos',
  sistemas_hidraulicos: 'Sistemas hidráulicos',
  equipos_produccion: 'Equipos de producción',
  calderas: 'Calderas',
  transportadores: 'Transportadores',
  hvac: 'Climatización / HVAC',
  instrumentacion: 'Instrumentación',
  otro: 'Otro',
};

export const ASSET_STATUS = {
  operativo: { label: 'Operativo', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  en_mantenimiento: { label: 'En mantenimiento', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  fuera_de_servicio: { label: 'Fuera de servicio', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  en_observacion: { label: 'En observación', badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  dado_de_baja: { label: 'Dado de baja', badge: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' },
};

export const CRITICALITY = {
  critica: { label: 'Crítica', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  alta: { label: 'Alta', badge: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
  media: { label: 'Media', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' },
  baja: { label: 'Baja', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
};

export const MAINTENANCE_FREQUENCY = {
  diaria: 'Diaria',
  semanal: 'Semanal',
  quincenal: 'Quincenal',
  mensual: 'Mensual',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
  por_horas: 'Por horas de operación',
  por_ciclos: 'Por ciclos de producción',
};

export const INSPECTION_TYPES = {
  motores: 'Inspección de motores',
  bombas: 'Inspección de bombas',
  tableros_electricos: 'Inspección de tableros eléctricos',
  sistemas_hidraulicos: 'Inspección de sistemas hidráulicos',
  equipos_produccion: 'Inspección de equipos de producción',
  seguridad_operacional: 'Inspección de seguridad operacional',
  otro: 'Otra inspección',
};

export const INSPECTION_RESULTS = {
  conforme: { label: 'Conforme', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  con_observaciones: { label: 'Con observaciones', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  no_conforme: { label: 'No conforme', badge: 'bg-red-50 text-red-700 border-red-200' },
};

export const SPARE_UNITS = {
  unidad: 'Unidad',
  litro: 'Litro',
  kilogramo: 'Kilogramo',
  metro: 'Metro',
  caja: 'Caja',
  juego: 'Juego',
};

export const SPARE_CATEGORIES = {
  mecanico: 'Mecánico',
  electrico: 'Eléctrico',
  hidraulico: 'Hidráulico',
  neumatico: 'Neumático',
  lubricante: 'Lubricante',
  consumible: 'Consumible',
  epp: 'EPP / Seguridad',
  otro: 'Otro',
};

// Etiquetas industriales para los estados del motor de tareas existente.
// No se altera la máquina de estados: solo su presentación.
export const WORK_ORDER_STATUS = {
  creada: { label: 'Nueva', badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
  pendiente_presupuestos: { label: 'Pend. de cotizaciones', badge: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-500' },
  en_evaluacion: { label: 'En evaluación', badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  en_votacion_comite: { label: 'En revisión', badge: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-500' },
  aprobado_comite: { label: 'Aprobada por comité', badge: 'bg-emerald-50 text-emerald-600 border-emerald-200', dot: 'bg-emerald-400' },
  rechazado_comite: { label: 'Rechazada', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  pendiente_aprobacion_admin: { label: 'Pend. de aprobación', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  aprobado_final: { label: 'Aprobada', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  rechazado_final: { label: 'Rechazada', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  asignada: { label: 'Asignada', badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  en_ejecucion: { label: 'En ejecución', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  finalizada: { label: 'Cerrada', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  observada: { label: 'Observada', badge: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
  cerrada_fin_año: { label: 'Cerrada fin de año', badge: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' },
  sin_quorum: { label: 'Sin quórum', badge: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
};

export const WORK_ORDER_TYPE = {
  preventiva: 'Preventivo',
  reparacion: 'Correctivo',
  emergencia: 'Emergencia',
  administrativa: 'Administrativo',
};

export const isWorkOrderOpen = (t) => !['finalizada', 'observada', 'rechazado_final', 'rechazado_comite'].includes(t.status);

export const formatCLP = (value) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value || 0);

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';