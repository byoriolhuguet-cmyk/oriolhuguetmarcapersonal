export const STATUSES = ['Activo', 'Idea', 'Pausado', 'Completado'];
export const PFIELDS = [
  { key: 'name', label: 'Nombre' }, { key: 'emoji', label: 'Icono (emoji)', def: '◆' },
  { key: 'status', label: 'Estado', type: 'select' as const, options: STATUSES, def: 'Activo' },
  { key: 'category', label: 'Categoría', type: 'select' as const, options: ['Proyecto propio', 'Trabajo', 'Universidad', 'Personal', 'Otro'] },
  { key: 'template', label: 'Plantilla', type: 'select' as const, options: ['Estándar', 'Con CRM de clubes'], def: 'Estándar' },
  { key: 'desc', label: 'Descripción', type: 'long' as const },
];
export const TIERS = ['A · Prioritario', 'B · Medio', 'C · Largo plazo'];
export const PIPE = ['Por investigar', 'Contactado', 'Reunión agendada', 'Reunión hecha', 'Propuesta enviada', 'Negociación', 'Cliente', 'En pausa', 'Descartado'];
