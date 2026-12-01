// Guía de prueba de los bocetos: solo para Mario y las colaboradoras.
// El alumnado no la tendrá: el mundo se descubre poco a poco.
export function montarGuia({ clave, titulo, intro, pasos, borrar = [], version = '' }) {
  const css = document.createElement('style');
  css.textContent = `
  .guia-btn{position:fixed;left:16px;bottom:58px;z-index:40;border:0;border-radius:999px;padding:9px 15px;font:700 13.5px Inter,system-ui;cursor:pointer;background:#24213a;color:#fff;box-shadow:0 6px 18px rgba(36,33,58,.25)}
  .guia-btn b{display:inline-block;margin-left:6px;background:#ff8a6b;border-radius:999px;padding:0 7px;font-size:12px}
  .guia{position:fixed;left:16px;top:16px;bottom:16px;width:360px;z-index:45;background:rgba(251,248,242,.98);border-radius:20px;box-shadow:0 12px 40px rgba(36,33,58,.25);display:none;flex-direction:column;font:14px/1.45 Inter,system-ui;color:#24213a}
  .guia.ver{display:flex}
  .guia header{padding:16px 18px 10px;border-bottom:1px solid rgba(36,33,58,.1)}
  .guia header b{font:700 18px 'Bricolage Grotesque',Inter,system-ui}.guia header p{margin:6px 0 0;color:#6b6780;font-size:13px}
  .guia .x{position:absolute;right:12px;top:12px;border:0;background:rgba(36,33,58,.07);border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:15px}
  .guia ol{list-style:none;margin:0;padding:8px 12px 16px;overflow:auto;flex:1}
  .guia li{padding:10px 8px;border-bottom:1px solid rgba(36,33,58,.07);display:grid;grid-template-columns:26px 1fr;gap:4px 8px}
  .guia li input{width:18px;height:18px;margin-top:2px;accent-color:#2f7d5b}
  .guia li b{font-size:14px}.guia li.hecho b{text-decoration:line-through;color:#8a8698}
  .guia li p{grid-column:2;margin:0;color:#4d4960;font-size:13px}
  .guia li .acc{grid-column:2;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
  .guia li .acc button{border:1px solid rgba(36,33,58,.15);background:#fff;border-radius:999px;padding:4px 11px;font:600 12.5px Inter,system-ui;cursor:pointer}
  .guia footer{padding:10px 18px;border-top:1px solid rgba(36,33,58,.1);font-size:12px;color:#6b6780;display:flex;justify-content:space-between;align-items:center}
  .guia footer button{border:0;background:none;color:#6b6780;text-decoration:underline;cursor:pointer;font:inherit}
  @media (max-width:760px){.guia{left:8px;right:8px;width:auto;top:auto;height:62vh;height:62dvh}.guia-btn{bottom:auto;top:62px;left:16px;padding:6px 11px;font-size:12px}}
  body.guia-abierta .izqcol{visibility:hidden}`;
  document.head.appendChild(css);
  let hechos = {}; try { hechos = JSON.parse(localStorage.getItem(clave)) || {}; } catch {}
  const guardar = () => { try { localStorage.setItem(clave, JSON.stringify(hechos)); } catch {} };
  const btn = document.createElement('button'); btn.className = 'guia-btn'; btn.setAttribute('aria-controls', 'guia');
  const panel = document.createElement('aside'); panel.className = 'guia'; panel.id = 'guia'; panel.setAttribute('aria-label', titulo);
  panel.innerHTML = `<header><b>🧭 ${titulo}</b><p>${intro}</p><button class="x" aria-label="Cerrar la guía">✕</button></header><ol></ol><footer><span><span id="guiaCuenta"></span>${version ? ' · versión ' + version : ''}</span><button id="guiaReset">Empezar de cero</button></footer>`;
  document.body.append(btn, panel);
  const ol = panel.querySelector('ol');
  pasos.forEach((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<input type="checkbox" aria-label="Hecho: ${p.t}"><b>${i + 1}. ${p.t}${p.nuevo ? ' <em style="font-style:normal;font-size:11px;background:#ff8a6b;color:#24213a;border-radius:999px;padding:1px 7px;margin-left:4px">nuevo</em>' : ''}</b><p>${p.d}</p>${p.acc ? '<div class="acc"></div>' : ''}`;
    const cb = li.querySelector('input'); cb.checked = !!hechos[p.t]; li.classList.toggle('hecho', cb.checked);
    cb.onchange = () => { hechos[p.t] = cb.checked; li.classList.toggle('hecho', cb.checked); guardar(); cuenta(); };
    (p.acc || []).forEach(([txt, f]) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { if (matchMedia('(max-width:760px)').matches) cerrar(); try { f(); } catch (e) { console.warn(e); } }; li.querySelector('.acc').appendChild(b); });
    ol.appendChild(li);
  });
  const cuenta = () => { const n = pasos.filter(p => hechos[p.t]).length; panel.querySelector('#guiaCuenta').textContent = `${n} de ${pasos.length} probados`; btn.innerHTML = `🧭 Guía de prueba <b>${n}/${pasos.length}</b>`; };
  const abrir = () => { panel.classList.add('ver'); document.body.classList.add('guia-abierta'); btn.style.display = 'none'; };
  const cerrar = () => { panel.classList.remove('ver'); document.body.classList.remove('guia-abierta'); btn.style.display = ''; };
  btn.onclick = abrir; panel.querySelector('.x').onclick = cerrar;
  panel.querySelector('#guiaReset').onclick = () => { try { [clave, ...borrar].forEach(k => localStorage.removeItem(k)); } catch {} location.reload(); };
  cuenta();
  try { if (!localStorage.getItem(clave + '-vista')) { localStorage.setItem(clave + '-vista', '1'); setTimeout(abrir, 1500); } } catch {}
  return { abrir, cerrar };
}

// Aviso de versión nueva: el enlace es siempre el mismo; si hay una versión más reciente, lo dice
export function avisoVersion(actual) {
  const ver = async () => {
    try {
      const v = (await (await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' })).text()).trim();
      if (v && v !== actual && !document.getElementById('avisoVer')) {
        const b = document.createElement('button'); b.id = 'avisoVer'; b.textContent = '✨ Hay una versión nueva del boceto · toca para cargarla';
        b.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:70;border:0;border-radius:999px;padding:10px 18px;font:700 14px Inter,system-ui;background:#2f7d5b;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.2)';
        b.onclick = () => location.replace(location.pathname + '?v=' + encodeURIComponent(v)); document.body.appendChild(b);
      }
    } catch {}
  };
  setTimeout(ver, 4000); setInterval(ver, 120000);
}
