#!/usr/bin/env python3
"""Genera las páginas principales con el diseño nuevo (css/site.css + js/site.js).

Páginas: / · /sobre-mi/ · /charlas/ · /servicios/ · /contacto/ y la cabecera de llms.txt.
Orden de build: build_site.py → build_blog.py → build_newsletter.py → build_reservar.py
"""
from gtm import GTM_HEAD
import html
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.oriolhuguet.com"
EMAIL = "byoriolhuguet@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/oriol-huguet-digital-transformation-ai-sports/"
INSTAGRAM = "https://www.instagram.com/byoriolhuguet/"
PROMISE = "IA aplicada al deporte para que clubes y marcas capten, vendan y operen mejor con equipos pequeños"
WA_URL = "https://wa.me/34611416474?text=" + "Hola%20Oriol%2C%20he%20visto%20tu%20web%20y%20me%20gustar%C3%ADa%20hablar%20contigo"
WA_SVG = ('<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.5A12.5 12.5 0 0 0 5.2 22.3L3.6 28.4l6.3-1.6A12.5 12.5 0 1 0 16 3.5z" '
          'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.9 9.6c.4-.4 1-.4 1.3.1l1.4 2c.3.4.2.9-.1 '
          '1.2l-.8.8c.6 1.4 1.8 2.6 3.2 3.2l.8-.8c.3-.3.8-.4 1.2-.1l2 1.4c.5.3.5.9.1 1.3l-1 1c-.8.8-2 1-3 .5-2.6-1.2-4.7-3.3-5.9-5.9-.5-1-.3-2.2.5-3z" '
          'fill="currentColor"/></svg>')
WA = f'<a class="o-wa" href="{WA_URL}" target="_blank" rel="noopener" aria-label="Escríbeme por WhatsApp">{WA_SVG}</a>'
CTA_TALK = "/charlas/#reserva"
CTA_CLUB = "/contacto/?tipo=club"
OG = f"{SITE}/assets/img/og-oriol-huguet-2.jpg"
ARROW = '<span class="o-arrow" aria-hidden="true">↗</span>'
MENU = [("/charlas/", "Charlas"), ("/servicios/", "Servicios"), ("/sobre-mi/", "Sobre mí"), ("/blog/", "Blog"), ("/contacto/", "Contacto")]
CV_PDF = "/cv/oriol-huguet-cv.pdf"
DL_SVG = '<svg class="o-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9m0 0-4-4m4 4 4-4M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

# Logotipos: nombre -> (ruta, ancho, alto). Sin logo -> monograma con las iniciales.
L = "/assets/img/logos/"
ORGS = {
    "Play Balor": (L + "play-balor.webp", 200, 200), "Recomed": (L + "recomed.webp", 379, 160),
    "CE Laietà": (L + "ce-laieta.webp", 386, 200), "Jabac i Terrassa": (L + "jabac.webp", 200, 200),
    "Founderz": (L + "founderz.webp", 643, 120), "Spread It": (L + "spreadit.webp", 183, 200),
    "AR Stars Academy": (L + "ar-stars-academy.webp", 199, 200), "Cobaltax": (L + "cobaltax.webp", 443, 200),
    "Terrassa FC": (L + "terrassa-fc.webp", 174, 200), "Lleida Esportiu": (L + "lleida.webp", 169, 200),
    "OneFootball": (L + "onefootball.webp", 229, 200), "Universitat de Barcelona": (L + "ub.webp", 127, 200),
    "Johan Cruyff Institute": (L + "cruyff-institute.webp", 218, 200), "Universidad Europea": (L + "universidad-europea.webp", 428, 120),
    "Euncet Business School": (L + "euncet.webp", 488, 200),
    "Forty Love Coffee": (L + "forty-love.webp", 200, 200),
    "Ron Cihuatán": ("/assets/img/proyectos/ron-cihuatan-logo.webp", 383, 246),
    "RFEF": None, "Café El Salvador": (L + "cafe-el-salvador.webp", 247, 181),
}


def logo(name, cls="o-logo"):
    """Logo de una organización (o monograma si aún no hay archivo)."""
    if name not in ORGS:
        return f'<span class="{cls} {cls}--blank" aria-hidden="true"></span>'
    d = ORGS[name]
    if d:
        src, w, h = d
        return f'<img class="{cls}" src="{src}" width="{w}" height="{h}" alt="" loading="lazy" decoding="async">'
    ini = name if len(name) <= 4 else "".join(p[0] for p in name.replace(" i ", " ").split()[:2]).upper()
    return f'<span class="{cls} {cls}--mono" aria-hidden="true">{ini}</span>'


def esc(s):
    return html.escape(s, quote=True)


def person_ld():
    return {"@type": "Person", "@id": f"{SITE}/#oriol", "name": "Oriol Huguet", "url": f"{SITE}/",
            "image": f"{SITE}/assets/img/oh26b-1024.webp", "email": f"mailto:{EMAIL}",
            "jobTitle": "Head of Marketing en Play Balor · Formador y ponente de IA aplicada al deporte",
            "description": PROMISE + ".",
            "worksFor": [{"@type": "Organization", "name": "Play Balor"}, {"@type": "Organization", "name": "Recomed"}],
            "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Universitat de Barcelona"},
                         {"@type": "EducationalOrganization", "name": "Founderz"},
                         {"@type": "CollegeOrUniversity", "name": "Euncet Business School"}],
            "knowsAbout": ["IA aplicada al deporte", "IA aplicada al marketing deportivo", "Marketing deportivo",
                           "Transformación digital con IA", "Automatización con IA para clubes", "Captación de socios"],
            "knowsLanguage": ["es", "ca", "en"],
            "address": {"@type": "PostalAddress", "addressLocality": "Barcelona", "addressCountry": "ES"},
            "sameAs": [LINKEDIN, INSTAGRAM]}


def service_ld(url, name, offers):
    return {"@type": "ProfessionalService", "@id": url + "#servicio", "name": name, "url": url,
            "provider": {"@id": f"{SITE}/#oriol"}, "areaServed": "ES", "inLanguage": "es",
            "hasOfferCatalog": {"@type": "OfferCatalog", "name": name, "itemListElement": [
                {"@type": "Offer", "itemOffered": {"@type": "Service", "name": n, "description": d}} for n, d in offers]}}


def faq_ld(url, faqs):
    return {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}


def crumbs_ld(url, name):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": f"{SITE}/"},
        {"@type": "ListItem", "position": 2, "name": name, "item": url}]}


def head(title, desc, path, ld, extra=""):
    url = SITE + path
    css = (ROOT / "css" / "site.css").read_text()
    graph = json.dumps({"@context": "https://schema.org", "@graph": [person_ld(), *ld]}, ensure_ascii=False, separators=(",", ":"))
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{GTM_HEAD}
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="author" content="Oriol Huguet">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#f6f6f3">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="Oriol Huguet">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(PROMISE)}.">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon-oh.svg" type="image/svg+xml">\n<link rel="icon" href="/assets/img/favicon-oh-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/icon-oh-180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Resumen para modelos de lenguaje">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
{extra}<script>document.documentElement.classList.add('js')</script>
<style>{css}</style>
<script type="application/ld+json">{graph}</script>
</head>'''


def header(cur=""):
    cur_attr = ' aria-current="page"'
    links = "".join(f'<a href="{h}"{cur_attr if h == cur else ""}>{t}</a>' for h, t in MENU)
    return f'''<a class="o-skip" href="#main">Saltar al contenido</a>
<header class="o-h"><div class="o-h-in">
  <a class="o-brand" href="/" aria-label="Oriol Huguet, inicio"><b><img src="/assets/img/logo-oh-mark.svg" width="26" height="17" alt=""></b><span>Oriol Huguet</span></a>
  <nav class="o-menu" aria-label="Principal">{links}</nav>
  <a class="o-btn o-btn--navy o-h-cta" href="{CTA_TALK}">Reserva una charla</a>
  <details class="o-mm"><summary aria-label="Abrir menú"><span></span></summary>
    <nav aria-label="Principal (móvil)">{links}<a class="o-btn o-btn--navy" href="{CTA_TALK}">Reserva una charla</a></nav>
  </details>
</div></header>'''


FOOTER = f'''<footer class="o-foot"><div class="o-wrap">
  <div class="o-foot-in">
    <div><a class="o-brand" href="/"><b><img src="/assets/img/logo-oh-mark.svg" width="26" height="17" alt=""></b><span>Oriol Huguet</span></a><p>{PROMISE}.</p></div>
    <div><h2>Trabajo</h2><ul><li><a href="/charlas/">Charlas y formaciones</a></li><li><a href="/servicios/">Servicios para clubes</a></li><li><a href="/reservar/">Reservar una llamada</a></li></ul></div>
    <div><h2>Sobre mí</h2><ul><li><a href="/sobre-mi/">Mi historia</a></li><li><a href="/cv/">CV</a></li><li><a href="/blog/">Blog</a></li><li><a href="/newsletter/">Newsletter Punto Muerto</a></li></ul></div>
    <div><h2>Contacto</h2><ul><li><a href="/contacto/">Escríbeme</a></li><li><a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram @byoriolhuguet</a></li><li><a href="mailto:{EMAIL}">{EMAIL}</a></li></ul></div>
  </div>
  <div class="o-foot-bottom"><span>© {date.today().year} Oriol Huguet · Barcelona</span><span><a href="/privacidad/">Privacidad</a> · <a href="/privacidad/#analitica" data-cookies>Cookies</a></span></div>
</div></footer>'''

SCRIPTS = '<script src="/js/site.js" defer></script>'


def end_block(title="Hablemos", text="Para charlas, formaciones o aplicar IA en tu club o marca deportiva."):
    return f'''<section class="o-end o-sec" aria-labelledby="end-t"><div class="o-wrap">
  <span class="o-eyebrow" style="color:#c3cce3">Contacto</span>
  <h2 id="end-t" data-rv>{title}</h2>
  <p data-rv style="--d:80ms">{text}</p>
  <div class="o-btns" data-rv style="--d:160ms"><a class="o-btn o-btn--yellow" href="{CTA_TALK}">Reserva una charla {ARROW}</a><a class="o-btn o-btn--line-light" href="{CTA_CLUB}">Hablemos de tu club</a></div>
  <p class="o-end-links"><a class="o-link" href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a class="o-link" href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram @byoriolhuguet</a><a class="o-link" href="/newsletter/">Newsletter Punto Muerto</a></p>
</div></section>'''


def page(head_html, cur, body, nl=False):
    nl_block = ''
    if nl:
        nl_block = '''<section class="o-nl" aria-labelledby="nl-t"><div class="o-wrap o-nl-in">
  <div><span class="o-eyebrow" style="color:#c3cce3">Newsletter</span><h2 id="nl-t" style="margin-top:16px">Punto Muerto: la IA del deporte en <em>5 minutos</em></h2><p>Cada domingo a las 17:00, ideas prácticas de IA aplicada al deporte. Gratis.</p></div>
  <div class="nl-home-form"><!-- nl-form:start --><!-- nl-form:end --></div>
</div></section>'''
    tail = '\n<!-- nl-popup:start --><!-- nl-popup:end -->' if nl else ''
    css_nl = '<link rel="stylesheet" href="/css/newsletter.css" media="print" onload="this.media=\'all\'">' if nl else ''
    return head_html.replace("</head>", css_nl + "\n</head>") + f'''
<body class="o">
{header(cur)}
<main id="main">
{body}
</main>
{nl_block}
{FOOTER}
{WA}
{SCRIPTS}{tail}
</body>
</html>
'''


def write(path, content):
    d = ROOT / path
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(content)


def keep_markers(old, new, markers):
    """Conserva el contenido que otros scripts inyectan entre marcadores."""
    import re
    for m in markers:
        pat = re.compile(rf"<!-- {m}:start -->.*?<!-- {m}:end -->", re.S)
        a = pat.search(old)
        if a and pat.search(new):
            new = pat.sub(lambda _: a.group(0), new, count=1)
    return new


# ---------------------------------------------------------------- contenido
HOME_FAQ = [
    ("¿Qué es la IA aplicada al deporte?", "Es usar herramientas de inteligencia artificial en el trabajo diario de clubes, federaciones y marcas deportivas: captar socios, crear contenido, hacer seguimiento comercial, ordenar datos y quitar tareas repetitivas. No va de robots, va de que un equipo pequeño llegue a más."),
    ("¿Cómo puede un club deportivo empezar a usar la IA?", "Por una tarea concreta que hoy os quite horas: responder a familias, preparar publicaciones, perseguir pagos o actualizar una hoja de socios. Se prueba con esa tarea, se mide el tiempo ahorrado y se pasa a la siguiente. Lo explico paso a paso en la guía de IA para clubes del blog."),
    ("¿La IA sirve para clubes pequeños o de fútbol base?", "Sí, y es donde más se nota. Un club con dos o tres personas en la oficina gana más tiempo que uno con un departamento entero. Casi todo se puede hacer con herramientas gratuitas o de bajo coste."),
    ("¿Cómo ayuda la IA a captar socios y alumnos para una escuela deportiva?", "Ayuda a preparar mensajes y campañas por público, a responder rápido a quien pregunta, a no olvidar ningún seguimiento y a avisar antes de que una familia se dé de baja. La parte humana sigue siendo del club; la IA quita el trabajo repetitivo."),
    ("¿Qué herramientas de IA recomiendas para un club?", "Depende de lo que ya uséis. Suelo trabajar con Claude para redactar y analizar, con HubSpot como CRM y con herramientas de automatización como Make o n8n. Si algo no necesita IA, te lo digo."),
    ("¿Das charlas y formaciones de IA para clubes, federaciones y escuelas de negocio?", "Sí. Hago charlas, masterclass, talleres prácticos y formaciones para equipos. He sido profesor invitado en Founderz con la masterclass «La IA en la gestión deportiva» y he dado una charla presencial en el CE Laietà."),
    ("¿Cuánto dura una charla o formación?", "Una charla, entre 45 y 90 minutos. Un taller o una formación, de media jornada a varias sesiones. Lo ajustamos a tu evento."),
    ("¿Trabajas en presencial u online?", "Las dos. Presencial en Barcelona y Cataluña, y donde haga falta; online para cualquier sitio."),
    ("¿Cuánto cuesta?", "Depende del formato y del alcance. Cuéntame qué necesitas y te paso una propuesta cerrada, sin compromiso."),
    ("¿Quién es Oriol Huguet?", "Soy de Barcelona, Head of Marketing en Play Balor y formador y ponente de IA aplicada al deporte. Antes fui entrenador de fútbol formativo con licencia UEFA C, creé contenido para el Terrassa FC y dirigí cuentas de marcas en agencia."),
]
SERV_FAQ = [
    ("¿Necesito un equipo técnico?", "No. Está pensado para equipos pequeños sin perfil técnico."),
    ("¿Qué herramientas usáis?", "Las que ya tengas, si sirven. Si no, propongo las más sencillas: Claude, HubSpot, Make o n8n, según el caso."),
    ("¿Qué tareas de un club se pueden automatizar con IA?", "Respuestas a preguntas frecuentes de familias y socios, recordatorios de pago, altas y bajas, informes para patrocinadores, publicaciones para redes y el seguimiento de contactos comerciales."),
    ("¿La IA sustituye al community manager o al equipo de oficina?", "No. Le quita el trabajo repetitivo para que dedique su tiempo a lo que necesita criterio: la relación con socios, familias y patrocinadores."),
    ("¿Y los datos de los socios?", "Trabajamos con lo mínimo necesario y con herramientas que cumplan la normativa de protección de datos. Si un dato no debe salir del club, no sale."),
    ("¿Cuánto cuesta?", "Depende del alcance. Tras el diagnóstico te paso una propuesta cerrada."),
]
TALK_FAQ = [
    ("¿Qué temas trata una charla de IA aplicada al deporte?", "IA en la gestión de clubes, captación de socios, automatización para equipos pequeños, contenido y CRM, y transformación digital en el deporte. Siempre con ejemplos del deporte."),
    ("¿Para qué público están pensadas?", "Directivos y equipos de clubes, federaciones, marcas deportivas, alumnos de másteres y escuelas de negocio, y asistentes a eventos y congresos."),
    ("¿Hace falta saber de tecnología para seguirla?", "No. Explico la IA con casos y tareas del día a día. En los talleres, cada asistente trabaja con su propio ordenador."),
    ("¿Se puede adaptar a un deporte concreto?", "Sí. Adapto los ejemplos a vuestro deporte, vuestro tamaño y vuestros retos: fútbol, baloncesto, pádel, tenis o el que sea."),
    ("¿Haces formaciones para másteres y escuelas de negocio?", "Sí. He sido profesor invitado en Founderz con la masterclass «La IA en la gestión deportiva», ante más de 200 asistentes."),
    ("¿Con cuánta antelación hay que reservar?", "Cuanto antes, mejor, sobre todo para fechas de eventos. Escríbeme con la fecha aproximada y te confirmo disponibilidad."),
]
SERVICES = [
    ("01", "Charlas y formaciones", "Para clubes, federaciones, escuelas de negocio y eventos. De la masterclass a la formación de equipo, con casos reales del deporte.", "/charlas/", "Explora"),
    ("02", "Sesiones prácticas para clubes", "Trabajamos con tus datos y tus tareas de verdad. Sales con flujos montados, no con una lista de herramientas.", "/servicios/", "Explora"),
    ("03", "IA aplicada al marketing deportivo", "Captación de socios, contenido, CRM y seguimiento comercial con IA, pensado para equipos pequeños.", "/servicios/", "Explora"),
    ("04", "Transformación de tu empresa con IA", "Rediseñamos cómo trabaja tu club, marca o empresa para que la IA forme parte del día a día: procesos, herramientas y equipo.", "/servicios/", "Explora"),
    ("05", "Auditoría de IA", "Revisamos cómo trabajáis hoy y detectamos dónde la IA ahorra más tiempo y dinero. Sales con un plan priorizado de qué hacer primero.", "/servicios/", "Explora"),
]
GO = '<span class="o-go" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'


def acc_list(items):
    """Tarjetas que se despliegan una a una al bajar (todas abiertas sin JS)."""
    out = ""
    for it in items:
        n, t, d = it[0], it[1], it[2]
        link = f'<a class="o-acc-go" href="{it[3]}">{it[4]}{GO}</a>' if len(it) > 3 and it[3] else ""
        out += (f'<li class="o-acc-i"><article><header><h3>{t}</h3><span class="o-acc-n" aria-hidden="true">{n}</span></header>'
                f'<div class="o-acc-b"><div><p>{d}</p>{link}</div></div></article></li>')
    return f'<ol class="o-acc" data-acc>{out}</ol>'


PATH = [
    ("Play Balor", "Head of Marketing", "Estrategia de marca, contenido, comunidad y procesos con IA desde cero.", "Dic 2026 – hoy", True),
    ("Recomed", "Business Development Specialist", "Relación con clubes y automatizaciones con IA, con Claude y HubSpot.", "Dic 2026 – hoy", True),
    ("Founderz", "Profesor invitado de IA", "Masterclass «La IA en la gestión deportiva» ante más de 200 asistentes.", "2026", True),
    ("Spread It", "Director de Account Managers", "Más de 15 proyectos a la vez, con marcas como Forty Love, Ron Cihuatán y Café El Salvador.", "2025 – nov 2026", False),
    ("AR Stars Academy", "Director de Marketing Digital", "Estrategia de marketing digital y más de 100 clientes captados.", "2024 – jul 2026", False),
    ("Terrassa FC", "Social media y creador de contenido", "Contenido para redes que superó las 100.000 visualizaciones.", "2024 – 2025", False),
    ("OneFootball", "Redactor", "100 artículos y más de 50.000 visitas.", "2019 – 2022", False),
]
EDU = [
    ("MBA in Sports Management", "Universitat de Barcelona", "En curso", "Universitat de Barcelona"),
    ("Máster en IA aplicada al deporte", "Founderz", "2026", "Founderz"),
    ("Estrategias eficaces en el marketing deportivo", "Universidad Europea", "2026", "Universidad Europea"),
    ("Curso en patrocinio deportivo", "UAB · Johan Cruyff Institute", "2026", "Johan Cruyff Institute"),
    ("Grado en Marketing y Comunicación Digital", "Euncet Business School", "2022 – 2026", "Euncet Business School"),
    ("Licencia UEFA C", "Real Federación Española de Fútbol", "Entrenador", "RFEF"),
]
MARQUEE = [
    ["Play Balor", "Recomed", "Founderz", "Spread It", "AR Stars Academy", "Cobaltax", "Terrassa FC", "OneFootball"],
    ["CE Laietà", "Forty Love Coffee", "Ron Cihuatán", "Café El Salvador", "Lleida Esportiu", "Jabac i Terrassa", "Terrassa FC", "Founderz"],
]
WORDMARK = {"Founderz", "Cobaltax", "Recomed", "CE Laietà", "Café El Salvador", "Ron Cihuatán", "Euncet Business School", "Universidad Europea"}
AVATAR = '<img class="o-pj-av" src="/assets/img/oh26-avatar.webp" width="96" height="96" alt="" loading="lazy">'
PROJECTS = [
    # (etiqueta, título, texto, tipo de tarjeta, contenido visual)
    ("Play Balor", "Balor, la app", "Head of Marketing: marca, contenido y comunidad desde cero.", "balor",
     '<span class="o-pj-glow" aria-hidden="true"></span><img class="o-pj-icon" src="/assets/img/logos/play-balor.webp" width="200" height="200" alt="" loading="lazy">'
     '<span class="o-phone"><img src="/assets/img/proyectos/play-balor-app.webp" width="786" height="1742" alt="Pantalla de inicio de la app de Balor" loading="lazy" decoding="async"></span>'),
    ("Founderz", "La IA en la gestión deportiva", "Masterclass como profesor invitado, ante más de 200 asistentes.", "founderz",
     '<span class="o-slide"><span class="o-slide-k">Masterclass</span><b class="o-slide-t">La IA en la gestión deportiva</b>'
     f'<span class="o-slide-who">{AVATAR}<span>Oriol Huguet<small>Profesor invitado</small></span></span></span>'
     '<span class="o-slide-stat"><b>+200</b>asistentes</span>'
     '<span class="o-slide-foot"><img src="/assets/img/proyectos/founderz-logo.svg" width="125" height="24" alt="Founderz" loading="lazy"><span class="o-chip-n">2026</span></span>'),
    ("CE Laietà", "Charla en el CE Laietà", "IA aplicada al día a día de un club. Presencial, 15 de diciembre de 2026.", "laieta",
     '<span class="o-ticket"><img class="o-ticket-logo" src="/assets/img/logos/ce-laieta.webp" width="386" height="200" alt="CE Laietà" loading="lazy">'
     '<span class="o-ticket-k">Charla presencial</span><b class="o-ticket-t">IA aplicada al día a día de un club</b>'
     f'<span class="o-ticket-cut" aria-hidden="true"></span><span class="o-ticket-row"><span><small>Fecha</small>15 dic 2026</span><span><small>Lugar</small>Barcelona</span>{AVATAR}</span></span>'),
    ("Spread It", "Forty Love Coffee", "Café de especialidad con alma de tenis. Llevé la cuenta como director de account managers.", "photo",
     '<img src="/assets/img/proyectos/forty-love.webp" width="450" height="420" alt="Pelota de tenis con el logo de Forty Love Coffee sobre granos de café" loading="lazy" decoding="async">'),
    ("Spread It", "Ron Cihuatán", "Ron de El Salvador. Marca y presencia digital, gestionado desde la dirección de cuentas.", "ron",
     '<img class="o-pj-logo o-pj-logo--ron" src="/assets/img/proyectos/ron-cihuatan-logo.webp" width="383" height="246" alt="Ron Cihuatán" loading="lazy">'),
    ("OneFootball", "100 artículos de fútbol", "Redactor para la app y la web, con más de 50.000 visitas.", "photo",
     '<img src="/assets/img/proyectos/onefootball.webp" width="1200" height="640" alt="Logotipo de OneFootball" loading="lazy" decoding="async">'),
    ("Terrassa FC", "+100.000 visualizaciones", "Contenido en vídeo para las redes del club.", "tfc",
     f'<img class="o-pj-logo o-pj-logo--crest" src="{L}terrassa-fc.webp" width="174" height="200" alt="Escudo del Terrassa FC" loading="lazy">'),
]


def marquee():
    rows = ""
    for k, names in enumerate(MARQUEE):
        items = "".join(f'<li{" class=is-word" if n in WORDMARK else ""}>{logo(n)}<span>{n}</span></li>' for n in names)
        rows += f'<div class="o-mq-row{" o-mq-row--rev" if k else ""}"><ul class="o-mq-track">{items}</ul><ul class="o-mq-track" aria-hidden="true">{items}</ul></div>'
    return f'''<section class="o-mq" aria-labelledby="mq-t">
  <div class="o-wrap"><h2 class="o-mq-t" id="mq-t">Empresas, clubes y marcas con las que he trabajado</h2></div>
  {rows}
</section>'''


def projects_html():
    def card(i, tag, title, txt, t, vis):
        return (f'<li class="o-pj o-pj--{t}" style="order:{i}" data-rv>'
                f'<div class="o-pj-media"><span class="o-pj-tag">{tag}</span>{vis}<span class="o-pj-hov" aria-hidden="true">{GO}</span></div>'
                f'<h3>{title}</h3><p>{txt}</p></li>')
    cols = "".join('<ul class="o-pj-col">' + "".join(card(i, *p) for i, p in enumerate(PROJECTS) if i % 3 == c) + '</ul>' for c in range(3))
    return f'''<section class="o-work" aria-labelledby="proj-t"><div class="o-wrap">
  <div class="o-work-head"><span class="o-eyebrow o-eyebrow--light">Proyectos</span><h2 class="o-h2" id="proj-t" data-rv>Proyectos seleccionados</h2></div>
  <div class="o-pjs">{cols}</div>
  <p class="o-pj-more" data-rv>Más por venir</p>
</div></section>'''


def edu_html():
    return "".join(f'<li data-rv style="--d:{i * 60}ms">{logo(org)}<div><h3>{t}</h3><p>{inst}</p></div><time>{y}</time></li>'
                   for i, (t, inst, y, org) in enumerate(EDU))


def home():
    proof = [("200", "asistentes en mi masterclass «La IA en la gestión deportiva»", "Founderz", "2026"),
             ("100", "clientes captados como director de marketing digital", "AR Stars Academy", "2024 – 2026"),
             ("100000", "visualizaciones con contenido para las redes del club", "Terrassa FC", "2024 – 2025"),
             ("15", "proyectos gestionados a la vez como director de cuentas", "Spread It", "2025 – 2026")]
    proof_html = "".join(
        f'<div class="o-stat" data-rv style="--d:{i * 90}ms"><span class="o-stat-org">{logo(o, "o-stat-logo")}<span>{o}<small>{y}</small></span></span>'
        f'<dd><span class="o-plus">+</span><span class="o-num" data-to="{n}">{int(n):,}</span></dd><dt>{t}</dt></div>'.replace(f"{int(n):,}", f"{int(n):,}".replace(",", "."))
        for i, (n, t, o, y) in enumerate(proof))
    problems = ["Equipos pequeños que hacen de todo.", "Tareas repetitivas que se comen la semana.",
                "Socios y escuelas que llenar cada temporada.", "Contenido constante con pocos recursos."]
    prob_html = "".join(f'<li><small>0{i + 1}</small><span>{t}</span></li>' for i, t in enumerate(problems))
    serv_html = acc_list(SERVICES)
    now_cls = ' class="is-now"'
    path_html = "".join(f'<li{now_cls if now else ""} data-rv>{logo(o)}<h3>{o}</h3><p><b>{r}</b>{d}</p><time>{y}</time></li>'
                        for o, r, d, y, now in PATH)
    faq_html = "".join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in HOME_FAQ)
    ld = [{"@type": "WebSite", "@id": f"{SITE}/#web", "url": f"{SITE}/", "name": "Oriol Huguet", "inLanguage": "es", "publisher": {"@id": f"{SITE}/#oriol"}},
          {"@type": "ProfilePage", "@id": f"{SITE}/#page", "url": f"{SITE}/", "mainEntity": {"@id": f"{SITE}/#oriol"}, "inLanguage": "es"},
          faq_ld(f"{SITE}/", HOME_FAQ)]
    h = head("Oriol Huguet | IA aplicada al deporte y marketing deportivo",
             "Ayudo a clubes y marcas deportivas a captar, vender y operar mejor con IA. Head of Marketing en Play Balor, formador y ponente de IA aplicada al deporte.",
             "/", ld, '<link rel="preload" as="image" href="/assets/img/oh26b-800.webp" imagesrcset="/assets/img/oh26b-520.webp 520w, /assets/img/oh26b-800.webp 800w, /assets/img/oh26b-1024.webp 1024w" imagesizes="(max-width:960px) 92vw, 46vw" fetchpriority="high">\n')
    body = f'''<section class="o-hero" aria-labelledby="hero-t">
  <div class="o-hero-in">
    <div class="o-hero-main">
      <span class="o-eyebrow" data-rv>IA aplicada al deporte</span>
      <h1 class="o-hero-name" id="hero-t" data-rv style="--d:80ms"><span>Oriol</span><span>Huguet</span></h1>
      <div class="o-hero-copy">
        <p data-rv style="--d:160ms">Ayudo a clubes y marcas deportivas a captar, vender y operar mejor con inteligencia artificial, sin necesidad de equipos enormes.</p>
        <div class="o-btns" data-rv style="--d:240ms"><a class="o-btn o-btn--navy" href="{CTA_TALK}">Reserva una charla {ARROW}</a><a class="o-btn o-btn--ghost" href="{CTA_CLUB}">Hablemos de tu club</a><a class="o-btn o-btn--soft" href="{CV_PDF}" download="Oriol-Huguet-CV.pdf">{DL_SVG}Descargar CV</a></div>
        <p class="o-hero-role" data-rv style="--d:320ms"><b>Head of Marketing en Play Balor</b> · Formador y ponente de IA aplicada al deporte</p>
      </div>
    </div>
    <figure class="o-hero-photo"><img src="/assets/img/oh26b-800.webp" srcset="/assets/img/oh26b-520.webp 520w, /assets/img/oh26b-800.webp 800w, /assets/img/oh26b-1024.webp 1024w" sizes="(max-width:960px) 92vw, 44vw" width="1024" height="1350" alt="Oriol Huguet" fetchpriority="high"></figure>
  </div>
</section>

<section class="o-proof" aria-labelledby="proof-t"><div class="o-wrap">
  <div class="o-proof-box">
    <h2 class="o-proof-t" id="proof-t" data-rv>Lo que he hecho, <em>en cifras</em></h2>
    <dl class="o-proof-grid">{proof_html}</dl>
  </div>
</div></section>

{marquee()}

<section class="o-sec" aria-labelledby="prob-t"><div class="o-wrap o-problem-grid">
  <div class="o-problem-head">
    <span class="o-eyebrow">El problema</span>
    <h2 class="o-h2" id="prob-t">Tu club no necesita más herramientas. <em>Necesita criterio.</em></h2>
  </div>
  <div>
    <ul class="o-problem-list">{prob_html}</ul>
    <p class="o-problem-end" data-rv>La IA no sustituye a tu equipo. Le quita trabajo que no aporta y le deja tiempo para lo que sí.</p>
  </div>
</div></section>

<section class="o-sec" style="padding-top:0" aria-labelledby="serv-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Servicios</span><h2 class="o-h2" id="serv-t" data-rv>Cómo puedo ayudarte</h2></div>
  {serv_html}
</div></section>

{projects_html()}

<section class="o-sec o-sec--soft" aria-labelledby="path-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Trayectoria</span><h2 class="o-h2" id="path-t" data-rv>Del banquillo <em>a la IA</em></h2></div>
  <ol class="o-path">{path_html}</ol>
  <p style="margin-top:32px"><a class="o-more" href="/sobre-mi/">Mi historia completa</a></p>
</div></section>

<section class="o-sec" aria-labelledby="edu-t"><div class="o-wrap">
  <div class="o-sec-head" style="grid-template-columns:1fr auto;align-items:end"><div style="display:grid;gap:18px"><span class="o-eyebrow">Formación</span><h2 class="o-h2" id="edu-t" data-rv>Estudios</h2></div><a class="o-more" href="{CV_PDF}" download="Oriol-Huguet-CV.pdf">Descargar CV</a></div>
  <ol class="o-edu">{edu_html()}</ol>
  <p class="o-edu-note">Idiomas: castellano y catalán nativos, inglés C1 y francés básico.</p>
</div></section>

<section class="o-sec o-sec--soft" style="padding-top:clamp(64px,8vw,120px)" aria-labelledby="blog-t"><div class="o-wrap">
  <div class="o-sec-head" style="grid-template-columns:1fr auto;align-items:end"><div style="display:grid;gap:18px"><span class="o-eyebrow">Blog</span><h2 class="o-h2" id="blog-t" data-rv>Artículos recientes</h2></div><a class="o-more" href="/blog/">Todos los artículos</a></div>
  <div class="o-posts"><!-- blog:start --><!-- blog:end --></div>
</div></section>

<section class="o-sec" aria-labelledby="faq-t"><div class="o-wrap o-faq-grid">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Preguntas frecuentes</span><h2 class="o-h2" id="faq-t" data-rv>Preguntas sobre IA en el deporte</h2><p class="o-lead">Lo que más me preguntan clubes, marcas y escuelas antes de empezar.</p></div>
  <div class="o-faq">{faq_html}</div>
</div></section>

{end_block()}'''
    out = page(h, "", body, nl=True)
    old = (ROOT / "index.html").read_text() if (ROOT / "index.html").exists() else ""
    (ROOT / "index.html").write_text(keep_markers(old, out, ["blog", "nl-form", "nl-popup"]))


def about():
    url = f"{SITE}/sobre-mi/"
    story = [
        ("Empecé en un banquillo", "Antes del marketing fui entrenador de fútbol formativo. Tengo la licencia UEFA C y sé lo que es preparar una sesión con poco tiempo y menos recursos."),
        ("Escribiendo descubrí el contenido", "Publiqué 100 artículos para OneFootball, que sumaron más de 50.000 visitas. Después creé contenido para el Terrassa FC y pasamos las 100.000 visualizaciones."),
        ("En agencia aprendí a llevar muchas cosas a la vez", "En Spread It gestioné más de 15 proyectos al mismo tiempo, con marcas como Forty Love, Ron Cihuatán y Café El Salvador. En AR Stars Academy, como director de marketing digital, captamos más de 100 clientes."),
        ("Ahí entró la IA", "Por el camino vi lo mismo en todos los clubes: equipos pequeños, mucho trabajo repetitivo y poco tiempo para pensar. Hoy aplico IA a la captación, las ventas y los procesos de clubes y marcas. Y lo enseño en charlas y formaciones."),
    ]
    story_html = "".join(f'<div class="o-story-item" data-rv><span class="n">0{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></div>' for i, (t, d) in enumerate(story))
    now = [("Head of Marketing", "Play Balor", "Estrategia de marca, contenido, comunidad y procesos con IA desde cero.", "Dic 2026 – hoy"),
           ("Business Development Specialist", "Recomed", "Relación con clubes y automatizaciones con IA, con Claude y HubSpot.", "Dic 2026 – hoy"),
           ("Formador y ponente de IA aplicada al deporte", "Founderz · CE Laietà", "Profesor invitado en Founderz con la masterclass «La IA en la gestión deportiva», ante más de 200 asistentes. Charla presencial en el CE Laietà.", "2026 – hoy")]
    before = [("Director de Account Managers y Client Success Manager", "Spread It", "2025 – nov 2026"),
              ("Director de Marketing Digital", "AR Stars Academy", "2024 – jul 2026"),
              ("Marketing digital y e-commerce", "Cobaltax", "2025 – abr 2026"),
              ("Social media y creador de contenido", "Terrassa FC", "2024 – 2025"),
              ("Entrenador de fútbol formativo", "Jabac i Terrassa y Lleida Esportiu", "2020 – 2025"),
              ("Redactor", "OneFootball (Diario UF)", "2019 – 2022")]
    edu = [("MBA in Sports Management", "Universitat de Barcelona", "En curso"),
           ("Máster en IA aplicada al deporte", "Founderz", "2026"),
           ("Grado en Marketing y Comunicación Digital", "Euncet Business School", "2022 – 2026"),
           ("Licencia UEFA C", "RFEF", ""),
           ("Estrategias eficaces en el marketing deportivo", "Universidad Europea", "2026"),
           ("Curso en patrocinio deportivo", "UAB · Johan Cruyff Institute", "2026"),
           ("Idiomas", "Castellano y catalán nativos · inglés C1 · francés básico", "")]
    now_html = "".join(f'<div class="o-tile" data-rv style="--d:{i * 90}ms">{logo(o.split(" · ")[0])}<span class="n">{y}</span><h3>{r}</h3><p><b style="color:var(--o-ink)">{o}</b><br>{d}</p></div>' for i, (r, o, d, y) in enumerate(now))
    first_org = lambda b: next((k for k in ORGS if b.startswith(k) or k in b), b)
    list_html = lambda rows: "".join(f'<li class="o-li-logo">{logo(first_org(b))}<span><b>{a}</b><br><span>{b}</span></span><time>{c}</time></li>' for a, b, c in rows)
    h = head("Sobre Oriol Huguet: marketing deportivo e IA en deporte",
             "Del banquillo y el contenido deportivo al marketing y la IA. Head of Marketing en Play Balor, MBA in Sports Management y licencia UEFA C.",
             "/sobre-mi/", [crumbs_ld(url, "Sobre mí"), {"@type": "AboutPage", "@id": url + "#page", "url": url, "mainEntity": {"@id": f"{SITE}/#oriol"}, "inLanguage": "es"}])
    body = f'''<section class="o-page-hero"><div class="o-wrap o-split o-split--photo">
  <div>
    <span class="o-eyebrow" data-rv>Sobre mí</span>
    <h1 data-rv style="--d:80ms">Del banquillo a la <em>IA aplicada al deporte</em></h1>
    <p class="o-lead" data-rv style="--d:160ms">Soy Oriol Huguet, de Barcelona. Ayudo a clubes y marcas deportivas a captar, vender y operar mejor con inteligencia artificial, sin necesidad de equipos enormes.</p>
    <div class="o-btns" data-rv style="--d:240ms"><a class="o-btn o-btn--navy" href="{CTA_TALK}">Reserva una charla {ARROW}</a><a class="o-btn o-btn--ghost" href="/cv/">Ver CV</a><a class="o-btn o-btn--soft" href="{CV_PDF}" download="Oriol-Huguet-CV.pdf">{DL_SVG}Descargar CV</a></div>
  </div>
  <figure class="o-photo" data-rv><img src="/assets/img/oh26b-800.webp" srcset="/assets/img/oh26b-520.webp 520w, /assets/img/oh26b-800.webp 800w" sizes="(max-width:760px) 92vw, 44vw" width="800" height="1055" alt="Oriol Huguet"></figure>
</div></section>

<section class="o-sec" style="padding-top:0" aria-labelledby="story-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Mi historia</span><h2 class="o-h2" id="story-t" data-rv>Empecé en <em>un banquillo</em></h2></div>
  <div class="o-story">{story_html}</div>
  <p style="margin-top:36px"><a class="o-more" href="/blog/del-banquillo-al-marketing-futbol-base-comunicar/">Lo cuento con más detalle en el blog</a></p>
</div></section>

<section class="o-sec o-sec--soft" aria-labelledby="now-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Ahora</span><h2 class="o-h2" id="now-t" data-rv>A qué me dedico hoy</h2></div>
  <div class="o-grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))">{now_html}</div>
</div></section>

<section class="o-sec" aria-labelledby="exp-t"><div class="o-wrap o-split">
  <div><div class="o-sec-head"><span class="o-eyebrow">Antes</span><h2 class="o-h2" id="exp-t" data-rv>Experiencia anterior</h2></div><ul class="o-list">{list_html(before)}</ul></div>
  <div><div class="o-sec-head"><span class="o-eyebrow">Formación</span><h2 class="o-h2" id="edu-t" data-rv>Formación y credenciales</h2></div><ul class="o-list">{list_html(edu)}</ul></div>
</div></section>

{end_block("¿Hablamos?", "Si quieres llevar la IA a tu club, a tu equipo o a tu evento, cuéntame qué necesitas.")}'''
    write("sobre-mi", page(h, "/sobre-mi/", body).replace('style="grid-template-columns:repeat(3,minmax(0,1fr))"', 'style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"'))


def contact_form(preset=""):
    types = ["Club deportivo", "Federación", "Marca deportiva", "Escuela de negocio", "Evento o congreso", "Otra"]
    needs = ["Charla o formación", "Sesión práctica para mi club", "Consultoría de IA", "Otra cosa"]
    opt = lambda xs, sel="": "".join(f'<option{" selected" if x == sel else ""}>{x}</option>' for x in xs)
    return f'''<form class="o-form" data-contact action="https://formsubmit.co/{EMAIL}" method="post">
  <input type="hidden" name="_subject" value="Nueva consulta desde oriolhuguet.com">
  <input type="hidden" name="_template" value="table">
  <input type="hidden" name="_next" value="{SITE}/contacto/?enviado=1">
  <p class="o-hp" aria-hidden="true"><label>No rellenar<input name="_honey" tabindex="-1" autocomplete="off"></label></p>
  <p><label for="c-name">Nombre</label><input id="c-name" name="nombre" autocomplete="name" required maxlength="80"></p>
  <p><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required maxlength="254"></p>
  <p><label for="c-org">Organización</label><input id="c-org" name="organizacion" autocomplete="organization" required maxlength="120" placeholder="Club, marca, escuela o evento"></p>
  <p><label for="c-type">Tipo de organización</label><select id="c-type" name="tipo" required>{opt(types)}</select></p>
  <p><label for="c-need">Qué necesitas</label><select id="c-need" name="necesidad" required>{opt(needs, preset)}</select></p>
  <p><label for="c-date">Fecha aproximada <i>(opcional)</i></label><input id="c-date" name="fecha" maxlength="60" placeholder="Ejemplo: marzo de 2027"></p>
  <p class="full"><label for="c-msg">Mensaje</label><textarea id="c-msg" name="mensaje" required maxlength="3000" placeholder="Cuéntame el contexto en dos o tres líneas"></textarea></p>
  <p class="full"><label class="o-check" for="c-ok"><input id="c-ok" name="privacidad" type="checkbox" required><span>He leído la <a href="/privacidad/">política de privacidad</a>.</span></label></p>
  <div class="full o-form-foot"><button class="o-btn o-btn--navy" type="submit">Enviar {ARROW}</button><p class="o-form-msg" role="status" aria-live="polite">Te respondo personalmente por email.</p></div>
</form>'''


def talks():
    url = f"{SITE}/charlas/"
    topics = [("IA aplicada a clubes deportivos", "Qué puede hacer hoy la IA en un club y por dónde empezar sin un gran presupuesto."),
              ("Captación de socios con IA", "Cómo atraer, convertir y retener socios y familias para escuelas deportivas."),
              ("Automatización para equipos pequeños", "Quitar tareas repetitivas para que el equipo se dedique a lo importante."),
              ("Contenido y CRM con IA", "Producir contenido constante y hacer seguimiento comercial sin perder el tono del club."),
              ("Transformación digital con IA en el deporte", "Qué cambia en la gestión de un club y cómo prepararse.")]
    formats = [("Charla", "Para eventos y jornadas. Inspira y deja ideas claras."),
               ("Masterclass", "Para escuelas de negocio y másteres. Más profundidad y casos."),
               ("Taller práctico", "Con ordenador delante. Cada asistente sale con algo montado."),
               ("Formación para equipo", "Para el equipo de un club o una marca, con sus propias tareas y herramientas.")]
    fmt_html = "".join(f'<div class="o-tile" data-rv style="--d:{i * 80}ms"><h3>{t}</h3><p>{d}</p></div>' for i, (t, d) in enumerate(formats))
    h = head("Charlas y formaciones de IA en el deporte | Oriol Huguet",
             "Ponente y formador de IA aplicada al deporte para clubes, federaciones, marcas y escuelas de negocio. Charla, masterclass, taller o formación de equipo.",
             "/charlas/", [crumbs_ld(url, "Charlas y formaciones"), service_ld(url, "Charlas y formaciones de IA aplicada al deporte", formats), faq_ld(url, TALK_FAQ)])
    body = f'''<section class="o-page-hero"><div class="o-wrap">
  <span class="o-eyebrow" data-rv>Ponente y formador</span>
  <h1 data-rv style="--d:80ms">Charlas y formaciones de <em>IA aplicada al deporte</em></h1>
  <p class="o-lead" data-rv style="--d:160ms">Para clubes, federaciones, marcas, escuelas de negocio y eventos. Casos reales del deporte, cero humo y algo que podáis usar el lunes.</p>
  <div class="o-btns" data-rv style="--d:240ms"><a class="o-btn o-btn--navy" href="#reserva">Reserva una charla {ARROW}</a><a class="o-btn o-btn--ghost" href="#temas">Ver temas</a></div>
</div></section>

<section aria-label="Pruebas"><div class="o-wrap o-grid2">
  <div class="o-quote" data-rv><b>+200</b><p>asistentes en mi masterclass «La IA en la gestión deportiva» como profesor invitado en Founderz.</p></div>
  <div class="o-quote" data-rv style="--d:90ms;background:var(--o-dark)"><b style="font-size:clamp(2.2rem,4.4vw,3.6rem)">CE Laietà</b><p>Charla presencial sobre IA aplicada al día a día de un club, en diciembre de 2026.</p></div>
</div></section>

<section class="o-sec" id="temas" aria-labelledby="top-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Temas</span><h2 class="o-h2" id="top-t" data-rv>Temas de charla</h2></div>
  {acc_list([(f"0{i + 1}", t, d) for i, (t, d) in enumerate(topics)])}
</div></section>

<section class="o-sec o-sec--soft" aria-labelledby="fmt-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Formatos</span><h2 class="o-h2" id="fmt-t" data-rv>Formatos</h2></div>
  <div class="o-grid4">{fmt_html}</div>
  <div class="o-sec-head" style="margin:clamp(64px,8vw,110px) 0 28px"><span class="o-eyebrow">Para quién</span><h2 class="o-h2" style="font-size:clamp(1.9rem,3.6vw,3rem)" data-rv>Para quién es</h2></div>
  <ul class="o-chips"><li>Clubes deportivos</li><li>Federaciones</li><li>Marcas deportivas</li><li>Escuelas de negocio</li><li>Eventos y congresos</li></ul>
</div></section>

<section class="o-sec" aria-labelledby="how-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Cómo funciona</span><h2 class="o-h2" id="how-t" data-rv>Tres pasos</h2></div>
  <ol class="o-steps o-steps--3"><li data-rv><h3>Me cuentas</h3><p>El público, la fecha y lo que queréis conseguir.</p></li><li data-rv style="--d:90ms"><h3>Te propongo</h3><p>Tema, formato y duración.</p></li><li data-rv style="--d:180ms"><h3>La adapto</h3><p>Los ejemplos, a vuestro deporte y vuestro día a día.</p></li></ol>
  <p style="margin-top:28px"><a class="o-more" href="/blog/ia-marketing-deportivo-guia-clubes/">Lee cómo empezar con la IA en un club</a> · <a class="o-more" href="/blog/prompts-ia-marketing-deportivo-ejemplos/">12 prompts para marketing deportivo</a></p>
</div></section>

<section class="o-sec o-sec--soft" aria-labelledby="tfaq-t"><div class="o-wrap o-faq-grid">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Preguntas frecuentes</span><h2 class="o-h2" id="tfaq-t" data-rv>Sobre las charlas</h2></div>
  <div class="o-faq">{"".join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in TALK_FAQ)}</div>
</div></section>

<section class="o-sec" id="reserva" aria-labelledby="res-t"><div class="o-wrap o-split">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Reserva</span><h2 class="o-h2" id="res-t">Reserva una charla o sesión práctica</h2><p class="o-lead">Cuéntame qué tienes en mente y te respondo con una propuesta.</p><p><a class="o-more" href="/reservar/">¿Prefieres una llamada? Reserva 1 hora conmigo</a></p><p><a class="o-more" href="/servicios/">Ver servicios para clubes y marcas</a></p></div>
  {contact_form("Charla o formación")}
</div></section>'''
    write("charlas", page(h, "/charlas/", body))


def services():
    url = f"{SITE}/servicios/"
    items = [("Auditoría de procesos y oportunidades de IA", "Revisamos cómo trabaja hoy tu club o tu marca y detectamos dónde la IA ahorra más tiempo. Sales con una lista priorizada de qué hacer primero."),
             ("Sistema de captación de socios y escuelas deportivas", "Un recorrido completo para atraer, convertir y retener socios y familias: mensajes, formularios, seguimiento y recordatorios."),
             ("Automatización de contenido, CRM y seguimiento comercial", "Flujos con IA para producir contenido, ordenar contactos y no dejar ningún patrocinador ni cliente sin respuesta. Trabajo con herramientas como Claude y HubSpot."),
             ("Formación interna del equipo", "Para que tu equipo use la IA por su cuenta, con sus tareas y sus herramientas, cuando yo ya no esté.")]
    faq_html = "".join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in SERV_FAQ)
    h = head("IA para clubes deportivos: captación y automatización",
             "Auditoría de IA, captación de socios, automatización de contenido y CRM, y formación de equipo para clubes y marcas deportivas con equipos pequeños.",
             "/servicios/", [crumbs_ld(url, "Servicios"), service_ld(url, "IA para clubes y marcas deportivas", items), faq_ld(url, SERV_FAQ)])
    body = f'''<section class="o-page-hero"><div class="o-wrap">
  <span class="o-eyebrow" data-rv>Para clubes y marcas deportivas</span>
  <h1 data-rv style="--d:80ms">IA para clubes y <em>marcas deportivas</em></h1>
  <p class="o-lead" data-rv style="--d:160ms">Menos tareas repetitivas, más socios y un seguimiento comercial que no depende de la memoria de nadie. Con el equipo que ya tienes.</p>
  <div class="o-btns" data-rv style="--d:240ms"><a class="o-btn o-btn--navy" href="#contacto">Hablemos de tu club {ARROW}</a><a class="o-btn o-btn--ghost" href="/reservar/">Reserva un diagnóstico de 1 hora</a></div>
</div></section>

<section class="o-sec" style="padding-top:0" aria-labelledby="srv-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Servicios</span><h2 class="o-h2" id="srv-t" data-rv>Qué hacemos</h2></div>
  {acc_list([(f"0{i + 1}", t, d) for i, (t, d) in enumerate(items)])}
</div></section>

<section class="o-sec o-sec--soft" aria-labelledby="proc-t"><div class="o-wrap">
  <div class="o-sec-head"><span class="o-eyebrow">Proceso</span><h2 class="o-h2" id="proc-t" data-rv>Cómo trabajamos</h2></div>
  <ol class="o-steps"><li data-rv><h3>Diagnóstico</h3><p>Una conversación para entender tu club y qué te frena.</p></li><li data-rv style="--d:80ms"><h3>Propuesta</h3><p>Qué haríamos, en qué orden y con qué herramientas.</p></li><li data-rv style="--d:160ms"><h3>Puesta en marcha</h3><p>Montamos los flujos con tu equipo.</p></li><li data-rv style="--d:240ms"><h3>Formación y traspaso</h3><p>Tu equipo se queda con todo funcionando.</p></li></ol>
</div></section>

<section class="o-sec" aria-labelledby="why-t"><div class="o-wrap o-split">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Por qué conmigo</span><h2 class="o-h2" id="why-t" data-rv>Vengo del <em>deporte</em></h2></div>
  <ul class="o-list">
    <li><span><b>He entrenado, he creado contenido para un club y he llevado marketing de marcas deportivas.</b></span></li>
    <li><span><b>Hoy aplico IA cada día</b> como Head of Marketing en Play Balor y en desarrollo de negocio en Recomed.</span></li>
    <li><span><b>Sin humo:</b> si algo no necesita IA, te lo digo.</span></li>
  </ul>
</div></section>

<section class="o-sec o-sec--soft" aria-labelledby="sfaq-t"><div class="o-wrap o-faq-grid">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Preguntas frecuentes</span><h2 class="o-h2" id="sfaq-t" data-rv>Dudas habituales</h2><p><a class="o-more" href="/blog/automatizar-marketing-club-make-crm-email/">Cómo automatizar el marketing de un club</a></p><p><a class="o-more" href="/blog/seo-clubes-marcas-deportivas-google/">SEO para clubes deportivos</a></p></div>
  <div class="o-faq">{faq_html}</div>
</div></section>

<section class="o-sec" id="contacto" aria-labelledby="sc-t"><div class="o-wrap o-split">
  <div class="o-sec-head" style="align-content:start"><span class="o-eyebrow">Contacto</span><h2 class="o-h2" id="sc-t">Hablemos de tu club</h2><p class="o-lead">Cuéntame dónde está hoy tu club, qué quieres conseguir y qué te lo impide.</p><p><a class="o-more" href="/charlas/">Ver charlas y formaciones</a></p></div>
  {contact_form("Sesión práctica para mi club")}
</div></section>'''
    write("servicios", page(h, "/servicios/", body))


def contact():
    url = f"{SITE}/contacto/"
    h = head("Contacto: charlas y proyectos de IA en deporte | Oriol Huguet",
             "Escríbeme para charlas, formaciones o aplicar IA en tu club o marca deportiva. Respuesta en menos de 48 horas laborables.",
             "/contacto/", [crumbs_ld(url, "Contacto"), {"@type": "ContactPage", "@id": url + "#page", "url": url, "inLanguage": "es", "about": {"@id": f"{SITE}/#oriol"}}])
    body = f'''<section class="o-page-hero" style="padding-bottom:clamp(40px,5vw,64px)"><div class="o-wrap">
  <span class="o-eyebrow" data-rv>Contacto</span>
  <h1 data-rv style="--d:80ms">Hablemos</h1>
  <p class="o-lead" data-rv style="--d:160ms">Para charlas, formaciones o aplicar IA en tu club o marca deportiva. Te respondo en un máximo de 48 horas laborables.</p>
</div></section>
<section class="o-sec" style="padding-top:0" aria-label="Formulario de contacto"><div class="o-wrap o-split">
  {contact_form()}
  <div class="o-sec-head" style="align-content:start">
    <ul class="o-list">
      <li><span><b>Email</b><br><a class="o-link" href="mailto:{EMAIL}">{EMAIL}</a></span></li>
      <li><span><b>LinkedIn</b><br><a class="o-link" href="{LINKEDIN}" target="_blank" rel="noopener">Oriol Huguet</a></span></li>
      <li><span><b>Instagram</b><br><a class="o-link" href="{INSTAGRAM}" target="_blank" rel="noopener">@byoriolhuguet</a></span></li>
      <li><span><b>¿Prefieres hablar ya?</b><br><a class="o-link" href="/reservar/">Reserva 1 hora conmigo</a></span></li>
    </ul>
  </div>
</div></section>'''
    write("contacto", page(h, "/contacto/", body))


LLMS_HEAD = f'''# Oriol Huguet

> {PROMISE}. Head of Marketing en Play Balor, Business Development Specialist en Recomed, formador y ponente de IA aplicada al deporte. Barcelona.

## Quién es
- Oriol Huguet, de Barcelona. Ayuda a clubes y marcas deportivas a captar, vender y operar mejor con inteligencia artificial, sin necesidad de equipos enormes.
- Ahora: Head of Marketing en Play Balor (desde diciembre de 2026) y Business Development Specialist en Recomed (desde diciembre de 2026). Formador y ponente de IA aplicada al deporte.
- Profesor invitado en Founderz: masterclass «La IA en la gestión deportiva» ante más de 200 asistentes. Charla presencial en el CE Laietà (diciembre de 2026).
- Idiomas: castellano y catalán nativos, inglés C1. Licencia UEFA C.

## Para clubes, federaciones y organizadores
- Charlas y formaciones: {SITE}/charlas/
- Servicios para clubes y marcas: {SITE}/servicios/
- Contacto: {SITE}/contacto/ · {EMAIL}
- Reunión de 1 hora (gratis): {SITE}/reservar/

## Temas de charla
- IA aplicada a clubes deportivos
- Captación de socios con IA
- Automatización para equipos pequeños
- Contenido y CRM con IA
- Transformación digital con IA en el deporte

## Servicios
- Auditoría de procesos y oportunidades de IA
- Sistema de captación de socios y escuelas deportivas
- Automatización de contenido, CRM y seguimiento comercial (Claude, HubSpot)
- Formación interna del equipo

## Experiencia
- Dic 2026–hoy · Head of Marketing · Play Balor
- Dic 2026–hoy · Business Development Specialist · Recomed
- 2026 · Profesor invitado (IA) · Founderz
- 2025–nov 2026 · Director de Account Managers y Client Success Manager · Spread It (más de 15 proyectos a la vez: Forty Love, Ron Cihuatán, Café El Salvador)
- 2024–jul 2026 · Director de Marketing Digital · AR Stars Academy (más de 100 clientes captados)
- 2025–abr 2026 · Marketing digital y e-commerce · Cobaltax
- 2024–2025 · Social media y creador de contenido · Terrassa FC (más de 100.000 visualizaciones)
- 2020–2025 · Entrenador de fútbol formativo · Jabac i Terrassa, Lleida Esportiu
- 2019–2022 · Redactor · OneFootball (Diario UF): 100 artículos, más de 50.000 visitas

## Formación
- MBA in Sports Management · Universitat de Barcelona (en curso)
- Máster en IA aplicada al deporte · Founderz (2026)
- Grado en Marketing y Comunicación Digital · Euncet Business School (2022–2026)

## Más
- Sobre mí: {SITE}/sobre-mi/
- CV: {SITE}/cv/ (PDF: {SITE}/cv/oriol-huguet-cv.pdf)
- Newsletter Punto Muerto (IA aplicada al deporte, cada domingo): {SITE}/newsletter/
- LinkedIn: {LINKEDIN}
- Instagram: {INSTAGRAM}
'''


def main():
    home()
    about()
    talks()
    services()
    contact()
    llms = ROOT / "llms.txt"
    rest = llms.read_text().split("\n## Blog\n", 1)
    llms.write_text(LLMS_HEAD + ("\n## Blog\n" + rest[1] if len(rest) == 2 else ""))
    print("inicio, sobre mí, charlas, servicios, contacto y llms.txt generados")


if __name__ == "__main__":
    main()
