// Facultad en miniatura (Three.js 0.160) para los bocetos del inicio. Claude, 27/11/2026.
import * as THREE from 'three';

export const SALAS = [
  { id: 'aula', name: 'Aula magna', x: -9, z: -4.6, kind: 'aula', nuevas: 2, suelo: '#f1ede4' },
  { id: 'biblio', name: 'Biblioteca', x: -3, z: -4.6, kind: 'biblio', nuevas: 3, suelo: '#efe9f3' },
  { id: 'conserjeria', name: 'Conserjería', x: 3, z: -4.6, kind: 'mostrador', nuevas: 0, suelo: '#eef0ea' },
  { id: 'tfg', name: 'Proyectos y TFG', x: 9, z: -4.6, kind: 'mesa', nuevas: 1, suelo: '#e9eff2' },
  { id: 'cafe', name: 'Cafetería', x: -9, z: 4.6, kind: 'cafe', nuevas: 5, suelo: '#f6ebe6' },
  { id: 'empleo', name: 'Empleo y prácticas', x: -3, z: 4.6, kind: 'empleo', nuevas: 1, suelo: '#eef0ea' },
  { id: 'taller', name: 'El taller', x: 3, z: 4.6, kind: 'taller', nuevas: 2, suelo: '#f4eee2' },
  { id: 'patio', name: 'El patio', x: 9, z: 4.6, kind: 'patio', nuevas: 4, suelo: '#ecd29b' },
];
const W = 5.6, D = 6.8; // medidas de cada sala
const ROPA = ['#c8b3df', '#b8d9ce', '#b9cde0', '#f2a7a3', '#f4d8a5', '#a9c78a', '#efc1ae'];

export function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function crearFacultad(host, opts = {}) {
  const o = Object.assign({ modo: 'maqueta', aqui: 'biblio', fondo: '#c7dba8', onHover: null, onClick: null }, opts); o.lista = opts.lista || SALAS;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.fondo);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#b9c7a0', 1.6));
  const sol = new THREE.DirectionalLight('#fff1dc', 1.9); sol.position.set(14, 24, 10); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16 }); sol.shadow.bias = -0.0005; scene.add(sol);

  const mats = new Map();
  const mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9 })); return mats.get(c); };
  const box = (g, x, y, z, sx, sy, sz, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const cyl = (g, x, y, z, r1, r2, h, c, s = 10) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const ball = (g, x, y, z, r, c) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const persona = (c, mochila = false) => { const g = new THREE.Group(); cyl(g, 0, .42, 0, .17, .2, .52, c, 8); ball(g, 0, .82, 0, .18, '#f3d9c0'); if (mochila) box(g, 0, .48, -.2, .24, .3, .12, '#3f6d8c'); g.scale.setScalar(1.35); return g; };

  // Césped, planta y pasillo
  box(scene, 0, -.25, 0, 46, .4, 34, '#c7dba8');
  box(scene, 0, -.02, 0, 24.6, .1, 16, '#ecebe6');
  for (const [x, z] of [[-15, -8], [-15, 7], [15, -8], [14.5, 9], [-4, -10.5], [6, 10.5], [-11, 10.5], [12, -10.5]]) { cyl(scene, x, .45, z, .2, .32, .9, '#a78057', 6); ball(scene, x, 1.15, z, .7, '#a9c78a'); }
  // Tablón del pasillo
  box(scene, 0, .8, -.85, 2.4, 1.3, .14, '#b77b55');
  ROPA.slice(0, 5).forEach((c, i) => box(scene, -.8 + i * .4, .85 + (i % 2) * .25, -.76, .3, .3, .03, c));

  const salas = new Map(); const pick = [];
  for (const s of o.lista) {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    const suelo = box(g, 0, .06, 0, W, .06, D, s.suelo); suelo.userData.sala = s.id; pick.push(suelo);
    if (s.kind !== 'patio') {
      const back = s.z < 0 ? -D / 2 : D / 2, front = -back;
      const muro = (x, z, sx, sz) => { box(g, x, .45, z, sx, .9, sz, '#f4f1ea'); box(g, x, .93, z, sx + .04, .07, sz + .04, '#3f6d8c'); };
      muro(0, back, W, .16); muro(-W / 2, 0, .16, D); muro(W / 2, 0, .16, D);
      muro(-W / 2 + 1.1, front, 2.2, .16); muro(W / 2 - 1.1, front, 2.2, .16); // puerta en el centro, hacia el pasillo
    } else {
      for (const [x, z, sx, sz] of [[0, D / 2, W, .4], [W / 2, 0, .4, D]]) box(g, x, .3, z, sx, .6, sz, '#a9c78a');
    }
    muebles(g, s.kind, s.z < 0 ? -1 : 1);
    // Personas con actividad hoy (sin nombre): una por cada mensaje nuevo, hasta 4
    const gente = [];
    for (let i = 0; i < (o.actividad === false ? 0 : Math.min(4, s.nuevas)); i++) {
      const p = persona(ROPA[(i * 3 + s.x + 20) % ROPA.length]); const a = i * 1.7 + s.x;
      p.position.set(Math.cos(a) * 1.3, .09, Math.sin(a) * 1.4); p.userData = { a, r: 1.1 + (i % 2) * .5, v: .25 + i * .07 }; g.add(p); gente.push(p);
    }
    // Brillo cálido si hay novedades
    let luz = null;
    if (s.nuevas > 0 && o.actividad !== false) { luz = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ color: '#ffc58f', transparent: true, opacity: .35, depthWrite: false })); luz.rotation.x = -Math.PI / 2; luz.position.y = .1; g.add(luz); }
    salas.set(s.id, { s, g, gente, luz, alto: 0, objetivo: 0 });
  }
  function muebles(g, kind, lado) {
    const madera = '#d8b48a', fondo = -lado * (D / 2 - .5);
    if (kind === 'aula') { for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) box(g, c * 1.4, .4, fondo * -.1 + (r - 1) * 1.3 * -lado + lado * .4, .9, .08, .5, madera); box(g, 0, .55, fondo, 2.6, .8, .08, '#4f6f5c'); }
    if (kind === 'biblio') { for (const x of [-1.6, 0, 1.6]) { box(g, x, .7, fondo, 1.2, 1.3, .35, madera); ROPA.forEach((c, i) => box(g, x - .45 + (i % 6) * .18, .35 + Math.floor(i / 6) * .45 + (i % 3) * .1, fondo + lado * .19, .12, .32, .06, c)); } box(g, 0, .38, lado * .8, 1.8, .08, .9, madera); }
    if (kind === 'mostrador') { box(g, -.6, .45, fondo + lado * .9, 2.6, .8, .6, '#b9cde0'); cyl(g, 1.8, .35, fondo + lado * .4, .25, .3, .7, '#a78057', 6); ball(g, 1.8, .95, fondo + lado * .4, .45, '#a9c78a'); }
    if (kind === 'mesa') { box(g, 0, .45, 0, 2.6, .1, 1.4, madera); box(g, -.4, .56, 0, .5, .05, .35, '#3f6d8c'); for (const x of [-1, 0, 1]) for (const z of [-1, 1]) cyl(g, x, .22, z, .2, .2, .44, '#f4b37d', 8); }
    if (kind === 'cafe') { box(g, 0, .45, fondo + lado * .5, 3.6, .8, .6, madera); for (const [x, z] of [[-1.4, .4], [1.2, .2], [0, -1.6 * lado]]) { cyl(g, x, .42, z * lado + lado * .6, .5, .5, .08, '#f2a7a3', 14); cyl(g, x, .2, z * lado + lado * .6, .07, .07, .4, '#a78057', 6); } }
    if (kind === 'empleo') { box(g, 0, .6, fondo, 2.4, 1, .1, '#c99a72'); ROPA.slice(0, 4).forEach((c, i) => box(g, -.8 + i * .55, .65, fondo + lado * .06, .36, .36, .03, c)); box(g, -1, .4, lado * .5, 1.2, .08, .7, madera); box(g, 1.1, .4, lado * .5, 1.2, .08, .7, madera); }
    if (kind === 'taller') { box(g, 0, .45, fondo + lado * .6, 3, .1, 1, madera); ROPA.slice(1, 5).forEach((c, i) => box(g, -1.2 + i * .8, .25, lado * .9, .5, .5, .5, c)); }
    if (kind === 'patio') { for (const [x, z] of [[-1.5, -1.6], [1.4, 1.5]]) { cyl(g, x, 1.1, z, .14, .2, 2.2, '#a78057', 7); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, h = box(g, x + Math.cos(a) * .45, 2.2, z + Math.sin(a) * .45, .9, .06, .26, '#a9c78a'); h.rotation.y = -a; h.rotation.z = .35; } } cyl(g, .3, .18, -.1, .8, .9, .3, '#b8d9ce', 16); cyl(g, .3, .45, -.1, .12, .12, .5, '#f4f1ea', 8); }
  }

  // Tú
  const yo = persona('#ff8a6b', true); const halo = new THREE.Mesh(new THREE.RingGeometry(.3, .38, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9 }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = .11; yo.add(halo); scene.add(yo);
  function ponerAqui(id) { const s = salas.get(id); yo.visible = !!s; if (!s) return; yo.position.set(s.s.x + .6, .09, s.s.z + (s.s.z < 0 ? 1.8 : -1.8)); }
  ponerAqui(o.aqui);

  // Paseantes del patio: personas dando vueltas (sin nombre)
  const paseo = [];
  { const p = salas.get('patio'); const n = o.paseantes ?? (o.modo === 'patio' ? 5 : 0);
    for (let i = 0; i < n; i++) { const q = persona(ROPA[i % ROPA.length]); q.userData = { a: i * 1.25, r: .9 + (i % 3) * .6, v: .22 + (i % 4) * .05 }; p.g.add(q); paseo.push(q); } }

  // Presentes (boceto 8): personas conectadas, cada una en la sala del espacio donde está
  const presentes = new Map(); const pickGente = [];
  function entra(p) {
    if (presentes.has(p.nombre)) return; const v = salas.get(p.sala); if (!v) return;
    const q = persona(p.color || ROPA[presentes.size % ROPA.length]); const a = Math.random() * 6.28;
    q.userData = { a, r: .6 + Math.random() * 1.3, v: (Math.random() < .5 ? -1 : 1) * (.12 + Math.random() * .12), nacer: 0, p, sala: v, saludo: 0 };
    const caja = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.6, 8), new THREE.MeshBasicMaterial({ visible: false })); caja.position.y = .7; caja.userData.persona = p.nombre; q.add(caja); pickGente.push(caja); q.userData.caja = caja;
    q.scale.setScalar(.01); v.g.add(q); presentes.set(p.nombre, q);
  }
  function sale(nombre) { const q = presentes.get(nombre); if (q) q.userData.salir = 1; }
  (o.presentes || []).forEach(entra);

  // Vistas de cámara (todas en perspectiva, para poder pasar de una a otra)
  const VISTAS = {
    plano: { look: [.4, 0, -.4], dir: [7, 13, 16], fov: 22, ancho: 25, alto: 14.5 },
    patio: { look: [8.6, .3, 4.4], dir: [9, 11, 11], fov: 30, ancho: 9, alto: 7 },
    fondo: { look: [6.5, 0, 3], dir: [5, 4.2, 9], fov: 34, ancho: 20, alto: 9 },
    columna: { look: [8.7, .6, 4.2], dir: [4, 6.5, 8], fov: 30, ancho: 6.5, alto: 9 },
  };
  if (o.vistas) Object.assign(VISTAS, o.vistas);
  let vista = o.vista || (o.modo === 'patio' ? 'patio' : 'plano');
  const camera = new THREE.PerspectiveCamera(22, 1, .1, 300);
  const cur = { look: new THREE.Vector3(), pos: new THREE.Vector3(), fov: 22 }, dest = { look: new THREE.Vector3(), pos: new THREE.Vector3(), fov: 22 }, desde = { look: new THREE.Vector3(), pos: new THREE.Vector3(), fov: 22 };
  let viaje = 1;
  function calcular(nombre, out) {
    const v = VISTAS[nombre], w = host.clientWidth || 600, h = host.clientHeight || 300, asp = w / h, t = Math.tan(v.fov * Math.PI / 360);
    const dist = Math.max(v.ancho / 2 / (t * asp), v.alto / 2 / t);
    out.look.set(...v.look); out.pos.set(...v.dir).normalize().multiplyScalar(dist).add(out.look); out.fov = v.fov;
  }
  function aplicar() { camera.fov = cur.fov; camera.position.copy(cur.pos); camera.lookAt(cur.look); camera.updateProjectionMatrix(); }
  function encuadrar() {
    const w = host.clientWidth || 600, h = host.clientHeight || 300; camera.aspect = w / h;
    calcular(vista, dest); if (viaje >= 1) { cur.look.copy(dest.look); cur.pos.copy(dest.pos); cur.fov = dest.fov; }
    if (o.desplazar) { const d = o.desplazar(w, h); if (d) camera.setViewOffset(w, h, d.x || 0, d.y || 0, w, h); else camera.clearViewOffset(); }
    aplicar(); renderer.setSize(w, h);
  }
  function ir(nombre) {
    if (!VISTAS[nombre] || nombre === vista) return; vista = nombre;
    desde.look.copy(cur.look); desde.pos.copy(cur.pos); desde.fov = cur.fov; calcular(nombre, dest); viaje = 0;
    if (reduced) { viaje = 1; cur.look.copy(dest.look); cur.pos.copy(dest.pos); cur.fov = dest.fov; aplicar(); pintar(); }
    marcar(null);
  }
  encuadrar(); new ResizeObserver(() => { encuadrar(); pintar(); }).observe(host);

  // Puntero: levantar la sala y abrirla con un clic; o señalar a una persona
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(); let encima = null, encimaP = null;
  function rayo(e) { const r = renderer.domElement.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(m, camera); }
  function salaEn(e) { rayo(e); const hit = ray.intersectObjects(pick, false)[0]; return hit ? hit.object.userData.sala : null; }
  function personaEn(e) { if (!pickGente.length) return null; rayo(e); const hit = ray.intersectObjects(pickGente, false)[0]; return hit ? hit.object.userData.persona : null; }
  function proyectar(obj, alto) { const v = new THREE.Vector3(); obj.getWorldPosition(v); v.y += alto; v.project(camera); const w = host.clientWidth, h = host.clientHeight; return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, ok: v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02 }; }
  function pantalla(id) { return proyectar(salas.get(id).g, 1.6); }
  function marcar(id) {
    if (id === encima) return; encima = id;
    for (const [k, v] of salas) v.objetivo = k === id ? .35 : 0;
    o.onHover && o.onHover(id ? salas.get(id).s : null, id ? pantalla(id) : null); pintar();
  }
  const el = renderer.domElement;
  el.addEventListener('pointermove', e => {
    const p = personaEn(e);
    if (p !== encimaP) { encimaP = p; o.onPersona && o.onPersona(p ? presentes.get(p).userData.p : null, p ? proyectar(presentes.get(p), 1.7) : null); }
    if (o.hover !== false && vista === 'plano' && !p) marcar(salaEn(e)); else marcar(null);
    el.style.cursor = (p || encima || (o.onClick && vista !== 'plano')) ? 'pointer' : 'default';
  });
  el.addEventListener('pointerleave', () => { marcar(null); if (encimaP) { encimaP = null; o.onPersona && o.onPersona(null); } });
  el.addEventListener('click', e => {
    const p = personaEn(e); if (p && o.onPersonaClick) return o.onPersonaClick(presentes.get(p).userData.p);
    if (vista !== 'plano') return o.onClick && o.onClick(null);
    const id = salaEn(e); if (id && o.onClick) o.onClick(salas.get(id).s);
  });

  const clock = new THREE.Clock(); let parado = false, ultimo = 0;
  function pintar() { renderer.render(scene, camera); }
  function paso(t, dt) {
    if (viaje < 1) { viaje = Math.min(1, viaje + dt / 1.3); const k = viaje < .5 ? 4 * viaje ** 3 : 1 - Math.pow(-2 * viaje + 2, 3) / 2; cur.look.lerpVectors(desde.look, dest.look, k); cur.pos.lerpVectors(desde.pos, dest.pos, k); cur.fov = desde.fov + (dest.fov - desde.fov) * k; aplicar(); }
    for (const v of salas.values()) {
      v.alto += (v.objetivo - v.alto) * .18; v.g.position.y = v.alto;
      if (v.luz) { v.luz.material.opacity = .28 + Math.sin(t * 1.3 + v.s.x) * .08 + (v.objetivo ? .2 : 0); v.luz.scale.setScalar(.85 + v.s.nuevas * .06); }
      for (const p of v.gente) { const u = p.userData, a = u.a + t * u.v; p.position.x = Math.cos(a) * u.r; p.position.z = Math.sin(a) * u.r * .8; p.rotation.y = -a; p.position.y = .09 + Math.abs(Math.sin(t * 6 + u.a)) * .04; }
    }
    for (const p of paseo) { const u = p.userData, a = u.a + t * u.v; p.position.set(Math.cos(a) * u.r * 1.15, .09 + Math.abs(Math.sin(t * 6 + u.a)) * .05, Math.sin(a) * u.r); p.rotation.y = -a; }
    for (const [n, q] of [...presentes]) {
      const u = q.userData;
      if (u.salir) { u.salir -= dt * 2.5; q.scale.setScalar(Math.max(.01, u.salir * 1.7)); if (u.salir <= 0) { u.sala.g.remove(q); presentes.delete(n); const i = pickGente.indexOf(u.caja); if (i >= 0) pickGente.splice(i, 1); } continue; }
      if (u.nacer < 1) { u.nacer = Math.min(1, u.nacer + dt * 2); const k = u.nacer; q.scale.setScalar(1.7 * k * (1 + Math.sin(k * Math.PI) * .35)); }
      const a = u.a + t * u.v; q.position.set(Math.cos(a) * u.r, .09 + (u.saludo > 0 ? Math.abs(Math.sin(u.saludo * 12)) * .35 : 0), Math.sin(a) * u.r * .8); q.rotation.y = -a;
      if (u.saludo > 0) u.saludo -= dt;
    }
    yo.position.y = .09 + Math.abs(Math.sin(t * 2)) * .03; halo.material.opacity = .6 + Math.sin(t * 3) * .3;
  }
  function bucle() {
    if (parado) return; requestAnimationFrame(bucle);
    const t = clock.getElapsedTime(), dt = Math.min(.05, t - ultimo); ultimo = t;
    paso(t, dt); pintar(); o.onFrame && o.onFrame(t);
  }
  if (reduced) { setInterval(() => { paso(0, 1); pintar(); o.onFrame && o.onFrame(0); }, 400); paso(0, 1); pintar(); } else bucle();
  document.addEventListener('visibilitychange', () => { parado = document.hidden; if (!parado && !reduced) { ultimo = clock.getElapsedTime(); bucle(); } });

  // Retrato fijo de una sala (para usarlo como imagen del espacio)
  function retrato(id, w = 320, h = 220) {
    const s = salas.get(id); if (!s) return '';
    const c = new THREE.PerspectiveCamera(32, w / h, .1, 100); c.position.set(s.s.x + 5.5, 7.5, s.s.z + (s.s.z < 0 ? 7 : 8)); c.lookAt(s.s.x, .2, s.s.z);
    const prev = new THREE.Vector2(); renderer.getSize(prev); renderer.setSize(w, h, false); const vy = yo.visible; yo.visible = false;
    renderer.render(scene, c); const url = renderer.domElement.toDataURL('image/png');
    yo.visible = vy; renderer.setSize(prev.x, prev.y, false); pintar(); return url;
  }
  const cabeza = i => paseo[i] ? proyectar(paseo[i], 1.45) : null;
  const cabezaDe = n => presentes.has(n) ? proyectar(presentes.get(n), 1.7) : null;
  function saludar(n) { const q = presentes.get(n); if (q) q.userData.saludo = 1; }
  return { ponerAqui, marcar, pintar, retrato, ir, vista: () => vista, cabeza, paseantes: () => paseo.length, entra, sale, cabezaDe, saludar, presentes: () => [...presentes.keys()], encuadrar };
}
