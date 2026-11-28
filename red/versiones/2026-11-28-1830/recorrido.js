// Recorrido explicado: una tarjeta que cuenta cada idea y la enseña en el campus. Solo para quien prueba el boceto.
export function montarRecorrido({ clave, pasos, limpiar }) {
  const st = document.createElement('style');
  st.textContent = `.reco{position:fixed;left:16px;bottom:16px;width:min(390px,calc(100% - 32px));z-index:70;background:rgba(251,248,242,.98);border-radius:20px;box-shadow:0 14px 44px rgba(36,33,58,.3);font:14.5px/1.5 Inter,system-ui;color:#24213a;display:flex;flex-direction:column;max-height:calc(100dvh - 32px)}
  .reco header{display:flex;align-items:center;gap:8px;padding:12px 14px 4px}.reco header small{color:#6b6780;font-weight:600}.reco header b{font:700 17px 'Bricolage Grotesque',Inter,system-ui;flex:1}
  .reco header button{border:0;background:rgba(36,33,58,.08);border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:15px;flex:none}
  .reco .txt{padding:2px 16px 8px;overflow:auto}.reco .txt p{margin:0 0 8px}.reco .txt .ojo{background:#eef1fb;border-radius:10px;padding:6px 10px;font-size:13.5px}
  .reco .barra{height:4px;background:rgba(36,33,58,.08);margin:0 16px;border-radius:4px}.reco .barra i{display:block;height:100%;background:#ff8a6b;border-radius:4px;transition:width .3s}
  .reco nav{display:flex;gap:8px;padding:10px 14px 14px}.reco nav button{border:0;border-radius:999px;padding:9px 16px;font:700 14px Inter,system-ui;cursor:pointer}
  .reco nav .ant{background:rgba(36,33,58,.08);color:#24213a}.reco nav .sig{background:#24213a;color:#fff;margin-left:auto}
  .reco.mini .txt,.reco.mini .barra,.reco.mini nav{display:none}
  .reco-abrir{position:fixed;left:16px;bottom:16px;z-index:70;border:0;border-radius:999px;padding:10px 16px;font:700 14px Inter,system-ui;background:#24213a;color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(36,33,58,.25);display:none}
  @media (max-width:760px){.reco{left:8px;right:8px;width:auto;top:8px;bottom:auto;max-height:46dvh}.reco-abrir{top:8px;bottom:auto;left:8px}.reco.abajo{top:auto;bottom:8px;max-height:38dvh}}`;
  document.head.appendChild(st);
  const el = document.createElement('section'); el.className = 'reco'; el.setAttribute('aria-label', 'Recorrido explicado'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<header><small class="n"></small><b class="t"></b><button class="min" aria-label="Encoger">—</button><button class="x" aria-label="Salir del recorrido">✕</button></header><div class="txt"></div><div class="barra"><i></i></div><nav><button class="ant">← Anterior</button><button class="sig">Siguiente →</button></nav>`;
  const re = document.createElement('button'); re.className = 'reco-abrir'; re.textContent = '▶ Seguir el recorrido';
  document.body.append(el, re);
  let i = 0; try { i = Math.min(pasos.length - 1, +localStorage.getItem(clave) || 0); } catch {}
  const ir = async k => {
    i = Math.max(0, Math.min(pasos.length - 1, k)); try { localStorage.setItem(clave, i); } catch {}
    const p = pasos[i]; el.querySelector('.n').textContent = `${i + 1}/${pasos.length}`; el.querySelector('.t').textContent = p.t;
    el.querySelector('.txt').innerHTML = p.d; el.querySelector('.txt').scrollTop = 0; el.querySelector('.barra i').style.width = ((i + 1) / pasos.length * 100) + '%';
    el.querySelector('.ant').style.visibility = i ? 'visible' : 'hidden'; el.querySelector('.sig').textContent = i === pasos.length - 1 ? 'Terminar ✓' : 'Siguiente →';
    el.classList.remove('mini'); el.classList.toggle('abajo', !!p.abajo); el.querySelector('.min').textContent = '—';
    try { limpiar && limpiar(); } catch {}
    if (p.hacer) setTimeout(() => { try { p.hacer(); } catch (e) { console.warn('recorrido', e); } }, 350);
  };
  el.querySelector('.ant').onclick = () => ir(i - 1);
  el.querySelector('.sig').onclick = () => { if (i === pasos.length - 1) { el.style.display = 'none'; re.style.display = 'block'; re.textContent = '▶ Volver al recorrido'; try { localStorage.setItem(clave, 0); } catch {} i = -1; } else ir(i + 1); };
  el.querySelector('.min').onclick = () => { const m = el.classList.toggle('mini'); el.querySelector('.min').textContent = m ? '＋' : '—'; };
  el.querySelector('.x').onclick = () => { el.style.display = 'none'; re.style.display = 'block'; };
  re.onclick = () => { el.style.display = 'flex'; re.style.display = 'none'; ir(i < 0 ? 0 : i); };
  setTimeout(() => ir(i), 1500);
}
