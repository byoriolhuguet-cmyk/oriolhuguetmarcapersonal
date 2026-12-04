export const PROJECT_SEED = [
  { id: 'balor', _c: 2, name: 'Play Balor', emoji: '◆', status: 'Activo', category: 'Proyecto propio', template: 'Estándar', desc: '' },
  { id: 'recomed', _c: 1, name: 'Recomed', emoji: '◇', status: 'Activo', category: 'Trabajo', template: 'Con CRM de clubes', desc: 'Desarrollo de negocio y expansión: relación con clubes y clasificación de oportunidades.' },
];
export const APP_SEED = [
  ['Gmail', 'https://mail.google.com', 'mail.google.com'], ['Calendar', 'https://calendar.google.com', 'calendar.google.com'],
  ['Drive', 'https://drive.google.com', 'drive.google.com'], ['Notion', 'https://www.notion.so', 'notion.so'],
  ['WhatsApp', 'https://web.whatsapp.com', 'web.whatsapp.com'], ['Instagram', 'https://www.instagram.com', 'instagram.com'],
  ['LinkedIn', 'https://www.linkedin.com', 'linkedin.com'], ['Canva', 'https://www.canva.com', 'canva.com'],
  ['Vercel', 'https://vercel.com', 'vercel.com'], ['Claude', 'https://claude.ai', 'claude.ai'],
].map(([name, url, host], i) => ({ id: 'app' + i, _c: 100 - i, name, url, host }));
