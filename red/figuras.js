// Figuras y aspectos del campus (versión 2, 28/11: muñeco nuevo, cara con detalle, ropa por partes y cosas de la Facultad).
// Pieza independiente del motor: el campus, el encuentro y el probador la usan igual.
// Una pieza de aspecto es DATOS (cartuchos/aspectos.json): formas simples con posición, tamaño y color. Añadir una pieza no exige programar.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Huecos: dónde va cada pieza. Una pieza por hueco.
export const HUECOS_ASPECTO = ['pelo', 'ojos', 'cejas', 'boca', 'arriba', 'abajo', 'pies', 'cabeza', 'cara', 'cuello', 'espalda', 'mano', 'brazo', 'rama'];
export const PIELES = ['#f8dcc8', '#efc6a2', '#d9a57c', '#b07a52', '#7d5236', '#5a3a26'];
export const ASPECTO_BASE = {
  piel: '#efc6a2', colorPelo: '#4a3426', colorOjos: '#2b2838', ropa: '#ff8a6b', pantalon: '#4f6d8f', zapatos: '#fbf8f2', acento: '#5b7fbf',
  pelo: 'corto', ojos: 'redondos', cejas: 'finas', boca: 'sonrisa', arriba: 'camiseta', abajo: 'vaqueros', pies: 'deportivas',
  cabeza: null, cara: null, cuello: null, espalda: 'mochila', mano: null, brazo: null, rama: null,
};
const FORMAS = ['bola', 'caja', 'cil', 'cono', 'aro', 'capsula', 'arco'];
const TOKENS = ['ropa', 'pantalon', 'zapatos', 'pelo', 'piel', 'ojos', 'acento', 'oscuro', 'claro', 'mejillas'];
const HEX = /^#[0-9a-f]{6}$/i;

// Molde «pieza de aspecto»: lo que se comprueba antes de aceptarla. Si falla, la pieza se ignora y el resto sigue.
export function validarPieza(p) {
  const e = [];
  if (!p || typeof p !== 'object') return ['no es una pieza'];
  if (!/^[a-zñ0-9-]{2,30}$/.test(p.id || '')) e.push('id no válido');
  if (!p.nombre) e.push('falta el nombre');
  if (!HUECOS_ASPECTO.includes(p.hueco)) e.push(`hueco «${p.hueco}» desconocido`);
  if (!p.gana || !['libre', 'nivel', 'puntos', 'reto', 'temporada', 'egresado', 'rama'].includes(p.gana.tipo)) e.push('falta cómo se gana');
  if (!Array.isArray(p.formas) || !p.formas.length) e.push('no tiene formas');
  else if (p.formas.length > 16) e.push('más de 16 formas (pesa demasiado)');
  else p.formas.forEach((f, i) => {
    if (!FORMAS.includes(f.f)) e.push(`forma ${i + 1}: tipo «${f.f}» desconocido`);
    if (!Array.isArray(f.p) || f.p.length !== 3 || f.p.some(v => typeof v !== 'number') || Math.abs(f.p[0]) > .8 || Math.abs(f.p[2]) > .8 || f.p[1] < -.1 || f.p[1] > 1.7) e.push(`forma ${i + 1}: se sale de la figura`);
    if (!Array.isArray(f.s) || f.s.some(v => typeof v !== 'number' || v <= 0 || v > 7)) e.push(`forma ${i + 1}: tamaño no válido`);
    else if (f.s.slice(0, f.f === 'arco' ? 2 : 3).some(v => v > .7)) e.push(`forma ${i + 1}: tamaño fuera de límites`);
    if (!(TOKENS.includes(f.c) || HEX.test(f.c || ''))) e.push(`forma ${i + 1}: color no válido`);
  });
  return [...new Set(e)];
}

// Materiales suaves (no facetados): el muñeco se ve redondo y amable
const cacheMat = new Map();
function mat(c, brillo) { const k = c + (brillo ? '*' : ''); if (!cacheMat.has(k)) cacheMat.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: brillo ? .25 : .72, metalness: 0 })); return cacheMat.get(k); }
const cacheGeo = new Map();
function geo(f, s) {
  const k = f + s.join(',');
  if (!cacheGeo.has(k)) cacheGeo.set(k,
    f === 'bola' ? new THREE.SphereGeometry(1, 20, 14) :
    f === 'caja' ? new THREE.BoxGeometry(s[0], s[1], s[2]) :
    f === 'cil' ? new THREE.CylinderGeometry(s[0], s[1] ?? s[0], s[2] ?? .2, 18) :
    f === 'cono' ? new THREE.ConeGeometry(s[0], s[1] ?? .2, 18) :
    f === 'capsula' ? new THREE.CapsuleGeometry(s[0], s[1] ?? .1, 6, 14) :
    f === 'arco' ? new THREE.TorusGeometry(s[0], s[1] ?? .02, 8, 16, s[2] ?? Math.PI) :
    new THREE.TorusGeometry(s[0], s[1] ?? .03, 10, 24));
  return cacheGeo.get(k);
}
function color(c, a) { return { ropa: a.ropa, pantalon: a.pantalon, zapatos: a.zapatos, pelo: a.colorPelo, piel: a.piel, ojos: a.colorOjos, acento: a.acento, oscuro: '#2b2838', claro: '#fbf8f2', mejillas: '#f4a3a0' }[c] || c; }
function forma(g, f, a, sombras) {
  const m = new THREE.Mesh(geo(f.f, f.s), mat(color(f.c, a), f.brillo));
  m.position.set(f.p[0], f.p[1], f.p[2]);
  if (f.f === 'bola') m.scale.set(f.s[0], f.s[1] ?? f.s[0], f.s[2] ?? f.s[0]);
  if (f.r) m.rotation.set(f.r[0] || 0, f.r[1] || 0, f.r[2] || 0);
  m.castShadow = sombras; g.add(m); return m;
}

// Construye una figura. «catalogo» es un Map id → pieza válida. Devuelve un grupo con brazos que se pueden mover.
// Proporciones de muñeco: cabeza grande (radio 0,3 a 0,93 de altura), cuerpo pequeño.
export function figura(aspecto, catalogo, { sombras = true } = {}) {
  const a = { ...ASPECTO_BASE, ...(aspecto || {}) };
  const g = new THREE.Group();
  const f = x => forma(g, x, a, sombras);
  const tiene = h => { const p = a[h] && catalogo && catalogo.get(a[h]); return p && p.hueco === h ? p : null; };
  // Pies y piernas (los zapatos base se ven si no hay pieza de pies)
  if (!tiene('pies')) { f({ f: 'capsula', p: [-.075, .05, .03], s: [.05, .07], c: 'zapatos', r: [1.5708, 0, 0] }); f({ f: 'capsula', p: [.075, .05, .03], s: [.05, .07], c: 'zapatos', r: [1.5708, 0, 0] }); }
  f({ f: 'capsula', p: [-.072, .19, 0], s: [.062, .14], c: 'pantalon' }); f({ f: 'capsula', p: [.072, .19, 0], s: [.062, .14], c: 'pantalon' });
  f({ f: 'cil', p: [0, .31, 0], s: [.145, .155, .1], c: 'pantalon' });
  // Tronco y cuello
  const tronco = f({ f: 'capsula', p: [0, .46, 0], s: [.155, .15], c: 'ropa' }); tronco.scale.set(1, 1, .86);
  f({ f: 'cil', p: [0, .62, 0], s: [.055, .055, .08], c: 'piel' });
  // Cabeza, orejas, nariz y mejillas
  f({ f: 'bola', p: [0, .93, 0], s: [.3, .29, .28], c: 'piel' });
  f({ f: 'bola', p: [-.29, .93, 0], s: [.05, .065, .04], c: 'piel' }); f({ f: 'bola', p: [.29, .93, 0], s: [.05, .065, .04], c: 'piel' });
  f({ f: 'bola', p: [0, .9, .275], s: [.028, .024, .02], c: 'piel' });
  f({ f: 'bola', p: [-.165, .865, .232], s: [.045, .03, .015], c: 'mejillas' }); f({ f: 'bola', p: [.165, .865, .232], s: [.045, .03, .015], c: 'mejillas' });
  // Brazos (con mano) que se pueden mover
  const brazos = [-1, 1].map(l => { const h = new THREE.Group(); h.position.set(.19 * l, .57, 0); g.add(h); forma(h, { f: 'capsula', p: [0, -.12, 0], s: [.045, .16], c: 'ropa' }, a, sombras); forma(h, { f: 'bola', p: [0, -.25, 0], s: [.05], c: 'piel' }, a, sombras); h.rotation.z = .16 * l; return h; });
  g.userData.brazos = brazos;
  // Piezas elegidas (datos). Lo de la mano va con el brazo derecho; lo de debajo del brazo, con el izquierdo (así se mueven con él).
  for (const hueco of HUECOS_ASPECTO) {
    const p = tiene(hueco); if (!p) continue;
    if (hueco === 'mano') p.formas.forEach(x => forma(brazos[1], { ...x, p: [x.p[0] - .19, x.p[1] - .57, x.p[2]] }, a, sombras));
    else if (hueco === 'brazo') p.formas.forEach(x => forma(brazos[0], { ...x, p: [x.p[0] + .19, x.p[1] - .57, x.p[2]] }, a, sombras));
    else p.formas.forEach(f);
  }
  return g;
}

// ---- Escena pequeña con una o dos figuras en grande: el encuentro, el probador ----
export function escena(canvas, { fondo = '#e9f1ec' } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight('#fff8ee', '#a9b9a4', 1.6)); const sol = new THREE.DirectionalLight('#fff0dc', 2.0); sol.position.set(2, 4, 4); sc.add(sol);
  const rel = new THREE.DirectionalLight('#cfe3ff', .7); rel.position.set(-3, 2, -2); sc.add(rel);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshStandardMaterial({ color: fondo, roughness: 1 })); suelo.rotation.x = -Math.PI / 2; sc.add(suelo);
  const cam = new THREE.PerspectiveCamera(30, 2, .1, 50);
  let figs = [], t0 = performance.now(), vivo = true, saludo = -1, saludo0 = 0, giro = 0, objetos = [], vista = 'cuerpo';
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tam() { const w = canvas.clientWidth || 300, h = canvas.clientHeight || 160; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function encuadre() {
    if (figs.length === 2) { cam.position.set(0, .92, 2.85); cam.lookAt(0, .68, 0); }
    else if (vista === 'cara') { cam.position.set(0, 1.05, 2.15); cam.lookAt(0, .92, 0); }
    else { cam.position.set(0, .92, 2.75); cam.lookAt(0, .7, 0); }
  }
  function poner(lista, catalogo) {
    figs.forEach(x => sc.remove(x)); figs = lista.map(asp => { const fg = figura(asp, catalogo, { sombras: false }); sc.add(fg); return fg; });
    if (figs.length === 2) { figs[0].position.set(-.55, 0, 0); figs[0].rotation.y = .75; figs[1].position.set(.55, 0, 0); figs[1].rotation.y = -.75; }
    else if (figs.length === 1) { figs[0].position.set(0, 0, 0); figs[0].rotation.y = .3; }
    encuadre(); tam();
  }
  function bucle() {
    if (!vivo) return;
    if (!canvas.isConnected) { vivo = false; removeEventListener('resize', tam); r.dispose(); return; } // el panel se cerró: se libera solo
    requestAnimationFrame(bucle);
    const t = (performance.now() - t0) / 1000;
    figs.forEach((fg, i) => { if (!reducido) fg.position.y = Math.abs(Math.sin(t * 2.2 + i * 1.7)) * .015;
      const [bi, bd] = fg.userData.brazos; bd.rotation.z = -.16; bi.rotation.z = .16;
      if (saludo === i) { const s = (performance.now() - saludo0) / 1000; if (s < 1.6) bd.rotation.z = -2.5 + Math.sin(s * 14) * .35; else saludo = -1; } });
    if (giro && figs[0]) figs[0].rotation.y += giro * .016;
    objetos.forEach(o => { o.rotation.y += .02; o.position.y = .85 + Math.sin(t * 3) * .05; });
    r.render(sc, cam);
  }
  addEventListener('resize', tam); bucle();
  return {
    poner,
    vista(v) { vista = v; encuadre(); },
    saludar(i = 0) { saludo = i; saludo0 = performance.now(); },
    girar(v) { giro = v; },
    regalo(c = '#f2a7a3') { const g = new THREE.Group(); const m = col => new THREE.MeshStandardMaterial({ color: col, roughness: .6 }); const b = new THREE.Mesh(new THREE.BoxGeometry(.24, .2, .24), m(c)); const c1 = new THREE.Mesh(new THREE.BoxGeometry(.26, .05, .06), m('#fbf8f2')); c1.position.y = .02; const c2 = c1.clone(); c2.rotation.y = Math.PI / 2; g.add(b, c1, c2); g.position.set(0, .85, 0); sc.add(g); objetos.push(g); setTimeout(() => { sc.remove(g); objetos = objetos.filter(x => x !== g); }, 2600); },
    destruir() { vivo = false; removeEventListener('resize', tam); r.dispose(); },
  };
}
