import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { jsPDF } from 'npm:jspdf@4.0.0';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const STATUS_LABEL = {
  creada: 'Nueva',
  pendiente_presupuestos: 'Pend. de cotizaciones',
  en_evaluacion: 'En evaluación',
  en_votacion_comite: 'En revisión',
  aprobado_comite: 'Aprobada por comité',
  rechazado_comite: 'Rechazada',
  pendiente_aprobacion_admin: 'Pend. de aprobación',
  aprobado_final: 'Aprobada',
  rechazado_final: 'Rechazada',
  asignada: 'Asignada',
  en_ejecucion: 'En ejecución',
  finalizada: 'Cerrada',
  observada: 'Observada',
  cerrada_fin_año: 'Cerrada fin de año',
  sin_quorum: 'Sin quórum',
};

const TYPE_LABEL = { preventiva: 'Preventivo', reparacion: 'Correctivo', emergencia: 'Emergencia', administrativa: 'Administrativo' };

const ASSET_STATUS_LABEL = {
  operativo: 'Operativo',
  en_mantenimiento: 'En mantenimiento',
  fuera_de_servicio: 'Fuera de servicio',
  en_observacion: 'En observación',
  dado_de_baja: 'Dado de baja',
};

const CRIT_LABEL = { critica: 'Crítica', alta: 'Alta', media: 'Media', baja: 'Baja' };

const INSPECTION_TYPE_LABEL = {
  motores: 'Motores',
  bombas: 'Bombas',
  tableros_electricos: 'Tableros eléctricos',
  sistemas_hidraulicos: 'Sistemas hidráulicos',
  equipos_produccion: 'Equipos de producción',
  seguridad_operacional: 'Seguridad operacional',
  otro: 'Otra',
};

const FREQ_LABEL = {
  diaria: 'Diaria',
  semanal: 'Semanal',
  quincenal: 'Quincenal',
  mensual: 'Mensual',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
  por_horas: 'Por horas',
  por_ciclos: 'Por ciclos',
};

const pad = (n) => String(n).padStart(2, '0');

function fmtDate(value) {
  if (!value) return '—';
  const s = String(value);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(value);
  return isNaN(d.getTime()) ? '—' : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function pct(value) {
  return value === null || value === undefined ? 'Sin datos' : `${value.toFixed(1)}%`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!['admin', 'superadmin'].includes(user.role)) {
      return Response.json({ error: 'Solo administradores pueden generar reportes de planta.' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const plantId = String(body.plant_id || '').trim();
    const month = Number(body.month);
    const year = Number(body.year);

    if (!plantId) return Response.json({ error: 'plant_id is required' }, { status: 400 });
    if (!Number.isInteger(month) || month < 1 || month > 12) return Response.json({ error: 'month must be 1-12' }, { status: 400 });
    if (!Number.isInteger(year) || year < 2000 || year > 2100) return Response.json({ error: 'year out of range' }, { status: 400 });

    const plant = await base44.entities.Plant.get(plantId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!plant) return Response.json({ error: 'Planta no encontrada' }, { status: 404 });

    const db = base44.asServiceRole.entities;

    const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 1, 0, 0, 0, 0);
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const startStr = `${year}-${pad(month)}-01`;
    const endStr = `${nextYear}-${pad(nextMonth)}-01`;
    const periodLabel = `${MONTHS[month - 1]} ${year}`;
    const now = new Date();

    const [assets, inspections, parts, communities] = await Promise.all([
      db.Asset.filter({ plant_id: plantId }),
      db.Inspection.filter({ plant_id: plantId, inspection_date: { $gte: startStr, $lt: endStr } }),
      db.SparePart.filter({ plant_id: plantId }),
      db.Community.list(),
    ]);

    const norm = (v) => String(v || '').trim().toLowerCase();
    const communityIds = communities.filter((c) => norm(c.name) === norm(plant.name)).map((c) => c.id);

    const fetchAll = async (entity, query) => {
      let all = [];
      let cursor = null;
      for (let i = 0; i < 6; i += 1) {
        const page = await entity.filter(query, cursor ? { limit: 500, cursor } : { limit: 500 });
        const items = Array.isArray(page) ? page : page.items || [];
        all = all.concat(items);
        if (Array.isArray(page) || !page.has_more || !page.next_cursor) break;
        cursor = page.next_cursor;
      }
      return all;
    };

    const tasks = communityIds.length ? await fetchAll(db.Task, { community_id: { $in: communityIds } }) : [];
    const maintenances = communityIds.length ? await fetchAll(db.Maintenance, { community_id: { $in: communityIds } }) : [];

    const inRange = (value) => {
      if (!value) return false;
      const t = new Date(value).getTime();
      return Number.isFinite(t) && t >= start.getTime() && t < end.getTime();
    };

    const closedStatuses = ['finalizada', 'cerrada_fin_año', 'observada', 'rechazado_final', 'rechazado_comite'];
    const isOpen = (t) => !closedStatuses.includes(t.status);

    // ── Activos ───────────────────────────────────────────────
    const totalAssets = assets.length;
    const operativos = assets.filter((a) => a.status === 'operativo').length;
    const disponibilidad = totalAssets ? (operativos / totalAssets) * 100 : null;
    const assetsByStatus = Object.keys(ASSET_STATUS_LABEL)
      .map((key) => ({ key, label: ASSET_STATUS_LABEL[key], count: assets.filter((a) => a.status === key).length }))
      .filter((r) => r.count > 0);
    const statusSeverity = { fuera_de_servicio: 0, en_mantenimiento: 1, en_observacion: 2, operativo: 3, dado_de_baja: 4 };
    const attentionAssets = assets
      .filter((a) => a.status !== 'operativo' || ['critica', 'alta'].includes(a.criticality))
      .sort((a, b) => (statusSeverity[a.status] ?? 5) - (statusSeverity[b.status] ?? 5) || (a.criticality === 'critica' ? -1 : 1))
      .slice(0, 12);

    // ── Órdenes de trabajo ────────────────────────────────────
    const createdIn = tasks.filter((t) => inRange(t.created_date));
    const finishedIn = tasks.filter((t) => inRange(t.finished_at));
    const openNow = tasks.filter(isOpen);
    const overdue = openNow.filter((t) => t.due_date && new Date(t.due_date) < now);
    const preventiveCreated = createdIn.filter((t) => t.task_type === 'preventiva').length;
    const correctiveCreated = createdIn.filter((t) => ['reparacion', 'emergencia'].includes(t.task_type)).length;
    const mttrSamples = finishedIn
      .filter((t) => t.started_at && t.finished_at)
      .map((t) => (new Date(t.finished_at).getTime() - new Date(t.started_at).getTime()) / 3600000)
      .filter((h) => Number.isFinite(h) && h >= 0);
    const mttr = mttrSamples.length ? mttrSamples.reduce((a, b) => a + b, 0) / mttrSamples.length : null;
    const statusCounts = Object.keys(STATUS_LABEL)
      .map((key) => ({ key, label: STATUS_LABEL[key], count: tasks.filter((t) => t.status === key).length }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
    const periodTasks = tasks
      .filter((t) => inRange(t.created_date) || inRange(t.finished_at))
      .sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime())
      .slice(0, 18);

    // ── Mantenimiento preventivo ──────────────────────────────
    const activePlans = maintenances.filter((m) => m.active && m.status !== 'cerrada_fin_año');
    const plansWithDate = activePlans.filter((m) => m.next_execution);
    const plansOnTime = plansWithDate.filter((m) => new Date(m.next_execution) >= now);
    const cumplimiento = plansWithDate.length ? (plansOnTime.length / plansWithDate.length) * 100 : null;
    const dueInMonth = activePlans.filter((m) => String(m.next_execution || '').slice(0, 7) === `${year}-${pad(month)}`);
    const overduePlans = activePlans.filter((m) => m.next_execution && new Date(m.next_execution) < start);

    // ── Inspecciones ──────────────────────────────────────────
    const confInsp = inspections.filter((i) => i.result === 'conforme');
    const obsInsp = inspections.filter((i) => i.result === 'con_observaciones');
    const noConfInsp = inspections.filter((i) => i.result === 'no_conforme');

    // ── Repuestos ─────────────────────────────────────────────
    const lowStock = parts.filter((p) => p.status !== 'inactive' && Number(p.stock || 0) <= Number(p.min_stock || 0));

    // ── PDF ───────────────────────────────────────────────────
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210;
    const margin = 16;
    const contentW = W - margin * 2;
    const NAVY = [20, 58, 102];
    const BLUE = [36, 104, 168];
    const DARK = [15, 23, 42];
    const MUTED = [100, 116, 139];
    const LIGHT = [240, 244, 255];
    const BORDER = [226, 232, 240];
    const GREEN = [5, 150, 105];
    const RED = [220, 38, 38];
    const AMBER = [180, 83, 9];
    let y = 0;

    const checkPage = (needed = 12) => {
      if (y + needed > 278) {
        doc.addPage();
        y = 20;
      }
    };

    const sectionTitle = (text) => {
      checkPage(18);
      doc.setFillColor(...LIGHT);
      doc.roundedRect(margin, y, contentW, 8, 1.5, 1.5, 'F');
      doc.setFillColor(...BLUE);
      doc.rect(margin, y, 1.6, 8, 'F');
      doc.setTextColor(...NAVY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(text.toUpperCase(), margin + 5, y + 5.4);
      y += 12;
    };

    const kv = (label, value) => {
      checkPage(8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(label, margin, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...DARK);
      const lines = doc.splitTextToSize(String(value || '—'), contentW - 46);
      doc.text(lines, margin + 42, y);
      y += 4.6 * lines.length + 1.4;
    };

    const statRow = (label, value, color = DARK) => {
      checkPage(7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(label, margin + 2, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...color);
      doc.text(String(value), W - margin - 2, y, { align: 'right' });
      y += 5.4;
    };

    const itemRow = (title, meta, right) => {
      const titleLines = doc.splitTextToSize(String(title), contentW - 62);
      const h = Math.max(10.5, 4.2 * titleLines.length + 5.4);
      checkPage(h + 2);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, contentW, h, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...DARK);
      doc.text(titleLines, margin + 3, y + 4.8);
      if (meta) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(...MUTED);
        doc.text(doc.splitTextToSize(String(meta), contentW - 62)[0], margin + 3, y + h - 2.6);
      }
      if (right) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(...(right.color || NAVY));
        doc.text(String(right.text), W - margin - 3, y + 5, { align: 'right' });
      }
      y += h + 2;
    };

    const emptyNote = (text) => {
      checkPage(10);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(text, margin, y);
      y += 8;
    };

    const kpiGrid = (items) => {
      const cols = 4;
      const gap = 4;
      const cardW = (contentW - gap * (cols - 1)) / cols;
      const cardH = 19;
      for (let i = 0; i < items.length; i += cols) {
        checkPage(cardH + 6);
        items.slice(i, i + cols).forEach((it, j) => {
          const x = margin + j * (cardW + gap);
          doc.setFillColor(248, 250, 252);
          doc.roundedRect(x, y, cardW, cardH, 1.5, 1.5, 'F');
          doc.setDrawColor(...BORDER);
          doc.roundedRect(x, y, cardW, cardH, 1.5, 1.5, 'S');
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.4);
          doc.setTextColor(...MUTED);
          doc.text(it.label, x + 3, y + 5);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(12.5);
          doc.setTextColor(...(it.color || NAVY));
          doc.text(String(it.value), x + 3, y + 12.6);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.2);
          doc.setTextColor(...MUTED);
          doc.text(doc.splitTextToSize(String(it.hint || ''), cardW - 6)[0] || '', x + 3, y + 16.8);
        });
        y += cardH + 4;
      }
    };

    // Encabezado
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, W, 36, 'F');
    doc.setFillColor(...BLUE);
    doc.rect(0, 36, W, 1.6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('VERTEX MAINTENANCE', margin, 11);
    doc.setFontSize(15);
    doc.text('REPORTE MENSUAL DE MANTENIMIENTO', margin, 20.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(`${plant.name}${plant.code ? ` · ${plant.code}` : ''}`, margin, 28);
    doc.setFontSize(8);
    doc.text(periodLabel, W - margin, 20.5, { align: 'right' });
    doc.text(`Emitido el ${fmtDate(now.toISOString())}`, W - margin, 26.5, { align: 'right' });
    doc.text(`Por ${user.full_name || user.email}`, W - margin, 32, { align: 'right' });
    y = 46;

    // 1. Resumen
    sectionTitle('1. Resumen de la planta');
    kv('Empresa', plant.company_name || '—');
    kv('Código de planta', plant.code || '—');
    kv('Ubicación', [plant.comuna, plant.region, plant.address].filter(Boolean).join(' · ') || '—');
    kv('Jefe de planta', plant.manager_name ? `${plant.manager_name}${plant.manager_email ? ` (${plant.manager_email})` : ''}` : '—');
    kv('Áreas', Array.isArray(plant.areas) && plant.areas.length ? plant.areas.join(', ') : '—');
    kv('Líneas productivas', Array.isArray(plant.production_lines) && plant.production_lines.length ? plant.production_lines.join(', ') : '—');
    kv('Período del reporte', periodLabel);
    kv('Activos registrados', String(totalAssets));
    y += 2;

    // 2. Indicadores
    sectionTitle('2. Indicadores del mes');
    kpiGrid([
      { label: 'Disponibilidad', value: pct(disponibilidad), hint: 'Activos operativos', color: disponibilidad !== null && disponibilidad >= 90 ? GREEN : AMBER },
      { label: 'Cumplimiento preventivo', value: pct(cumplimiento), hint: 'Planes al día', color: cumplimiento !== null && cumplimiento >= 85 ? GREEN : AMBER },
      { label: 'OT finalizadas', value: finishedIn.length, hint: 'Cerradas en el período' },
      { label: 'OT abiertas', value: openNow.length, hint: 'Estado actual' },
      { label: 'OT vencidas', value: overdue.length, hint: 'Fecha comprometida pasada', color: overdue.length ? RED : GREEN },
      { label: 'MTTR', value: mttr === null ? 'Sin datos' : `${mttr.toFixed(1)} h`, hint: 'Tiempo medio de reparación' },
      { label: 'Inspecciones no conformes', value: noConfInsp.length, hint: `De ${inspections.length} en el mes`, color: noConfInsp.length ? RED : GREEN },
      { label: 'Repuestos bajo mínimo', value: lowStock.length, hint: 'Requieren reposición', color: lowStock.length ? AMBER : GREEN },
    ]);

    // 3. Activos
    sectionTitle('3. Estado de activos');
    if (totalAssets === 0) {
      emptyNote('Sin activos registrados para esta planta.');
    } else {
      assetsByStatus.forEach((r) => statRow(r.label, r.count, r.key === 'fuera_de_servicio' ? RED : r.key === 'en_mantenimiento' ? AMBER : DARK));
      statRow('Total de activos', totalAssets);
      statRow('Disponibilidad operacional', pct(disponibilidad), disponibilidad !== null && disponibilidad >= 90 ? GREEN : AMBER);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      checkPage(10);
      doc.text('Activos que requieren atención', margin, y);
      y += 5;
      if (attentionAssets.length === 0) {
        emptyNote('Todos los activos se encuentran operativos y sin criticidad relevante.');
      } else {
        attentionAssets.forEach((a) => {
          itemRow(
            `${a.code ? `${a.code} · ` : ''}${a.name}`,
            `${ASSET_STATUS_LABEL[a.status] || a.status || '—'} · Criticidad ${CRIT_LABEL[a.criticality] || a.criticality || '—'} · Próx. mantención ${fmtDate(a.next_maintenance_date)}`,
            { text: a.area || a.location || '', color: MUTED },
          );
        });
      }
    }
    y += 2;

    // 4. Órdenes de trabajo
    sectionTitle('4. Órdenes de trabajo del período');
    if (tasks.length === 0) {
      emptyNote('Sin órdenes de trabajo asociadas a esta planta.');
    } else {
      statRow('OT creadas en el período', createdIn.length);
      statRow('OT finalizadas en el período', finishedIn.length);
      statRow('Preventivas creadas', preventiveCreated, GREEN);
      statRow('Correctivas y emergencias creadas', correctiveCreated, correctiveCreated > 0 ? AMBER : DARK);
      statRow('OT abiertas al cierre del reporte', openNow.length);
      statRow('OT vencidas', overdue.length, overdue.length ? RED : DARK);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      checkPage(10);
      doc.text('Detalle de órdenes del período', margin, y);
      y += 5;
      if (periodTasks.length === 0) {
        emptyNote('No hubo órdenes creadas ni finalizadas en el período.');
      } else {
        periodTasks.forEach((t) => {
          itemRow(
            t.title,
            `${TYPE_LABEL[t.task_type] || t.task_type || '—'} · ${STATUS_LABEL[t.status] || t.status} · ${t.assigned_to_name || t.supplier_name || t.assigned_to || 'Sin responsable'}`,
            { text: fmtDate(t.finished_at || t.due_date || t.created_date), color: MUTED },
          );
        });
      }
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      checkPage(10);
      doc.text('Distribución por estado', margin, y);
      y += 5;
      statusCounts.forEach((r) => statRow(r.label, r.count));
    }
    y += 2;

    // 5. Preventivo
    sectionTitle('5. Mantenimiento preventivo programado');
    if (activePlans.length === 0) {
      emptyNote('Sin planes de mantenimiento activos para esta planta.');
    } else {
      statRow('Planes activos', activePlans.length);
      statRow('Programados en el mes', dueInMonth.length, BLUE);
      statRow('Vencidos', overduePlans.length, overduePlans.length ? RED : DARK);
      statRow('Cumplimiento de planes con fecha', pct(cumplimiento), cumplimiento !== null && cumplimiento >= 85 ? GREEN : AMBER);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      checkPage(10);
      doc.text('Programados durante el período', margin, y);
      y += 5;
      if (dueInMonth.length === 0) {
        emptyNote('No hay mantenciones programadas para este mes.');
      } else {
        dueInMonth.slice(0, 12).forEach((m) => {
          itemRow(
            m.name,
            `${FREQ_LABEL[m.frequency] || m.frequency || '—'} · ${m.assigned_to_name || m.provider_name || 'Sin responsable'}`,
            { text: fmtDate(m.next_execution), color: BLUE },
          );
        });
      }
      if (overduePlans.length > 0) {
        y += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(...RED);
        checkPage(10);
        doc.text('Planes vencidos', margin, y);
        y += 5;
        overduePlans.slice(0, 10).forEach((m) => {
          itemRow(m.name, `${FREQ_LABEL[m.frequency] || m.frequency || '—'} · Última ejecución ${fmtDate(m.last_execution)}`, { text: fmtDate(m.next_execution), color: RED });
        });
      }
    }
    y += 2;

    // 6. Inspecciones
    sectionTitle('6. Inspecciones del mes');
    if (inspections.length === 0) {
      emptyNote('Sin inspecciones registradas en el período.');
    } else {
      statRow('Total de inspecciones', inspections.length);
      statRow('Conformes', confInsp.length, GREEN);
      statRow('Con observaciones', obsInsp.length, AMBER);
      statRow('No conformes', noConfInsp.length, noConfInsp.length ? RED : DARK);
      if (noConfInsp.length > 0) {
        y += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(...RED);
        checkPage(10);
        doc.text('Hallazgos no conformes', margin, y);
        y += 5;
        noConfInsp.slice(0, 10).forEach((i) => {
          itemRow(
            `${i.asset_name || i.asset_code || 'Activo'} · ${INSPECTION_TYPE_LABEL[i.inspection_type] || i.inspection_type || '—'}`,
            (i.findings || i.observations || 'Sin detalle registrado').substring(0, 150),
            { text: fmtDate(i.inspection_date), color: RED },
          );
        });
      }
    }
    y += 2;

    // 7. Repuestos
    sectionTitle('7. Repuestos bajo stock mínimo');
    if (lowStock.length === 0) {
      emptyNote('Sin repuestos bajo el stock mínimo.');
    } else {
      lowStock.slice(0, 14).forEach((p) => {
        itemRow(
          `${p.code ? `${p.code} · ` : ''}${p.name}`,
          `Stock ${Number(p.stock || 0)} ${p.unit || 'unidad'} · Mínimo ${Number(p.min_stock || 0)} · ${p.supplier_name || 'Sin proveedor'}`,
          { text: p.location || 'Reponer', color: AMBER },
        );
      });
    }

    // Pie de página
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i += 1) {
      doc.setPage(i);
      doc.setDrawColor(...BORDER);
      doc.line(margin, 282, W - margin, 282);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(...MUTED);
      doc.text(`VERTEX MAINTENANCE · Reporte mensual ${periodLabel} · ${plant.name}`, margin, 287);
      doc.text(`Página ${i} de ${pageCount}`, W - margin, 287, { align: 'right' });
    }

    const slug = String(plant.code || plant.name)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const filename = `reporte-mensual-${slug}-${year}-${pad(month)}.pdf`;

    const bytes = new Uint8Array(doc.output('arraybuffer'));
    const file = new File([bytes], filename, { type: 'application/pdf' });
    const upload = await base44.asServiceRole.integrations.Core.UploadPrivateFile({ file });

    return Response.json({
      file_uri: upload.file_uri,
      filename,
      summary: {
        plant: plant.name,
        period: periodLabel,
        ordenes_finalizadas: finishedIn.length,
        ordenes_abiertas: openNow.length,
        inspecciones_no_conformes: noConfInsp.length,
        activos: totalAssets,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}