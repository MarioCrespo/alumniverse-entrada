// «El campus que te lleva» (boceto 10). Three.js 0.160. Claude, 27/11/2026.
// Un campus abierto junto al mar: un edificio por espacio, caminos desde la plaza, un guía sutil.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { figura, PIELES } from './figuras.js';

export const EDIFICIOS = [
  { id: 'patio', name: 'El patio', x: 0, z: 0, r: 7.5, tipo: 'plaza', nuevas: 2 },
  { id: 'conserjeria', name: 'Conserjería', x: 2, z: 20, r: 3.2, tipo: 'caseta', nuevas: 0 },
  { id: 'cafe', name: 'Cafetería', x: -22, z: 9, r: 5, tipo: 'quiosco', nuevas: 5 },
  { id: 'biblio', name: 'Biblioteca', x: -21, z: -17, r: 5, tipo: 'torre', nuevas: 3 },
  { id: 'aula', name: 'Aula magna', x: 3, z: -28, r: 7, tipo: 'anfiteatro', nuevas: 1 },
  { id: 'tfg', name: 'Proyectos y TFG', x: 26, z: -19, r: 4.5, tipo: 'observatorio', nuevas: 1 },
  { id: 'taller', name: 'El taller', x: 27, z: 4, r: 6, tipo: 'nave', nuevas: 2 },
  { id: 'empleo', name: 'Empleo y prácticas', x: 38, z: 26, r: 3.5, tipo: 'faro', nuevas: 1 },
  { id: 'invest', name: 'Investigación', x: -40, z: -3, r: 5, tipo: 'laboratorio', nuevas: 0 },
];
const TORRE = { x: 7, z: -6, r: 1.6 }; // la torre del reloj, con campana
const ROPA = ['#c8b3df', '#b8d9ce', '#b9cde0', '#f2a7a3', '#f4d8a5', '#a9c78a', '#efc1ae'];

export function webglOk() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } }

// Orilla: el campus es tierra dentro de esta curva; fuera, playa y mar
function enTierra(x, z) { return z < 30 - Math.max(0, (x - 30)) * .55 && x > -58 && z > -46 && x < 56; }
function enPlaya(x, z) { return !enTierra(x, z) && enTierra(x - 3, z - 4); }

export function crearCampus(host, o = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#9fd0d8');
  const hemi = new THREE.HemisphereLight('#fff6e6', '#9fb39a', 1.35); scene.add(hemi);
  // Sol bajo y cálido: sombras largas
  const sol = new THREE.DirectionalLight('#ffe2b8', 2.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04;
  scene.add(sol, sol.target);

  const cache = new Map();
  const mat = c => { if (!cache.has(c)) cache.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .92 })); return cache.get(c); };
  const box = (g, x, y, z, sx, sy, sz, c, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const cyl = (g, x, y, z, r1, r2, h, c, s = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const cono = (g, x, y, z, r, h, c, s = 8) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, s), mat(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const bola = (g, x, y, z, r, c) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };

  // ---- Mar, playa y tierra ----
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#7cc3d1', roughness: .35, metalness: .05 }));
  mar.rotation.x = -Math.PI / 2; mar.position.y = -.6; mar.receiveShadow = true; scene.add(mar);
  // Tierra y playa como una rejilla de baldosas: barato y con borde irregular
  const T = 2, tierra = [], playa = [];
  for (let x = -70; x <= 70; x += T) for (let z = -60; z <= 50; z += T) { if (enTierra(x, z)) tierra.push([x, z]); else if (enPlaya(x, z)) playa.push([x, z]); }
  const inst = (lista, h, y, color, varia) => {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(T, h, T), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1 }), lista.length);
    const mm = new THREE.Matrix4(), col = new THREE.Color();
    lista.forEach(([x, z], i) => { mm.makeTranslation(x, y, z); im.setMatrixAt(i, mm); col.set(color).offsetHSL(0, 0, (Math.sin(x * 1.7 + z * 2.3) * .5) * varia); im.setColorAt(i, col); });
    im.receiveShadow = true; scene.add(im); return im;
  };
  inst(tierra, 1, -.5, '#bcd59a', .03); inst(playa, .6, -.6, '#f1dcae', .02);
  // Espuma de la orilla (late despacio)
  const espuma = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .0 }));

  // ---- Caminos desde la plaza ----
  for (const e of EDIFICIOS) {
    if (e.id === 'patio') continue;
    const dx = e.x, dz = e.z, L = Math.hypot(dx, dz) - e.r - 5;
    const a = Math.atan2(dx, dz), cx = Math.sin(a) * (6 + L / 2), cz = Math.cos(a) * (6 + L / 2);
    box(scene, cx, .02, cz, 2.6, .06, L, '#ece3d0', a).castShadow = false;
  }

  // ---- Edificios ----
  const edif = new Map(), pick = [];
  const CREMA = '#f4f1ea', AZUL = '#3f6d8c', MADERA = '#d8b48a', TEJA = '#e9a27c';
  for (const e of EDIFICIOS) {
    const g = new THREE.Group(); g.position.set(e.x, 0, e.z); scene.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(e.r, e.r, .1, 24), new THREE.MeshBasicMaterial({ visible: false })); base.position.y = 1; base.scale.y = 30; base.userData.id = e.id; g.add(base); pick.push(base);
    if (e.tipo === 'plaza') {
      cyl(g, 0, .05, 0, 7, 7, .1, '#ecd29b', 32).castShadow = false;
      cyl(g, 0, .35, 0, 1.8, 2, .6, '#b8d9ce', 16); cyl(g, 0, .9, 0, .25, .25, 1, CREMA, 8); cyl(g, 0, 1.45, 0, .7, .4, .15, '#b8d9ce', 12);
      for (const [x, z] of [[-4.2, -3], [4.2, 3.2], [-3.6, 3.8], [3.8, -3.4]]) { cyl(g, x, 1.6, z, .18, .26, 3.2, '#a78057', 7); for (let i = 0; i < 7; i++) { const t = i * Math.PI * 2 / 7, h = box(g, x + Math.cos(t) * .6, 3.15, z + Math.sin(t) * .6, 1.3, .06, .34, '#a9c78a'); h.rotation.y = -t; h.rotation.z = .35; } }
      // El tablón de la plaza
      box(g, -5.6, 1.1, .2, .16, 1.5, 2.8, '#b77b55'); ROPA.slice(0, 5).forEach((c, i) => box(g, -5.5, .9 + (i % 2) * .4, -.9 + i * .45, .03, .34, .34, c));
      for (const [x, z] of [[2.5, 5.5], [-1, -5.8]]) box(g, x, .35, z, 2, .12, .5, MADERA);
    }
    if (e.tipo === 'caseta') { box(g, 0, 1.1, 0, 3.6, 2.2, 3, CREMA); box(g, 0, 2.35, 0, 4, .3, 3.4, AZUL); box(g, 0, .8, 1.52, 1.4, 1.2, .05, '#9fc0d6'); for (const x of [-4, 4]) { cyl(g, x, 1.3, 2.5, .35, .35, 2.6, CREMA, 8); bola(g, x, 2.8, 2.5, .4, '#f4b37d'); } }
    if (e.tipo === 'quiosco') {
      cyl(g, 0, 1.3, 0, 2.6, 2.6, 2.6, CREMA, 8); const toldo = cono(g, 0, 3.4, 0, 3.6, 1.6, '#f2a7a3', 8); toldo.rotation.y = Math.PI / 8;
      for (let i = 0; i < 4; i++) { const t = i * 1.57 + .5, x = Math.cos(t) * 4.6, z = Math.sin(t) * 4.6 + 1; cyl(g, x, .75, z, .6, .6, .08, MADERA, 12); cyl(g, x, .38, z, .07, .07, .75, '#a78057', 6); cyl(g, x, 1.6, z, .04, .04, 1.7, '#ffffff', 5); cono(g, x, 2.5, z, 1.1, .5, ROPA[i], 8); }
    }
    if (e.tipo === 'torre') {
      for (let i = 0; i < 6; i++) box(g, 0, .7 + i * 1.3, 0, 4 - i * .25, 1.2, 3.2 - i * .2, ROPA[i % ROPA.length], i * .12);
      cono(g, 0, 9.4, 0, 2.2, 1.6, AZUL, 4).rotation.y = Math.PI / 4;
    }
    if (e.tipo === 'anfiteatro') {
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(6.5 - i * 1.3, 6.5 - i * 1.3, .5 + i * .5, 24, 1, false, Math.PI * .5, Math.PI), mat(i % 2 ? CREMA : '#e9e1cf')); m.position.y = (.5 + i * .5) / 2; m.castShadow = m.receiveShadow = true; g.add(m); }
      box(g, 0, 2.2, 4.6, 6, 3.4, .3, '#4f6f5c'); box(g, 0, 4, 4.6, 6.4, .3, .5, AZUL);
    }
    if (e.tipo === 'observatorio') {
      cyl(g, 0, 1.4, 0, 3, 3.2, 2.8, CREMA, 12); const cup = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#b9cde0')); cup.position.y = 2.8; cup.castShadow = true; g.add(cup);
      box(g, .6, 4.2, 0, .6, .6, 2.6, AZUL, .6);
    }
    if (e.tipo === 'nave') {
      box(g, 0, 1.6, 0, 9, 3.2, 6, CREMA);
      for (let i = 0; i < 4; i++) { const d = box(g, -3.4 + i * 2.25, 3.7, 0, 2.2, 1.2, 6.1, i % 2 ? '#f4b37d' : TEJA); d.rotation.z = .5; }
      cyl(g, 5.6, 3.5, -2, .2, .2, 7, '#f4d8a5', 6); box(g, 4, 6.9, -2, 4, .3, .3, '#f4d8a5'); box(g, 2.4, 6.2, -2, .1, 1.2, .1, '#5d5a72'); box(g, 2.4, 5.4, -2, .8, .5, .8, '#b8d9ce');
    }
    if (e.tipo === 'faro') {
      for (let i = 0; i < 5; i++) cyl(g, 0, .7 + i * 1.3, 0, 1.5 - i * .15, 1.6 - i * .15, 1.3, i % 2 ? '#e2553f' : '#ffffff', 12);
      cyl(g, 0, 7.4, 0, .9, .9, 1, '#fff3c4', 10); cono(g, 0, 8.4, 0, 1.2, 1, AZUL, 10);
      box(g, -4, .3, 3, 3, .3, 1.6, MADERA);
    }
    if (e.tipo === 'laboratorio') {
      box(g, 0, 1.3, 0, 7, 2.6, 4.4, CREMA); box(g, 0, 2.75, 0, 7.4, .3, 4.8, '#a9c78a');
      for (let i = 0; i < 5; i++) box(g, -2.8 + i * 1.4, 1.5, 2.22, .9, 1, .05, '#9fc0d6');
      cyl(g, 2.5, 3.8, -1, .08, .08, 2, '#5d5a72', 5); bola(g, 2.5, 4.9, -1, .35, '#f2a7a3');
    }
    // Faro del guía: una columna de luz y un anillo, ocultos hasta que hacen falta
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(e.r * .55, e.r * .9, 26, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd39a', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    haz.position.y = 13; g.add(haz);
    const anillo = new THREE.Mesh(new THREE.RingGeometry(e.r + .4, e.r + 1, 48), new THREE.MeshBasicMaterial({ color: '#ffc58f', transparent: true, opacity: 0, depthWrite: false }));
    anillo.rotation.x = -Math.PI / 2; anillo.position.y = .12; g.add(anillo);
    edif.set(e.id, { e, g, haz, anillo, luz: 0, objetivo: 0 });
  }
  // La torre del reloj (campana)
  { const g = new THREE.Group(); g.position.set(TORRE.x, 0, TORRE.z); scene.add(g); box(g, 0, 3, 0, 2, 6, 2, CREMA); box(g, 0, 6.6, 0, 2.3, 1.2, 2.3, AZUL); cono(g, 0, 8, 0, 1.7, 1.8, TEJA, 4).rotation.y = Math.PI / 4; cyl(g, 0, 4.8, 1.02, .55, .55, .06, '#ffffff', 16).rotation.x = Math.PI / 2; }

  // ---- Árboles (instanciados) ----
  const arboles = [];
  const libre = (x, z) => enTierra(x, z) && EDIFICIOS.every(e => Math.hypot(x - e.x, z - e.z) > e.r + 3.5) && Math.hypot(x - TORRE.x, z - TORRE.z) > 4 &&
    EDIFICIOS.every(e => { if (e.id === 'patio') return true; const L = Math.hypot(e.x, e.z), t = Math.max(0, Math.min(1, (x * e.x + z * e.z) / (L * L))); return Math.hypot(x - e.x * t, z - e.z * t) > 3; });
  let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900 && arboles.length < 150; i++) { const x = azar() * 116 - 58, z = azar() * 80 - 46; if (libre(x, z)) arboles.push([x, z, .7 + azar() * .7, azar()]); }
  {
    const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .26, 1.4, 6), mat('#a78057'), arboles.length);
    const co = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: .9 }), arboles.length);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), VERDES = ['#a9c78a', '#9cc07f', '#b7d29b', '#f4b37d', '#f2a7a3'];
    arboles.forEach(([x, z, s, k], i) => { mm.compose(new THREE.Vector3(x, .7 * s, z), q, new THREE.Vector3(s, s, s)); tr.setMatrixAt(i, mm); mm.compose(new THREE.Vector3(x, 1.9 * s, z), q, new THREE.Vector3(s * 1.1, s * 1.05, s * 1.1)); co.setMatrixAt(i, mm); co.setColorAt(i, c.set(VERDES[k < .82 ? Math.floor(k * 3.6) % 3 : (k < .91 ? 3 : 4)])); });
    tr.castShadow = co.castShadow = true; scene.add(tr, co);
  }
  // Barcas en el mar
  for (const [x, z, c] of [[20, 42, '#f2a7a3'], [48, 12, '#b9cde0'], [-10, 40, '#f4d8a5']]) { const g = new THREE.Group(); g.position.set(x, -.5, z); box(g, 0, .2, 0, 1.2, .4, 2.6, c); cyl(g, 0, 1.4, 0, .05, .05, 2.2, '#ffffff', 4); const v = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide })); v.position.set(0, 1.6, .3); v.rotation.y = Math.PI / 2; g.add(v); scene.add(g); g.userData.barca = true; }

  // ---- Gente que pasea (sin nombre) y tú ----
  // Cada persona es un contenedor (aro, punto, zona de toque) con su figura dentro; la figura se cambia sin tocar lo demás
  let catalogoFig = o.catalogo || new Map();
  const PELOS = ['corto', 'moño', 'largo', 'rizado', 'rapado', 'coletas'], CPELO = ['#4a3426', '#2b2622', '#8a5a36', '#c99a5b', '#6b6b6b'], OJOS = ['redondos', 'grandes', 'alegres', 'pestañas'], BOCAS = ['sonrisa', 'risa', 'media-sonrisa'];
  const ARRIBA = ['camiseta', 'sudadera', 'camisa', 'rayas'], ABAJO = ['vaqueros', 'falda', 'pantalon-corto', 'vaqueros'], PANT = ['#4f6d8f', '#2b2838', '#8a6a4a', '#c9b48a'], MANO = [null, 'cafe', null, 'libro', null, 'bocadillo'], BRAZO = [null, null, 'apuntes', null, 'portatil'];
  const aspectoAnonimo = i => ({ ropa: ROPA[i % ROPA.length], pantalon: PANT[i % PANT.length], piel: PIELES[(i * 3) % PIELES.length], pelo: PELOS[(i * 2) % PELOS.length], colorPelo: CPELO[i % CPELO.length], acento: ROPA[(i + 3) % ROPA.length], ojos: OJOS[i % OJOS.length], boca: BOCAS[i % BOCAS.length], arriba: ARRIBA[(i * 3) % ARRIBA.length], abajo: ABAJO[(i * 5) % ABAJO.length], espalda: i % 3 ? null : 'mochila', mano: MANO[i % MANO.length], brazo: BRAZO[i % BRAZO.length] });
  const vestirUno = (g, asp) => { if (g.cuerpo) g.remove(g.cuerpo); g.cuerpo = figura(asp, catalogoFig); g.add(g.cuerpo); };
  const persona = asp => { const g = new THREE.Group(); vestirUno(g, asp); g.aspecto = asp; g.scale.setScalar(1.15); return g; };
  const paseantes = [], pickGente = [];
  const gente = o.gente || [];
  for (let i = 0; i < Math.max(9, gente.length); i++) {
    const g = gente[i]; const p = persona(g ? (g.aspecto || { ...aspectoAnonimo(i), ropa: g.color }) : aspectoAnonimo(i)); const e = g ? EDIFICIOS.find(x => x.id === g.cerca) : EDIFICIOS[(i * 2) % EDIFICIOS.length];
    const fuera = new THREE.Vector3(-e.x, 0, -e.z); if (!fuera.lengthSq()) fuera.set(0, 0, 1); fuera.normalize();
    p.userData = g ? { cx: e.x + fuera.x * (e.r + 3.5), cz: e.z + fuera.z * (e.r + 3.5), r: 1.4, a: i, v: .12 + (i % 3) * .03, g } : { cx: e.x * .55, cz: e.z * .55, r: 2 + (i % 3), a: i, v: .18 + (i % 4) * .04 };
    if (g) { const caja = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 2.6, 6), new THREE.MeshBasicMaterial({ visible: false })); caja.position.y = 1.1; caja.userData.persona = i; p.add(caja); pickGente.push(caja); }
    if (g) { const aro = new THREE.Mesh(new THREE.RingGeometry(.5, .74, 28), new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: .9 })); aro.rotation.x = -Math.PI / 2; aro.position.y = .05; p.add(aro); const pto = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), new THREE.MeshBasicMaterial({ color: '#5fbf5a' })); pto.position.y = 1.75; p.add(pto); p.userData.pto = pto; }
    scene.add(p); paseantes.push(p);
  }
  // Apuntes perdidos (reto oculto): solo brillan cuando estás cerca
  const perdidos = (o.perdidos || []).map(([x, z, id]) => { const g = new THREE.Group(); g.position.set(x, .4, z); const l = box(g, 0, 0, 0, .5, .08, .65, '#f4d8a5'); l.material = l.material.clone(); l.material.emissive = new THREE.Color('#ffc36b'); l.material.emissiveIntensity = .6; const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2c4', transparent: true, opacity: 0, depthWrite: false })); g.add(b); g.userData = { id, brillo: b, cogido: false }; g.visible = false; scene.add(g); return g; });
  const yo = persona(o.aspecto || { ropa: '#ff8a6b', espalda: 'mochila' }); scene.add(yo);
  const halo = new THREE.Mesh(new THREE.RingGeometry(.45, .58, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); halo.rotation.x = -Math.PI / 2; halo.position.y = .06; yo.add(halo);
  const cajaYo = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.6, 6), new THREE.MeshBasicMaterial({ visible: false })); cajaYo.position.y = .8; yo.add(cajaYo);
  yo.position.set(2, 0, 26.5); yo.rotation.y = Math.PI;

  // ---- Gaviotas: las del mar y la que guía ----
  const geoAla = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.6, 0, -.15, 0, 0, .2, 0, .06, -.1, .6, 0, -.15, 0, 0, .2, 0, .06, -.1]), 3)); return g; };
  const matAve = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, flatShading: true });
  const aves = [];
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(geoAla(), matAve); b.castShadow = true; b.userData = { cx: 25 + (i % 3) * 8, cz: 34 - (i % 2) * 10, r: 5 + i, h: 6 + (i % 3), v: .25 + i * .03, a: i * 1.3 }; scene.add(b); aves.push(b); }
  const guia = new THREE.Mesh(geoAla(), new THREE.MeshStandardMaterial({ color: '#fff6e0', side: THREE.DoubleSide, flatShading: true, emissive: '#ffcf8a', emissiveIntensity: .35 }));
  guia.scale.setScalar(1.5); guia.visible = false; guia.castShadow = true; scene.add(guia);

  // ---- Nubes que solo se ven por su sombra (el sol sale; las nubes pasan) ----
  const sombraNube = new THREE.MeshStandardMaterial({ colorWrite: false, depthWrite: false });
  const nubes = [];
  for (let i = 0; i < 10; i++) { const n = new THREE.Group(); for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + azar() * 2.5, 0), sombraNube); b.position.set(j * 3.5 - 5, 0, azar() * 3); b.castShadow = true; n.add(b); } n.position.set(-70 + i * 15, 22, -40 + (i * 17) % 75); scene.add(n); nubes.push(n); }
  // Lluvia, solo si el tiempo lo pide
  const NG = 1600, gg = new THREE.BufferGeometry(), gp = new Float32Array(NG * 6);
  for (let i = 0; i < NG; i++) { const x = Math.random() * 70 - 35, y = Math.random() * 30, z = Math.random() * 70 - 35; gp.set([x, y, z, x - .1, y - .9, z], i * 6); }
  gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const lluvia = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: '#8fa6bd', transparent: true, opacity: .55 })); lluvia.visible = false; lluvia.frustumCulled = false; scene.add(lluvia);
  const TIEMPOS = {
    sol: { sol: 2.5, hemi: 1.35, nubes: 3, fondo: '#9fd0d8', mar: '#7cc3d1', lluvia: 0 },
    nubes: { sol: 1.7, hemi: 1.3, nubes: 10, fondo: '#a6c9cf', mar: '#80bccb', lluvia: 0 },
    lluvia: { sol: .8, hemi: 1.1, nubes: 10, fondo: '#94adb4', mar: '#6fa2b1', lluvia: 1 },
    tormenta: { sol: .4, hemi: .85, nubes: 10, fondo: '#7d8f97', mar: '#5d8797', lluvia: 1.7 },
  };
  let clima = 'sol', relampago = 0;
  function tiempo(n) { const c = TIEMPOS[n]; if (!c) return; clima = n; sol.intensity = c.sol; hemi.intensity = c.hemi; scene.background.set(c.fondo); mar.material.color.set(c.mar); nubes.forEach((x, i) => x.visible = i < c.nubes); lluvia.visible = c.lluvia > 0; lluvia.userData.v = 26 * c.lluvia; }
  tiempo(o.tiempo || 'sol');

  // ---- Cámara alta y lejana que te sigue con suavidad ----
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 500);
  const DIR = new THREE.Vector3(.5, 1, .78).normalize();
  const mira = new THREE.Vector3().copy(yo.position), quiere = new THREE.Vector3().copy(yo.position);
  let dist = 60;
  function encuadrar() {
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight, asp = w / h, t = Math.tan(15 * Math.PI / 180);
    const ancho = asp < 1 ? 26 : 50, alto = asp < 1 ? 44 : 28;
    dist = Math.max(ancho / 2 / (t * asp), alto / 2 / t); camera.aspect = asp; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  }
  function colocarCamara() { camera.position.copy(mira).addScaledVector(DIR, dist); camera.lookAt(mira); sol.position.copy(mira).add(new THREE.Vector3(-34, 48, -26)); sol.target.position.copy(mira); }
  encuadrar(); colocarCamara(); new ResizeObserver(encuadrar).observe(host);

  // ---- Andar: tocar para ir, mantener para guiar, flechas ----
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aRayo = (cx, cy) => { const r = renderer.domElement.getBoundingClientRect(); m2.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(m2, camera); };
  const suelo = (cx, cy) => { aRayo(cx, cy); const p = new THREE.Vector3(); return ray.ray.intersectPlane(plano, p) ? p : null; };
  const edificioEn = (cx, cy) => { aRayo(cx, cy); const h = ray.intersectObjects(pick, false)[0]; return h ? h.object.userData.id : null; };
  let ruta = [], dedo = null, congelado = false, enAgua = 0; const teclas = new Set();
  const TECLA = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
  addEventListener('keydown', e => { if (congelado || (e.target.closest && e.target.closest('input,textarea'))) return; const k = TECLA[e.key]; if (k) { teclas.add(k); ruta = []; e.preventDefault(); o.onPaso && o.onPaso(); } });
  addEventListener('keyup', e => { const k = TECLA[e.key]; if (k) teclas.delete(k); }); addEventListener('blur', () => teclas.clear());
  const el = renderer.domElement; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { if (congelado) return; dedo = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), mando: false }; o.onPaso && o.onPaso(); });
  el.addEventListener('pointermove', e => {
    if (dedo) { dedo.x = e.clientX; dedo.y = e.clientY; if (Math.hypot(dedo.x - dedo.x0, dedo.y - dedo.y0) > 14) dedo.mando = true; }
    else if (e.pointerType === 'mouse') {
      const ahora = performance.now(); if (ahora - ultimoRayo < 100) return; ultimoRayo = ahora;
      const per = personaEn(e.clientX, e.clientY); if (per !== encimaP) { encimaP = per; o.onPersona && o.onPersona(per == null ? null : paseantes[per].userData.g, per == null ? null : pantalla(paseantes[per].position, 3.2)); }
      const pl = per == null ? placaEn(e.clientX, e.clientY) : null;
      const id = per == null && pl == null ? edificioEn(e.clientX, e.clientY) : null; if (id !== encima) encima = id; el.style.cursor = (id || per != null || pl != null) ? 'pointer' : 'default';
    }
  });
  let encima = null, encimaP = null, ultimoRayo = 0;
  const personaEn = (cx, cy) => { if (!pickGente.length) return null; aRayo(cx, cy); const h = ray.intersectObjects(pickGente, false)[0]; return h ? h.object.userData.persona : null; };
  const soltar = tap => {
    if (dedo && tap && !dedo.mando && performance.now() - dedo.t0 < 280) {
      const id = edificioEn(dedo.x0, dedo.y0);
      aRayo(dedo.x0, dedo.y0); if (o.onYo && ray.intersectObject(cajaYo, false).length) { o.onYo(); dedo = null; return; }
      const per = personaEn(dedo.x0, dedo.y0);
      const pl = per == null ? placaEn(dedo.x0, dedo.y0) : null;
      if (per != null) { o.onPersonaClick && o.onPersonaClick(paseantes[per].userData.g, pantalla(paseantes[per].position, 3.2)); }
      else if (pl != null) { const d = datosPlacas[pl]; o.onPlaca && o.onPlaca(d, pantalla({ x: d.x, y: 0, z: d.z }, 1.6)); }
      else if (id) { o.onToque && o.onToque(edif.get(id).e); } else { const p = suelo(dedo.x0, dedo.y0); if (p) ruta = [p]; }
    }
    dedo = null;
  };
  el.addEventListener('pointerup', () => soltar(true)); el.addEventListener('pointercancel', () => soltar(false));

  function choca(x, z) {
    for (const e of EDIFICIOS) { const r = e.id === 'patio' ? 2.4 : e.r; if (Math.hypot(x - e.x, z - e.z) < r * (e.id === 'patio' ? 1 : .8)) return e; }
    if (Math.hypot(x - TORRE.x, z - TORRE.z) < TORRE.r + .4) return 'torre';
    return null;
  }
  let ultimoGolpe = 0, cercaDe = null;
  function mover(dt) {
    if (congelado) return;
    if (dedo && !dedo.mando && performance.now() - dedo.t0 > 280) dedo.mando = true;
    let dx = 0, dz = 0;
    if (dedo && dedo.mando) { const p = suelo(dedo.x, dedo.y); if (p) { dx = p.x - yo.position.x; dz = p.z - yo.position.z; if (Math.hypot(dx, dz) < .6) dx = dz = 0; } ruta = []; }
    else if (teclas.size) { const f = new THREE.Vector3(-DIR.x, 0, -DIR.z).normalize(), r = new THREE.Vector3(-f.z, 0, f.x); if (teclas.has('u')) { dx += f.x; dz += f.z; } if (teclas.has('d')) { dx -= f.x; dz -= f.z; } if (teclas.has('r')) { dx += r.x; dz += r.z; } if (teclas.has('l')) { dx -= r.x; dz -= r.z; } }
    else if (ruta.length) { dx = ruta[0].x - yo.position.x; dz = ruta[0].z - yo.position.z; if (Math.hypot(dx, dz) < .5) { ruta.shift(); if (!ruta.length) o.onLlegada && o.onLlegada(); dx = dz = 0; } }
    const l = Math.hypot(dx, dz); yo.userData.anda = false;
    if (l) {
      const v = 7 * dt / l, nx = yo.position.x + dx * v, nz = yo.position.z + dz * v;
      const c1 = choca(nx, nz);
      if (!c1) { yo.position.x = nx; yo.position.z = nz; yo.userData.anda = true; }
      else {
        const t = performance.now(); if (t - ultimoGolpe > 5000) { ultimoGolpe = t; if (c1 === 'torre') o.onCampana && o.onCampana(pantalla(yo.position, 2.4)); }
        // Bordear el obstáculo: andar por la tangente, hacia el lado que acerca al destino
        const c = c1 === 'torre' ? TORRE : c1, rx = yo.position.x - c.x, rz = yo.position.z - c.z, rl = Math.hypot(rx, rz) || 1;
        let tx = -rz / rl, tz = rx / rl; if (tx * dx + tz * dz < 0) { tx = -tx; tz = -tz; }
        const sx = yo.position.x + tx * 7 * dt, sz = yo.position.z + tz * 7 * dt;
        if (!choca(sx, sz)) { yo.position.x = sx; yo.position.z = sz; yo.userData.anda = true; dx = tx; dz = tz; }
        else { yo.position.x += rx / rl * .05; yo.position.z += rz / rl * .05; }
      }
      yo.rotation.y = Math.atan2(dx, dz);
    }
    // Al agua: chapuzón y de vuelta a la playa (puntual)
    if (!enTierra(yo.position.x, yo.position.z) && !enPlaya(yo.position.x, yo.position.z)) {
      if (!enAgua) { enAgua = 1; o.onChapuzon && o.onChapuzon(pantalla(yo.position, 1)); }
    }
    if (enAgua) { enAgua += dt; yo.position.y = -Math.min(1.2, enAgua * 3); if (enAgua > .9) { const a = Math.atan2(yo.position.x - 10, yo.position.z - 5); yo.position.x -= Math.sin(a) * 4; yo.position.z -= Math.cos(a) * 4; while (!enTierra(yo.position.x, yo.position.z)) { yo.position.x -= Math.sin(a); yo.position.z -= Math.cos(a); } enAgua = 0; yo.position.y = 0; ruta = []; } }
    // ¿Cerca de qué edificio estás?
    let cerca = null; for (const e of EDIFICIOS) if (Math.hypot(yo.position.x - e.x, yo.position.z - e.z) < e.r + 4.5) cerca = e;
    if (cerca !== cercaDe) { cercaDe = cerca; o.onCerca && o.onCerca(cerca); }
    for (const a of perdidos) { if (a.userData.cogido) continue; const d = Math.hypot(yo.position.x - a.position.x, yo.position.z - a.position.z); a.visible = d < 14; if (d < 1.6) { a.userData.cogido = true; a.visible = false; o.onHallazgo && o.onHallazgo(a.userData.id, pantalla(yo.position, 2.6)); } }
  }
  // Ir a un edificio: por la plaza si hace falta (los caminos salen de ella)
  function ir(id) {
    const e = edif.get(id).e; const puerta = new THREE.Vector3(e.x, 0, e.z).addScaledVector(new THREE.Vector3(-e.x, 0, -e.z).normalize(), e.r + 2.2);
    if (e.id === 'patio') { ruta = [new THREE.Vector3(0, 0, 4.5)]; return; }
    const lejosPlaza = Math.hypot(yo.position.x, yo.position.z) > 9, mismoLado = (yo.position.x * e.x + yo.position.z * e.z) > 0 && Math.abs(Math.atan2(yo.position.x, yo.position.z) - Math.atan2(e.x, e.z)) < .5;
    ruta = (lejosPlaza && !mismoLado) ? [new THREE.Vector3(yo.position.x, 0, yo.position.z).multiplyScalar(0).add(new THREE.Vector3(Math.sin(Math.atan2(yo.position.x, yo.position.z)) * 8.5, 0, Math.cos(Math.atan2(yo.position.x, yo.position.z)) * 8.5)), new THREE.Vector3(Math.sin(Math.atan2(e.x, e.z)) * 8.5, 0, Math.cos(Math.atan2(e.x, e.z)) * 8.5), puerta] : [puerta];
  }
  function teletransportar(id) { const e = edif.get(id).e; const d = new THREE.Vector3(-e.x, 0, -e.z); if (!d.lengthSq()) d.set(0, 0, 1); d.normalize(); yo.position.set(e.x + d.x * (e.r + 2.2), 0, e.z + d.z * (e.r + 2.2)); mira.copy(yo.position); ruta = []; colocarCamara(); }

  // ---- Guía: resaltar un edificio y mandar la gaviota ----
  let objetivo = null, guiaT = 0;
  function señalar(id) { for (const [k, v] of edif) v.objetivo = k === id ? 1 : 0; objetivo = id ? edif.get(id) : null; guiaT = 0; guia.visible = !!id && !reduced; if (id) guia.position.copy(yo.position).add(new THREE.Vector3(0, 4, 0)); }
  function pantalla(v3, alto = 0) { const p = new THREE.Vector3(v3.x, (v3.y || 0) + alto, v3.z).project(camera); return { x: (p.x + 1) / 2 * (host.clientWidth || innerWidth), y: (1 - p.y) / 2 * (host.clientHeight || innerHeight), dentro: Math.abs(p.x) < .92 && Math.abs(p.y) < .88 && p.z < 1 }; }
  const posEdificio = id => { const e = edif.get(id).e; return pantalla({ x: e.x, y: 0, z: e.z }, e.id === 'biblio' ? 10 : 6); };

  const braceo = (p, v) => { const b = p.cuerpo && p.cuerpo.userData.brazos; if (b) { b[0].rotation.x = v; b[1].rotation.x = -v; } };
  // Cambiar aspectos (al cargar el catálogo o al vestirse): solo se rehacen las figuras
  function vestir({ catalogo, yo: miAsp, gente: aspGente } = {}) {
    if (catalogo) catalogoFig = catalogo;
    if (miAsp) yo.aspecto = miAsp; vestirUno(yo, yo.aspecto);
    paseantes.forEach((p, i) => { const g = p.userData.g; if (g && aspGente) { const a = aspGente(g); if (a) p.aspecto = a; } vestirUno(p, p.aspecto); });
    renderer.shadowMap.needsUpdate = true; yaQuieto = false;
  }
  // ---- Bucle ----
  const reloj = new THREE.Clock(); let parado = false, prev = 0;
  const movil = matchMedia('(pointer: coarse)').matches, paso = movil ? 1 / 30 : 0;
  let acum = 0, fot = 0, medio = 16, calidad = 2;
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  function bucle() {
    if (parado) return; requestAnimationFrame(bucle);
    const ahora = reloj.getElapsedTime(), bruto = ahora - prev; if (paso && bruto < paso - .002) return;
    const t = ahora, dt = Math.min(.05, bruto); prev = ahora; fot++;
    medio = medio * .95 + bruto * 1000 * .05;
    // Si va lento (más de 40 ms por imagen de media), baja la calidad una vez y luego otra
    if (fot % 90 === 0 && medio > 40 && calidad > 0) { calidad--; renderer.setPixelRatio(calidad === 1 ? 1.25 : 1); if (calidad === 0) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map && sol.shadow.map.dispose(); sol.shadow.map = null; } encuadrar(); }
    if (fot % 2 === 0) renderer.shadowMap.needsUpdate = true;
    if (!congelado) {
      mover(dt);
      quiere.set(yo.position.x, 0, yo.position.z); mira.lerp(quiere, reduced ? 1 : .05); colocarCamara();
      yo.position.y = enAgua ? yo.position.y : (yo.userData.anda ? Math.abs(Math.sin(t * 13)) * .12 : 0); braceo(yo, yo.userData.anda ? Math.sin(t * 13) * .7 : 0); halo.material.opacity = .5 + Math.sin(t * 3) * .3;
      for (const p of paseantes) { const u = p.userData, a = u.a + t * u.v; p.position.set(u.cx + Math.cos(a) * u.r * 2, Math.abs(Math.sin(t * 7 + u.a)) * .08, u.cz + Math.sin(a) * u.r); p.rotation.y = -a; braceo(p, Math.sin(t * 7 + u.a) * .45); if (u.pto) u.pto.position.y = 1.75 + Math.sin(t * 2.5 + u.a) * .06; }
      for (const b of aves) { const u = b.userData, a = u.a + t * u.v; b.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(t + u.a) * .5, u.cz + Math.sin(a) * u.r * .6); b.rotation.y = -a; const p = b.geometry.attributes.position.array, w = Math.sin(t * 9 + u.a) * .25; p[1] = w; p[10] = w; b.geometry.attributes.position.needsUpdate = true; }
      for (const n of nubes) { n.position.x += dt * 1.6; if (n.position.x > 80) n.position.x = -80; }
      scene.children.forEach(c => { if (c.userData.barca) { c.position.y = -.5 + Math.sin(t * 1.4 + c.position.x) * .12; c.rotation.z = Math.sin(t + c.position.z) * .06; } });
      if (lluvia.visible) { lluvia.position.set(mira.x, 0, mira.z); const a = gg.attributes.position.array, v = lluvia.userData.v * dt; for (let i = 0; i < NG; i++) { a[i * 6 + 1] -= v; a[i * 6 + 4] -= v; if (a[i * 6 + 4] < 0) { a[i * 6 + 1] += 30; a[i * 6 + 4] += 30; } } gg.attributes.position.needsUpdate = true; }
      if (copos.visible) { copos.position.set(mira.x, 0, mira.z); const a = gc.attributes.position.array; for (let i = 0; i < NC; i++) { a[i * 3 + 1] -= dt * (1.2 + (i % 5) * .25); a[i * 3] += Math.sin(t + i) * dt * .3; if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 26; } gc.attributes.position.needsUpdate = true; }
      if (clima === 'tormenta') { relampago -= dt; if (relampago < -5 - Math.random() * 6) relampago = .16; hemi.intensity = relampago > 0 ? 3 : TIEMPOS.tormenta.hemi; }
      // Gaviota guía: vuela desde ti hasta el edificio y da vueltas sobre él
      if (guia.visible && objetivo) {
        guiaT += dt; const e = objetivo.e, dst = new THREE.Vector3(e.x, 9, e.z), k = Math.min(1, guiaT / 4);
        if (k < 1) { guia.position.lerp(dst, .025); } else { const a = t * .9; guia.position.set(e.x + Math.cos(a) * (e.r + 2), 9 + Math.sin(t * 2) * .4, e.z + Math.sin(a) * (e.r + 2)); }
        const p = guia.geometry.attributes.position.array, w = Math.sin(t * 8) * .3; p[1] = w; p[10] = w; guia.geometry.attributes.position.needsUpdate = true;
        guia.lookAt(k < 1 ? dst : new THREE.Vector3(e.x, 9, e.z)); guia.rotateY(Math.PI);
      }
    }
    for (const v of edif.values()) { v.luz += (v.objetivo - v.luz) * .04; v.haz.material.opacity = v.luz * (.16 + Math.sin(t * 2) * .05); v.anillo.material.opacity = v.luz * (.55 + Math.sin(t * 3) * .2); v.anillo.scale.setScalar(1 + Math.sin(t * 2) * .03 * v.luz); }
    // Con un panel abierto no se dibuja: el último fotograma se queda quieto y no gasta memoria ni batería
    for (const a of perdidos) if (a.visible) { a.rotation.y = t * 1.5; a.position.y = .6 + Math.sin(t * 3) * .15; a.userData.brillo.material.opacity = .18 + Math.sin(t * 4) * .08; }
    if (!congelado || !yaQuieto) { renderer.render(scene, camera); yaQuieto = congelado; }
    o.onFrame && o.onFrame();
  }

  // ---- Piezas de catálogo: los cartuchos (eventos, reflejos) solo dicen QUÉ pieza y DÓNDE; el motor sabe pintarlas ----
  const brillo = c => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .9, flatShading: true }); return m; };
  const PIEZAS = {
    abeto: g => { cyl(g, 0, .5, 0, .2, .26, 1, '#8a6a4a', 6); cono(g, 0, 1.7, 0, 1.35, 1.8, '#3f7d5a', 7); cono(g, 0, 2.8, 0, 1, 1.5, '#4c8b63', 7); cono(g, 0, 3.7, 0, .6, 1.1, '#5c9c73', 7); const e = new THREE.Mesh(new THREE.OctahedronGeometry(.28, 0), brillo('#f6d36b')); e.position.y = 4.45; g.add(e); ['#e05a4f', '#f6d36b', '#7fb4e0', '#ffffff'].forEach((c, i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 0), brillo(c)); const a = i * 1.7; b.position.set(Math.cos(a) * 1.05, 1.4 + i * .55, Math.sin(a) * 1.05); g.add(b); }); },
    regalo: (g, e, it) => { const c = it.color || '#d9534f'; box(g, 0, .3, 0, .6, .6, .6, c); box(g, 0, .3, 0, .64, .64, .14, '#f6d36b'); box(g, 0, .3, 0, .14, .64, .64, '#f6d36b'); },
    luces: (g, e) => { const r = (e ? e.r : 4) + .4, n = 22; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 0), brillo(['#f6d36b', '#e05a4f', '#7fd0a0', '#7fb4e0'][i % 4])); b.position.set(Math.cos(a) * r, 2.4 + Math.sin(i * 1.3) * .12, Math.sin(a) * r); g.add(b); } },
    farolillos: (g, e) => { const r = (e ? e.r : 4) + .6, n = 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 0), brillo(['#e05a4f', '#f6d36b', '#c8b3df', '#7fd0a0', '#ff8a6b'][i % 5])); b.position.set(Math.cos(a) * r, 2.8, Math.sin(a) * r); g.add(b); } },
    banderines: (g, e) => { const r = (e ? e.r : 4) + .5, n = 26; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), mat(['#e05a4f', '#f6d36b', '#7fb4e0', '#a9c78a', '#c8b3df'][i % 5])); m.position.set(Math.cos(a) * r, 3, Math.sin(a) * r); m.rotation.x = Math.PI; g.add(m); } },
    antifaz: g => { cyl(g, 0, 1.1, 0, .06, .06, 2.2, '#ffffff', 5); box(g, 0, 2.3, 0, 1.3, .5, .12, '#c8326b'); box(g, -.32, 2.3, .07, .3, .2, .02, '#24213a'); box(g, .32, 2.3, .07, .3, .2, .02, '#24213a'); },
  };
  let deco = null;
  function limpiar(gr) { if (!gr) return; scene.remove(gr); gr.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  function decorar(items) {
    limpiar(deco); deco = new THREE.Group(); let hechas = 0;
    for (const it of items || []) {
      const f = PIEZAS[it.pieza]; if (!f) continue; // pieza desconocida: se ignora, no rompe
      const e = EDIFICIOS.find(b => b.id === it.en), g = new THREE.Group();
      g.position.set((e && it.pieza !== 'luces' && it.pieza !== 'farolillos' && it.pieza !== 'banderines' ? e.x + (it.dx ?? e.r + 1.5) : (e ? e.x : 0) + (it.dx || 0)), 0, (e ? e.z : 0) + (it.dz || 0));
      f(g, e, it); deco.add(g); hechas++;
    }
    scene.add(deco); renderer.shadowMap.needsUpdate = true; yaQuieto = false; return hechas;
  }
  // Reflejos: cada lectura publicada es un libro en la puerta de la biblioteca (se lee de la red, no se copia)
  let estante = null;
  function reflejar(libros) {
    limpiar(estante); estante = new THREE.Group(); const b = EDIFICIOS.find(x => x.id === 'biblio');
    estante.position.set(b.x + b.r + 1.2, 0, b.z + 2.2); box(estante, 0, .45, 0, .5, .9, 2.6, '#a78057');
    (libros || []).slice(0, 12).forEach((l, i) => { const m = box(estante, 0, .98 + Math.floor(i / 6) * .0, -1.05 + (i % 6) * .42, .38, .5 + (i % 3) * .08, .3, l.color || '#7fb4e0'); if (Math.floor(i / 6)) m.position.set(-.05, 1.5, -1.05 + (i % 6) * .42); if (l.nuevo) { m.material = brillo(l.color || '#7fb4e0'); m.material.emissiveIntensity = .5; } });
    scene.add(estante); renderer.shadowMap.needsUpdate = true; yaQuieto = false;
  }
  // Nieve: copos suaves, solo si el evento la pide
  const NC = 700, gc = new THREE.BufferGeometry(), cp = new Float32Array(NC * 3);
  for (let i = 0; i < NC; i++) cp.set([Math.random() * 70 - 35, Math.random() * 26, Math.random() * 70 - 35], i * 3);
  gc.setAttribute('position', new THREE.BufferAttribute(cp, 3));
  const copos = new THREE.Points(gc, new THREE.PointsMaterial({ color: '#ffffff', size: .22, transparent: true, opacity: .9, depthWrite: false })); copos.visible = false; copos.frustumCulled = false; scene.add(copos);

  // ---- Placas con historia: todas en DOS objetos instanciados (postes y tablas), cuesten lo que cuesten ----
  const MAXP = 300, HUECOS = [];
  EDIFICIOS.forEach(e => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .5; HUECOS.push({ id: e.id + '-' + k, en: e.id, x: e.x + Math.cos(a) * (e.r + 3.2), z: e.z + Math.sin(a) * (e.r + 3.2) }); } });
  const postes = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, 1.1, 5), mat('#8a6a4a'), MAXP);
  const tablas = new THREE.InstancedMesh(new THREE.BoxGeometry(.95, .58, .09), new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: .8 }), MAXP);
  postes.count = tablas.count = 0; postes.castShadow = tablas.castShadow = true; scene.add(postes, tablas);
  const marcas = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 14), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false }), HUECOS.length); marcas.count = 0; scene.add(marcas);
  let datosPlacas = [];
  const EJE = new THREE.Vector3(0, 1, 0);
  function placas(lista) {
    datosPlacas = (lista || []).slice(0, MAXP).map(p => { const h = p.hueco ? HUECOS.find(x => x.id === p.hueco) : p; return h ? { ...p, x: h.x, z: h.z, en: p.en || h.en } : null; }).filter(Boolean);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), uno = new THREE.Vector3(1, 1, 1);
    datosPlacas.forEach((p, i) => {
      const e = EDIFICIOS.find(b => b.id === p.en); q.setFromAxisAngle(EJE, e ? Math.atan2(p.x - e.x, p.z - e.z) : 0);
      m.compose(new THREE.Vector3(p.x, .55, p.z), q, uno); postes.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(p.x, 1.2, p.z), q, uno); tablas.setMatrixAt(i, m); tablas.setColorAt(i, c.set(p.color || '#f4d8a5'));
    });
    postes.count = tablas.count = datosPlacas.length; postes.instanceMatrix.needsUpdate = tablas.instanceMatrix.needsUpdate = true;
    if (tablas.instanceColor) tablas.instanceColor.needsUpdate = true; postes.boundingSphere = tablas.boundingSphere = null;
    renderer.shadowMap.needsUpdate = true; yaQuieto = false; return datosPlacas.length;
  }
  function mostrarHuecos(ocupados) {
    if (!ocupados) { marcas.count = 0; yaQuieto = false; return; }
    const libres = HUECOS.filter(h => !ocupados.has(h.id)), m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), uno = new THREE.Vector3(1, 1, 1);
    libres.forEach((h, i) => { m.compose(new THREE.Vector3(h.x, .06, h.z), q, uno); marcas.setMatrixAt(i, m); });
    marcas.count = libres.length; marcas.instanceMatrix.needsUpdate = true; yaQuieto = false;
  }
  const placaEn = (cx, cy) => { if (!tablas.count) return null; aRayo(cx, cy); const h = ray.intersectObject(tablas, false)[0]; return h ? h.instanceId : null; };
  let yaQuieto = false;
  bucle();
  document.addEventListener('visibilitychange', () => { parado = document.hidden; if (!parado) { prev = reloj.getElapsedTime(); bucle(); } });
  const pantallaPersona = g => { const p = paseantes.find(x => x.userData.g === g); return p ? pantalla(p.position, 3.2) : null; };
  return { pantallaPersona, calidad: () => calidad, ir, teletransportar, señalar, posEdificio, pantallaYo: () => pantalla(yo.position, 2.6), tiempo, congelar: s => { congelado = s; if (!s) yaQuieto = false; teclas.clear(); dedo = null; }, objetivo: () => objetivo && objetivo.e, cerca: () => cercaDe, decorar, reflejar, nieve: v => { copos.visible = !!v; yaQuieto = false; }, piezas: () => Object.keys(PIEZAS), placas, mostrarHuecos, huecos: () => HUECOS.slice(), rendimiento: () => ({ ms: medio, calidad }), pantallaDe: (x, z, alto = 0) => pantalla({ x, y: 0, z }, alto), vestir };
}
