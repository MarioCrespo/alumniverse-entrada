// Bocadillos que salen de los paseantes con mensajes recientes de la red (inventados). Claude, 27/11/2026.
export const MENSAJES = [
  ['Cafetería', '¿Alguien tiene los apuntes de Fonética del martes?'],
  ['Biblioteca', 'He subido un resumen de Sintaxis, capítulos 3 y 4'],
  ['Erasmus', 'Busco piso en Bolonia para febrero'],
  ['El patio', '¡12 puntos en la palabra del día!'],
  ['Aula magna', 'Hoy a las 18 h: charla sobre lenguas de signos'],
  ['Empleo', 'Prácticas de corrección en una editorial de Cádiz'],
  ['El taller', 'Nueva pregunta: ¿qué asignatura te sorprendió más?'],
  ['Proyectos y TFG', '¿Alguien hace el TFG de análisis del discurso?'],
];

// f: la facultad; capa: elemento posicionado encima del lienzo; zona(x, y): si un punto vale para mostrar el bocadillo
export function iniciarBurbujas(f, capa, { zona = () => true, cada = 3800, dura = 6500, max = 2 } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vivas = []; let k = 0;
  function nueva() {
    if (document.hidden || vivas.length >= max) return;
    const n = f.paseantes(); if (!n) return;
    const lejos = p => vivas.every(v => { const q = f.cabeza(v.i); return !q || Math.abs(q.x - p.x) > 220 || Math.abs(q.y - p.y) > 95; });
    const libres = [...Array(n).keys()].filter(i => !vivas.some(v => v.i === i) && (() => { const p = f.cabeza(i); return p && p.ok && zona(p.x, p.y) && lejos(p); })());
    if (!libres.length) return;
    const i = libres[Math.floor(Math.random() * libres.length)], [sitio, texto] = MENSAJES[k++ % MENSAJES.length];
    const a = document.createElement('a'); a.className = 'burbuja'; a.href = '#';
    a.innerHTML = '<small></small><span></span>'; a.querySelector('small').textContent = sitio; a.querySelector('span').textContent = texto;
    capa.appendChild(a); const v = { i, a, nace: performance.now() }; vivas.push(v);
    requestAnimationFrame(() => a.classList.add('ver'));
    setTimeout(() => { a.classList.remove('ver'); setTimeout(() => { a.remove(); vivas.splice(vivas.indexOf(v), 1); }, 600); }, dura);
  }
  function seguir() {
    const W = capa.clientWidth || innerWidth, m = 112;
    for (const v of vivas) { const p = f.cabeza(v.i); if (!p) continue; const x = Math.max(m, Math.min(W - m, p.x)); v.a.style.transform = `translate(${x}px, ${p.y}px) translate(-50%, -100%)`; }
  }
  setTimeout(nueva, 900); setInterval(nueva, reduced ? cada * 2 : cada);
  return { seguir };
}

export const CSS_BURBUJAS = `.capa-burbujas{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.burbuja{position:absolute;left:0;top:0;pointer-events:auto;text-decoration:none;max-width:210px;background:rgba(255,255,255,.94);color:#24213a;border-radius:14px 14px 14px 4px;padding:7px 11px 8px;font-size:12.5px;line-height:1.35;box-shadow:0 8px 22px -8px rgba(40,40,60,.35);opacity:0;transition:opacity .5s, margin .5s;margin-top:8px;will-change:transform}
.burbuja.ver{opacity:1;margin-top:-6px}
.burbuja small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#c46a2c}
.burbuja:hover{background:#fff}`;
