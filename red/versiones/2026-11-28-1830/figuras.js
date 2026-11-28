// Figuras y aspectos del campus. Pieza independiente del motor: el campus y el «encuentro» la usan igual.
// Una pieza de aspecto es DATOS (cartuchos/aspectos.json): una lista de formas simples. Añadir una pieza no exige programar.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export const HUECOS_ASPECTO = ['pelo', 'cabeza', 'cara', 'cuello', 'espalda', 'rama'];
export const PIELES = ['#f6dcc6', '#efc9a4', '#d9a57c', '#b07a52', '#7d5236'];
export const ASPECTO_BASE = { ropa: '#ff8a6b', piel: '#efc9a4', colorPelo: '#4a3426', acento: '#5b7fbf', pelo: 'corto', cabeza: null, cara: null, cuello: null, espalda: 'mochila', rama: null };
const FORMAS = ['bola', 'caja', 'cil', 'cono', 'aro'];
const TOKENS = ['ropa', 'pelo', 'piel', 'acento', 'oscuro', 'claro'];
const HEX = /^#[0-9a-f]{6}$/i;

// Molde «pieza de aspecto»: lo que se comprueba antes de aceptarla. Si falla, la pieza se ignora y el resto sigue.
export function validarPieza(p) {
  const e = [];
  if (!p || typeof p !== 'object') return ['no es una pieza'];
  if (!/^[a-zñ0-9-]{2,30}$/.test(p.id || '')) e.push('id no válido');
  if (!p.nombre) e.push('falta el nombre');
  if (!HUECOS_ASPECTO.includes(p.hueco)) e.push(`hueco «${p.hueco}» desconocido`);
  if (!p.gana || !['libre', 'nivel', 'puntos', 'rama', 'temporada', 'egresado'].includes(p.gana.tipo)) e.push('falta cómo se gana');
  if (!Array.isArray(p.formas) || !p.formas.length) e.push('no tiene formas');
  else if (p.formas.length > 12) e.push('más de 12 formas (pesa demasiado)');
  else p.formas.forEach((f, i) => {
    if (!FORMAS.includes(f.f)) e.push(`forma ${i + 1}: tipo «${f.f}» desconocido`);
    if (!Array.isArray(f.p) || f.p.length !== 3 || f.p.some(v => typeof v !== 'number') || Math.abs(f.p[0]) > .8 || Math.abs(f.p[2]) > .8 || f.p[1] < -.1 || f.p[1] > 1.6) e.push(`forma ${i + 1}: se sale de la figura`);
    if (!Array.isArray(f.s) || f.s.some(v => typeof v !== 'number' || v <= 0 || v > .7)) e.push(`forma ${i + 1}: tamaño fuera de límites`);
    if (!(TOKENS.includes(f.c) || HEX.test(f.c || ''))) e.push(`forma ${i + 1}: color no válido`);
  });
  return [...new Set(e)];
}

const cacheMat = new Map();
function mat(c) { if (!cacheMat.has(c)) cacheMat.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .85 })); return cacheMat.get(c); }
const cacheGeo = new Map();
function geo(f, s) {
  const k = f + s.join(',');
  if (!cacheGeo.has(k)) cacheGeo.set(k,
    f === 'bola' ? new THREE.IcosahedronGeometry(1, 1) :
    f === 'caja' ? new THREE.BoxGeometry(s[0], s[1], s[2]) :
    f === 'cil' ? new THREE.CylinderGeometry(s[0], s[1] ?? s[0], s[2] ?? .2, 10) :
    f === 'cono' ? new THREE.ConeGeometry(s[0], s[1] ?? .2, 10) :
    new THREE.TorusGeometry(s[0], s[1] ?? .03, 6, 18));
  return cacheGeo.get(k);
}
function color(c, a) { return c === 'ropa' ? a.ropa : c === 'pelo' ? a.colorPelo : c === 'piel' ? a.piel : c === 'acento' ? a.acento : c === 'oscuro' ? '#2b2838' : c === 'claro' ? '#fbf8f2' : c; }
function forma(g, f, a, sombras) {
  const m = new THREE.Mesh(geo(f.f, f.s), mat(color(f.c, a)));
  m.position.set(f.p[0], f.p[1], f.p[2]);
  if (f.f === 'bola') m.scale.set(f.s[0], f.s[1] ?? f.s[0], f.s[2] ?? f.s[0]);
  if (f.r) m.rotation.set(f.r[0] || 0, f.r[1] || 0, f.r[2] || 0);
  m.castShadow = sombras; g.add(m); return m;
}

// Construye una figura. «catalogo» es un Map id → pieza válida. Devuelve un grupo con brazos que se pueden mover.
export function figura(aspecto, catalogo, { sombras = true } = {}) {
  const a = { ...ASPECTO_BASE, ...(aspecto || {}) };
  const g = new THREE.Group();
  const f = (x) => forma(g, x, a, sombras);
  // Cuerpo base (código): piernas, torso, cabeza, ojos y brazos
  f({ f: 'cil', p: [-.09, .14, 0], s: [.075, .07, .28], c: 'oscuro' }); f({ f: 'cil', p: [.09, .14, 0], s: [.075, .07, .28], c: 'oscuro' });
  f({ f: 'cil', p: [0, .52, 0], s: [.2, .27, .5], c: 'ropa' });
  f({ f: 'bola', p: [0, 1.0, 0], s: [.25], c: 'piel' });
  f({ f: 'bola', p: [-.085, 1.02, .215], s: [.032], c: 'oscuro' }); f({ f: 'bola', p: [.085, 1.02, .215], s: [.032], c: 'oscuro' });
  const brazos = [-1, 1].map(l => { const h = new THREE.Group(); h.position.set(.25 * l, .74, 0); g.add(h); const b = forma(h, { f: 'cil', p: [0, -.19, 0], s: [.06, .055, .38], c: 'ropa' }, a, sombras); forma(h, { f: 'bola', p: [0, -.4, 0], s: [.06], c: 'piel' }, a, sombras); h.rotation.z = .12 * l; return h; });
  g.userData.brazos = brazos;
  // Piezas elegidas (datos)
  for (const hueco of HUECOS_ASPECTO) { const p = a[hueco] && catalogo && catalogo.get(a[hueco]); if (p && p.hueco === hueco) p.formas.forEach(f); }
  return g;
}

// Una pieza de rama se ve en el aspecto de cualquiera: qué lingüística hace esa persona (para tener de qué hablar)
export function ramaDe(aspecto, catalogo) { const p = aspecto && aspecto.rama && catalogo && catalogo.get(aspecto.rama); return p ? p : null; }

// ---- Escena pequeña con una o dos figuras en grande: el encuentro, el probador ----
export function escena(canvas, { fondo = '#e9f1ec' } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight('#fff6e6', '#9fb39a', 1.5)); const sol = new THREE.DirectionalLight('#ffe2b8', 2.2); sol.position.set(2, 4, 3); sc.add(sol);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshStandardMaterial({ color: fondo, roughness: 1 })); suelo.rotation.x = -Math.PI / 2; sc.add(suelo);
  const cam = new THREE.PerspectiveCamera(30, 2, .1, 50);
  let figs = [], t0 = performance.now(), vivo = true, saludo = -1, giro = 0, objetos = [];
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tam() { const w = canvas.clientWidth || 300, h = canvas.clientHeight || 160; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function poner(lista, catalogo) {
    figs.forEach(x => sc.remove(x)); figs = lista.map((asp, i) => { const fg = figura(asp, catalogo, { sombras: false }); sc.add(fg); return fg; });
    if (figs.length === 2) { figs[0].position.set(-.62, 0, 0); figs[0].rotation.y = .9; figs[1].position.set(.62, 0, 0); figs[1].rotation.y = -.9; cam.position.set(0, 1.0, 3.25); cam.lookAt(0, .66, 0); }
    else if (figs.length === 1) { figs[0].position.set(0, 0, 0); figs[0].rotation.y = .35; cam.position.set(0, 1.0, 3.2); cam.lookAt(0, .7, 0); }
    tam();
  }
  function bucle() {
    if (!vivo) return;
    if (!canvas.isConnected) { vivo = false; removeEventListener('resize', tam); r.dispose(); return; } // el panel se cerró: se libera solo
    requestAnimationFrame(bucle);
    const t = (performance.now() - t0) / 1000;
    figs.forEach((fg, i) => { if (!reducido) fg.position.y = Math.abs(Math.sin(t * 2.2 + i * 1.7)) * .02; const [bi, bd] = fg.userData.brazos; bd.rotation.z = -.12; bi.rotation.z = .12;
      if (saludo === i) { const s = (performance.now() - saludo0) / 1000; if (s < 1.6) bd.rotation.z = -2.4 + Math.sin(s * 14) * .35; else saludo = -1; } });
    if (giro && figs[0]) figs[0].rotation.y += giro * .016;
    objetos.forEach(o => { o.rotation.y += .02; o.position.y = .95 + Math.sin(t * 3) * .05; });
    r.render(sc, cam);
  }
  let saludo0 = 0;
  addEventListener('resize', tam); bucle();
  return {
    poner,
    saludar(i = 0) { saludo = i; saludo0 = performance.now(); },
    girar(v) { giro = v; },
    regalo(c = '#f2a7a3') { const g = new THREE.Group(); const m = (col) => new THREE.MeshStandardMaterial({ color: col, flatShading: true }); const b = new THREE.Mesh(new THREE.BoxGeometry(.26, .22, .26), m(c)); const c1 = new THREE.Mesh(new THREE.BoxGeometry(.28, .05, .06), m('#fbf8f2')); c1.position.y = .02; const c2 = c1.clone(); c2.rotation.y = Math.PI / 2; g.add(b, c1, c2); g.position.set(0, .95, 0); sc.add(g); objetos.push(g); setTimeout(() => { sc.remove(g); objetos = objetos.filter(x => x !== g); }, 2600); },
    destruir() { vivo = false; removeEventListener('resize', tam); r.dispose(); },
  };
}
