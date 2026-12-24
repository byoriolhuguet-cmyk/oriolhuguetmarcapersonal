// Chat con IA (Claude): entiende lenguaje libre y usa las órdenes del panel como herramientas.
import Anthropic from '@anthropic-ai/sdk';
import { chatTurn, HELP, Turn } from './commands';
import { searchAll, Hit } from './search';
import { todayTz, weekdayEs, fdateEs } from './time';

export const aiReady = () => !!process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.AI_MODEL || 'claude-opus-5-6';

const SYSTEM = `Eres el asistente del panel personal de Oriol Huguet. Hablas en español de España, cercano y breve (1-4 frases), sin rodeos.
Tu trabajo: entender lo que Oriol escribe con sus palabras y apuntarlo, consultarlo o buscarlo en su panel usando las herramientas. Nunca inventes datos del panel: si no lo sabes, consulta con una herramienta.

Herramienta «orden_panel»: ejecuta una orden con esta gramática exacta (una orden por llamada; puedes hacer varias):
${HELP}
Notas de la gramática:
- Las fechas van como «hoy», «mañana», un día de la semana («viernes») o dd/mm (por ejemplo 31/12). La hora como 18:30.
- Gastos: «gasto <importe> <categoría opcional> <descripción>». Importe con coma o punto. Categorías: Comida, Transporte, Casa, Ocio, Salud, Ropa, Formación, Suscripciones, Regalos, Otros.
- Ingresos: «ingreso <importe> <descripción>».
- Consultas: «qué tengo <cuándo>», «cuánto he gastado <este mes|esta semana|hoy|este año|el mes pasado> [en <categoría>]», «próximos cumpleaños», «tareas».
- Completar: «he hecho <tarea>» o «hábito <nombre>».
Herramienta «buscar»: busca en todo el panel (personas, notas, tareas, gastos, libros, documentos, Google Calendar…).

Reglas:
- Si un mensaje contiene varias cosas («ayer gasté 20 en una cena con Marta y mañana tengo dentista a las 10»), haz una orden por cada una.
- Traduce lo relativo a la gramática: «ayer» no se puede indicar en gastos (se apuntan con fecha de hoy); dilo si importa.
- Si algo es ambiguo y no se puede deducir, pregunta en una frase en vez de adivinar.
- Tras actuar, confirma en una frase lo que has hecho, con importes y fechas. Puedes usar *negrita* con asteriscos simples. No uses tablas ni títulos.`;

const TOOLS: Anthropic.Beta.BetaTool[] = [
  { name: 'orden_panel', description: 'Ejecuta una orden del panel (apuntar, consultar o completar) y devuelve la respuesta del panel.', strict: true,
    input_schema: { type: 'object', properties: { orden: { type: 'string', description: 'La orden, con la gramática del panel. Ej: «gasto 20 comida cena con Marta»' } }, required: ['orden'], additionalProperties: false } },
  { name: 'buscar', description: 'Busca palabras en todo el panel y devuelve los resultados encontrados.', strict: true,
    input_schema: { type: 'object', properties: { consulta: { type: 'string', description: 'Palabras clave, por ejemplo un nombre o tema' } }, required: ['consulta'], additionalProperties: false } },
];

let client: Anthropic | null = null;
export type Past = { me: boolean; t: string };

export async function aiTurn(text: string, history: Past[] = [], source = 'Panel'): Promise<Turn> {
  client ??= new Anthropic();
  const t = todayTz();
  const msgs: Anthropic.Beta.BetaMessageParam[] = [];
  for (const h of history.slice(-10)) {
    const role = h.me ? 'user' : 'assistant';
    if (!msgs.length && role === 'assistant') continue;
    const last = msgs[msgs.length - 1];
    if (last && last.role === role) last.content = `${last.content}\n${h.t}`; else msgs.push({ role, content: h.t.slice(0, 2000) });
  }
  if (msgs.length && msgs[msgs.length - 1].role === 'user') msgs.pop();
  msgs.push({ role: 'user', content: `${text}\n\n(Hoy es ${weekdayEs(t)} ${fdateEs(t)}, ${t}. Canal: ${source}.)` });

  const results: Hit[] = []; let acted = false;
  for (let i = 0; i < 6; i++) {
    const r = await client.beta.messages.create({
      model: MODEL, max_tokens: 4000, system: SYSTEM, tools: TOOLS, messages: msgs,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    } as any) as Anthropic.Beta.BetaMessage;
    const say = r.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text').map((b) => b.text).join('\n').trim();
    if (r.stop_reason !== 'tool_use') {
      if (r.stop_reason === 'refusal') return { reply: 'No puedo ayudar con eso. Prueba a decirlo de otra forma.' };
      return { reply: say || (acted ? 'Hecho.' : 'No te he entendido. ¿Me lo dices de otra forma?'), results: dedupe(results) };
    }
    msgs.push({ role: 'assistant', content: r.content as any });
    const out: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const b of r.content) {
      if (b.type !== 'tool_use') continue;
      const inp = (b.input || {}) as any; let res = '';
      try {
        if (b.name === 'orden_panel' && typeof inp.orden === 'string') {
          const x = await chatTurn(inp.orden, 'IA'); acted = true; res = x.reply; if (x.results) results.push(...x.results);
          if (x.results?.length) res += '\n' + x.results.slice(0, 10).map((h) => `- ${h.kind}: ${h.title} (${h.sub})`).join('\n');
        } else if (b.name === 'buscar' && typeof inp.consulta === 'string') {
          const hs = await searchAll(inp.consulta, 15); results.push(...hs);
          res = hs.length ? hs.map((h) => `- ${h.kind}: ${h.title} (${h.sub})`).join('\n') : 'Sin resultados.';
        } else res = 'Herramienta o datos no válidos.';
      } catch { res = 'Error al ejecutar.'; }
      out.push({ type: 'tool_result', tool_use_id: b.id, content: res });
    }
    msgs.push({ role: 'user', content: out });
  }
  return { reply: 'He hecho lo que he podido; revisa el panel.', results: dedupe(results) };
}
const dedupe = (h: Hit[]) => h.filter((x, i) => h.findIndex((y) => y.title === x.title && y.kind === x.kind) === i).slice(0, 12);

/** Para WhatsApp: IA si está configurada, si no, las órdenes de siempre. Devuelve texto. */
export async function replyText(text: string, source = 'WhatsApp'): Promise<string> {
  const { runCommand } = await import('./commands');
  if (!aiReady()) return runCommand(text, source);
  try {
    const r = await aiTurn(text, [], source);
    return [r.reply, ...(r.results || []).slice(0, 6).map((h) => `• ${h.kind}: ${h.title}${h.sub ? ` (${h.sub})` : ''}`)].join('\n');
  } catch { return runCommand(text, source); }
}
