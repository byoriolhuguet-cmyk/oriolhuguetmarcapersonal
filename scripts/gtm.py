"""Google Tag Manager (GTM-MXG93HH9) y Google Analytics 4 (G-SJ781QJ5T6) con aviso de cookies.

GTM (y con él Google Analytics) solo se carga si la persona acepta las cookies de analítica.
La elección se guarda en localStorage ("oh-consent": "granted" | "denied") y se puede cambiar
con cualquier elemento que tenga el atributo data-cookies (enlace «Cookies» del pie).
"""
GTM_ID = "GTM-MXG93HH9"
GA_ID = "G-SJ781QJ5T6"  # Google Analytics 4 (flujo «oriol huguet»), se carga directo con gtag.js

_JS = r"""
(function(){
var K='oh-consent',ID='%s',GA='%s',w=window,d=document,loaded=0;
w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){dataLayer.push(arguments);};
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function set(v){try{localStorage.setItem(K,v)}catch(e){}}
function load(){if(loaded)return;loaded=1;gtag('consent','update',{analytics_storage:'granted'});gtag('js',new Date());
dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var j=d.createElement('script');j.async=true;
j.src='https://www.googletagmanager.com/gtm.js?id='+ID;d.head.appendChild(j);var a=d.createElement('script');a.async=true;a.src='https://www.googletagmanager.com/gtag/js?id='+GA;d.head.appendChild(a);gtag('config',GA);}
function clear(){var h=location.hostname.replace(/^www\./,'');d.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();
if(/^_ga|^_gid|^_gat/.test(n)){['',';domain=.'+h,';domain='+location.hostname].forEach(function(x){d.cookie=n+'=;Max-Age=0;path=/'+x})}})}
var css='.ck{position:fixed;z-index:9990;left:16px;right:16px;bottom:16px;max-width:440px;padding:20px 22px;border-radius:18px;background:#00215e;color:#f3f5fa;'+
'font:400 15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 24px 60px -20px rgba(0,14,43,.55);opacity:0;transform:translateY(12px);transition:opacity .4s,transform .4s}'+
'.ck.on{opacity:1;transform:none}.ck b{display:block;font-size:16px;margin-bottom:6px;color:#fff}.ck p{margin:0 0 14px}.ck a{color:#ffc72c}'+
'.ck-b{display:flex;gap:10px;flex-wrap:wrap}.ck button{flex:1 1 120px;min-height:44px;padding:10px 16px;border-radius:999px;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer;border:1px solid rgba(243,245,250,.5);background:transparent;color:#fff}'+
'.ck button.ck-y{background:#ffc72c;border-color:#ffc72c;color:#00215e}.ck button:focus-visible{outline:3px solid #ffc72c;outline-offset:2px}'+
'@media (prefers-reduced-motion:reduce){.ck{transition:none}}@media (min-width:600px){.ck{left:24px;right:auto;bottom:24px}}';
function show(){if(d.querySelector('.ck'))return;var s=d.createElement('style');s.textContent=css;d.head.appendChild(s);
var b=d.createElement('div');b.className='ck';b.setAttribute('role','dialog');b.setAttribute('aria-live','polite');b.setAttribute('aria-label','Aviso de cookies');
b.innerHTML='<b>¿Aceptas las cookies de analítica?</b><p>Uso Google Analytics para saber qué páginas se leen y mejorar la web. Solo se activan si aceptas. <a href="/privacidad/#analitica">Más información</a></p>'+
'<div class="ck-b"><button type="button" class="ck-n">Rechazar</button><button type="button" class="ck-y">Aceptar</button></div>';
d.body.appendChild(b);requestAnimationFrame(function(){b.classList.add('on')});
b.querySelector('.ck-y').onclick=function(){set('granted');load();b.remove()};
b.querySelector('.ck-n').onclick=function(){set('denied');clear();b.remove();if(loaded)location.reload()};}
var v=get();if(v==='granted')load();
function ready(){if(!v)show();d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cookies]');if(t){e.preventDefault();show()}});}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
})();
""" % (GTM_ID, GA_ID)

GTM_HEAD = ("<!-- Google Tag Manager -->\n<script>" + " ".join(l.strip() for l in _JS.strip().splitlines()) +
            "</script>\n<!-- End Google Tag Manager -->")
