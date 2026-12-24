// Secciones del panel: nombre, color, icono y grupo. Es la fuente única para la barra lateral,
// la barra inferior del móvil, las cabeceras de cada página y los accesos de Inicio.
export type Area = { id: string; label: string; short: string; desc: string; color: string; icon: string; group: string };

export const ICONS = {
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2',
  chat: 'M4 20l1.4-4.2A8 8 0 1 1 8.6 19z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  flame: 'M12 21c3.9 0 7-2.8 7-6.6 0-3-1.8-5.3-3.6-7.1-.4 1.6-1.3 2.8-2.6 3.3.2-3.3-1.3-6.1-4.1-7.6.2 2.7-1 4.6-2.5 6.2C4.8 10.7 5 12.6 5 14.4 5 18.2 8.1 21 12 21z',
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  vision: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.6a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2z',
  planning: 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 13h3M8 16.5h6',
  finance: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3.5M4 7.5V17a2.5 2.5 0 0 0 2.5 2.5H20V9H6.5A2.5 2.5 0 0 1 4 7.5zM16.5 14.3h.01',
  health: 'M20.4 8.8a4.8 4.8 0 0 0-8.4-3 4.8 4.8 0 0 0-8.4 3c0 5 8.4 10.7 8.4 10.7s8.4-5.7 8.4-10.7zM4.5 12.5h3.8l1.7-2.6 2.6 5 1.7-2.4h5.2',
  education: 'M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v4.8c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11M21.5 9v5.5',
  career: 'M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V8M3 13.5h18',
  projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  relationships: 'M9 11a3.8 3.8 0 1 0 0-7.6A3.8 3.8 0 0 0 9 11zM2.5 20.5v-.8a6.5 6.5 0 0 1 13 0v.8M16 3.7a3.8 3.8 0 0 1 0 7.2M18.5 13.6a6 6 0 0 1 3 5.4v1.5',
  experiences: 'M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  brain: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  resources: 'M3.5 4.5h17v4h-17zM5 8.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5M10 12.5h4',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5 10 17.5 19 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  note: 'M6 3.5h8.5L19 8v12a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20V4a.5.5 0 0 1 .5-.5zM14 3.5V8h5M9 12.5h6M9 16h4',
  euro: 'M17.5 6.5A7 7 0 1 0 17.5 17.5M4 10.5h9M4 13.5h9',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  more: 'M4 6h16M4 12h16M4 18h16',
  logout: 'M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3M10 16l-4-4 4-4M6 12h10',
  sparkle: 'M12 3.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
} as const;

export const AREAS: Area[] = [
  { id: 'home', label: 'Inicio', short: 'Inicio', desc: 'Tu día de un vistazo.', color: '#2a4fd6', icon: ICONS.home, group: 'Día a día' },
  { id: 'planning', label: 'Agenda', short: 'Agenda', desc: 'Calendario, planners, tareas, hábitos y rutinas.', color: '#2563eb', icon: ICONS.planning, group: 'Día a día' },
  { id: 'projects', label: 'Proyectos', short: 'Proyectos', desc: 'Cada proyecto con su calendario, tareas, finanzas y reuniones.', color: '#ea580c', icon: ICONS.projects, group: 'Día a día' },
  { id: 'vision', label: 'Visión y metas', short: 'Metas', desc: 'Hacia dónde vas y cómo lo mides.', color: '#d97706', icon: ICONS.vision, group: 'Crecer' },
  { id: 'career', label: 'Carrera', short: 'Carrera', desc: 'Experiencia, CV, habilidades, networking y plan.', color: '#0f766e', icon: ICONS.career, group: 'Crecer' },
  { id: 'education', label: 'Formación', short: 'Formación', desc: 'Universidad, cursos, lecturas e idiomas.', color: '#7c3aed', icon: ICONS.education, group: 'Crecer' },
  { id: 'health', label: 'Salud', short: 'Salud', desc: 'Entreno, cuerpo, nutrición y sueño.', color: '#e11d48', icon: ICONS.health, group: 'Vida' },
  { id: 'relationships', label: 'Relaciones', short: 'Personas', desc: 'Las personas importantes y cómo cuidarlas.', color: '#db2777', icon: ICONS.relationships, group: 'Vida' },
  { id: 'experiences', label: 'Experiencias', short: 'Viajes', desc: 'Mapa, bucket list, viajes y sitios favoritos.', color: '#0891b2', icon: ICONS.experiences, group: 'Vida' },
  { id: 'finance', label: 'Finanzas', short: 'Finanzas', desc: 'Ingresos, gastos, ahorro y patrimonio.', color: '#059669', icon: ICONS.finance, group: 'Orden' },
  { id: 'brain', label: 'Segundo cerebro', short: 'Ideas', desc: 'Notas, ideas, lecturas y todo lo que quieres recordar.', color: '#ca8a04', icon: ICONS.brain, group: 'Orden' },
  { id: 'resources', label: 'Papeles', short: 'Papeles', desc: 'Documentos, trámites, seguros y suscripciones.', color: '#64748b', icon: ICONS.resources, group: 'Orden' },
  { id: 'connections', label: 'Conexiones', short: 'Conexiones', desc: 'Google Calendar, WhatsApp y tu informe diario: que el panel se llene solo.', color: '#4f46e5', icon: ICONS.link, group: 'Orden' },
];
export const GROUPS = ['Día a día', 'Crecer', 'Vida', 'Orden'];
export const area = (id: string) => AREAS.find((a) => a.id === id);

/** Pestañas de cada sección, para el buscador (id = el que usa <Tabs>) */
export const SUBTABS: Record<string, [string, string][]> = {
  planning: [['cal', 'Calendario'], ['day', 'Diario'], ['week', 'Semanal'], ['month', 'Mensual'], ['habits', 'Hábitos'], ['todo', 'Tareas'], ['routines', 'Rutinas']],
  projects: [['act', 'Activos'], ['idea', 'Ideas pendientes'], ['done', 'Completados'], ['board', 'Gestionar'], ['tasks', 'Tareas por proyecto'], ['prog', 'Seguimiento']],
  vision: [['vision', 'Mi visión'], ['hor', '1 · 3 · 5 · 10 años'], ['ann', 'Objetivos anuales'], ['q', 'Objetivos trimestrales'], ['areas', 'Áreas de vida'], ['res', 'Seguimiento'], ['inc', 'Estructura de ingresos']],
  career: [['exp', 'Experiencia'], ['cv', 'CV y portfolio'], ['skills', 'Habilidades'], ['net', 'Networking'], ['opp', 'Oportunidades'], ['plan', 'Plan de carrera']],
  education: [['uni', 'Universidad'], ['courses', 'Cursos'], ['books', 'Libros'], ['lang', 'Idiomas'], ['extra', 'Formación complementaria'], ['notes', 'Apuntes'], ['res', 'Recursos']],
  health: [['ov', 'Resumen'], ['wk', 'Entrenamientos'], ['pr', 'Progreso físico'], ['nut', 'Nutrición'], ['me', 'Peso y medidas'], ['sl', 'Sueño'], ['hab', 'Hábitos saludables']],
  relationships: [['Familia', 'Familia'], ['Amigos', 'Amigos'], ['Pareja', 'Pareja'], ['dates', 'Fechas importantes'], ['keep', 'Mantener en contacto']],
  experiences: [['map', 'Mapa'], ['Bucket list', 'Bucket list'], ['Viaje', 'Viajes'], ['Restaurante', 'Restaurantes'], ['Lugar por conocer', 'Lugares por conocer'], ['all', 'Todo']],
  finance: [['ov', 'Resumen'], ['tx', 'Ingresos y gastos'], ['bud', 'Presupuesto'], ['sav', 'Ahorros'], ['inv', 'Inversiones'], ['nw', 'Patrimonio neto'], ['debt', 'Deudas'], ['goals', 'Objetivos financieros'], ['fi', 'Independencia financiera']],
  brain: [['lib', 'Biblioteca'], ['notes', 'Notas'], ['ideas', 'Ideas'], ['refl', 'Reflexiones'], ['art', 'Artículos'], ['res', 'Recursos']],
  resources: [['docs', 'Documentación'], ['tram', 'Trámites'], ['ins', 'Seguros'], ['subs', 'Suscripciones'], ['war', 'Garantías'], ['adm', 'Información administrativa']],
};
