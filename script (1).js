/* ==========================================================
   ÁLBUM DIGITAL ROMÂNTICO — script.js
   1) EDITE A CONFIGURAÇÃO ABAIXO (textos padrão, lugares, etc.)
   2) Fotos: coloque em assets/fotos/<id>.jpg  (ex.: capa.jpg)
   3) Música padrão (opcional): assets/musicas/musica.mp3
   ========================================================== */
const CFG = {
  paginas: [
    { k: 'carta',    n: 'Para você',               t: 'carta' },
    { k: 'hist',     n: 'Nossa história',          t: 'texto', txt: 'Escreva aqui a sua história.' },
    { k: 'cabine',   n: 'Cabine de fotos',         t: 'cabine' },
    { k: 'dic',      n: 'Dicionário do amor',      t: 'dic', itens: [['Amor', 'Uma palavra pequena para um sentimento imenso.'], ['Palavra 2', 'Significado 2'], ['Palavra 3', 'Significado 3']] },
    { k: 'porque',   n: 'Por que eu te amo',       t: 'cartoes', qtd: 6 },
    { k: 'retrato',  n: 'Nosso retrato',           t: 'retrato' },
    { k: 'musica',   n: 'Nossa música',            t: 'musica' },
    { k: 'luz',      n: 'Apague a luz',            t: 'luz' },
    { k: 'momentos', n: 'Todos os nossos momentos',t: 'mural', qtd: 6 },
    { k: 'destinos', n: 'Onde já fomos e onde queremos ir', t: 'destinos', lugares: [['Já visitamos', 'Lugar 1', 'data'], ['Já visitamos', 'Lugar 2', 'data'], ['Queremos conhecer', 'Lugar 3', 'sonho']] },
    { k: 'fim',      n: 'Para sempre',             t: 'fim' }
  ]
};

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
let TX = load('album_textos'); // textos editados (ficam só neste navegador)
const E = (k, d, t = 'p') => `<${t} data-k="${k}">${TX[k] ?? d}</${t}>`; // texto editável
const P = (id, r = '4/5', c = '') => `<div class="slot ${c}" data-id="${id}" style="aspect-ratio:${r}"></div>`; // espaço de foto

/* ---------- IndexedDB para as fotos escolhidas no aparelho ---------- */
const DB = new Promise(res => { try { const q = indexedDB.open('album', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => res(q.result); q.onerror = () => res(null); } catch (e) { res(null); } });
const idb = async (m, k, v) => { const d = await DB; if (!d) return; return new Promise(r => { const s = d.transaction('f', m === 'get' ? 'readonly' : 'readwrite').objectStore('f'); const q = m === 'get' ? s.get(k) : s.put(v, k); q.onsuccess = () => r(q.result); q.onerror = () => r(); }); };
const PH = id => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="100%" height="100%" fill="#4a0f1c"/><text x="50%" y="47%" fill="#d9b36c" font-size="24" text-anchor="middle" font-family="serif">${id}</text><text x="50%" y="55%" fill="#d9b36c" font-size="14" text-anchor="middle" font-family="serif">coloque em assets/fotos/${id}.jpg</text></svg>`);
async function fill(s) {
  const id = s.dataset.id, b = await idb('get', id), i = new Image();
  i.alt = id; i.onerror = () => { i.onerror = null; i.src = PH(id); };
  i.src = b ? URL.createObjectURL(b) : `assets/fotos/${id}.jpg`;
  s.innerHTML = ''; s.append(i);
}

/* ---------- modelos de página ---------- */
let n = 0; const ph = () => P('cabine-' + String(++n).padStart(2, '0'), '1/1');
const R = {
  carta: () => `<div class="paper">${E('carta_t', 'Meu amor,', 'h2')}${E('carta', 'Escreva aqui a sua declaração. Toque em ✎ para editar.')}</div>${P('carta', '1/1', 'pol')}`,
  texto: p => E(p.k + '_t', p.n, 'h2') + E(p.k, p.txt),
  cabine: () => { n = 0; return `<h2>Cabine de fotos</h2><div class="booth"><div class="cur l"></div><div class="cur r"></div><div class="sign">★ PHOTO BOOTH ★</div>
    <div class="row">${ph()}</div><div class="row">${ph()}${ph()}</div>
    <div class="row strip">${ph()}${ph()}${ph()}${ph()}</div>
    <div class="row">${P('cabine-08', '3/4')}${P('cabine-09', '3/4')}${P('cabine-10', '3/4')}</div>
    <div class="row">${P('cabine-11', '4/5', 'pol')}</div></div>`; },
  dic: p => `<div class="shelf"></div><h2>${p.n}</h2><dl class="open-book">${p.itens.map((x, i) => `<dt data-k="dw${i}">${TX['dw' + i] ?? x[0]}</dt><dd data-k="dd${i}">${TX['dd' + i] ?? x[1]}</dd>`).join('')}</dl><div class="shelf"></div>`,
  cartoes: p => `<h2>${p.n}</h2><div class="cards">${Array.from({ length: p.qtd }, (_, i) => E('mot' + i, 'Motivo ' + (i + 1), 'div').replace('<div', '<div class="card"')).join('')}</div>`,
  retrato: () => `<h2>Nosso retrato</h2>${P('retrato', '3/4', 'pol')}<div class="row">${P('retrato-02', '1/1')}${P('retrato-03', '1/1')}</div>`,
  musica: () => `<div class="in night" style="height:auto;width:100%"><div class="moon"></div><h2>Nossa música</h2>
    <div class="player"><b id="mnome">Nenhuma música escolhida</b><label class="btn">Escolher MP3 do celular<input id="mfile" type="file" accept="audio/*" hidden></label>
    <button id="mplay">▶ Tocar</button><input id="mprog" type="range" min="0" max="100" value="0"><small id="mtempo">0:00 / 0:00</small>
    <input id="mvol" type="range" min="0" max="1" step=".05" value=".8" aria-label="Volume"></div></div>`,
  luz: () => `<h2>Apague a luz</h2><div class="room" id="room"><div class="stars"></div>${E('luz_m', 'Mesmo no escuro, eu te encontro.', 'p').replace('<p', '<p class="msg"')}${P('luz-01', '4/5')}<button class="btn" id="lbtn">💡 Apagar a luz</button><div class="shade"></div></div>`,
  mural: p => `<h2>${p.n}</h2><div class="mural">${Array.from({ length: p.qtd }, (_, i) => `<figure style="--r:${(i % 2 ? 2 : -2)}deg">${P('memoria-' + String(i + 1).padStart(2, '0'), '1/1')}${E('leg' + i, 'Legenda · data', 'figcaption')}</figure>`).join('')}</div>`,
  destinos: p => `<h2>Nossos destinos</h2>${p.lugares.map((l, i) => `<div class="sign-wood" style="--r:${i % 2 ? 1.5 : -1.5}deg"><small>${l[0]}</small>${E('lug' + i, l[1] + ' — ' + l[2], 'span')}</div>`).join('')}<div class="row">${P('viagem-01', '1/1')}${P('viagem-02', '1/1')}</div>`,
  fim: () => `<h2 style="font-size:2.6rem">Para sempre</h2>${E('fim_m', 'Escreva aqui a sua mensagem final.')}<button class="btn" id="fechar">Fechar o livro</button>`
};

/* ---------- montagem do livro ---------- */
const pages = [{ k: 'sum', n: 'Sumário', t: 'sum' }, ...CFG.paginas];
let cur = 0, edit = false;
$('#pages').innerHTML = pages.map(p => `<article class="pg fut" data-t="${p.t}"><div class="in">${p.t === 'sum'
  ? `<h2>Sumário</h2><ul class="toc"><li data-go="-1"><span>Capa</span><b>1</b></li>${pages.map((q, i) => i ? `<li data-go="${i}"><span>${q.n}</span><b>${i + 2}</b></li>` : '').join('')}</ul>`
  : R[p.t](p)}</div></article>`).join('');
$$('.slot').forEach(fill);

function go(i) {
  cur = Math.max(0, Math.min(pages.length - 1, i));
  $$('.pg').forEach((el, j) => el.className = 'pg ' + (j < cur ? 'past' : j > cur ? 'fut' : ''));
  $('#pg').textContent = `Página ${cur + 2} de ${pages.length + 1}`;
  $('#bar').style.width = ((cur + 1) / pages.length * 100) + '%';
  const b = $('.booth'); if (b) { b.classList.remove('open'); if (pages[cur].t === 'cabine') setTimeout(() => b.classList.add('open'), 300); }
}
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#toc').onclick = () => go(0);
$$('[data-go]').forEach(li => li.onclick = () => +li.dataset.go < 0 ? closeBook() : go(+li.dataset.go));
let sx = 0; $('#pages').addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
$('#pages').addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); });

/* ---------- capa e fechamento ---------- */
const cover = $('#cover');
cover.onclick = () => { cover.classList.add('open'); $('#book').hidden = false; go(0); };
function closeBook() { cover.classList.remove('open'); $('#book').hidden = true; }
$('#fechar').onclick = closeBook;

/* ---------- apagar a luz ---------- */
$('#lbtn').onclick = () => { const r = $('#room'); r.classList.toggle('dark'); $('#lbtn').textContent = r.classList.contains('dark') ? '💡 Acender a luz' : '💡 Apagar a luz'; };

/* ---------- música (continua tocando entre páginas) ---------- */
const aud = $('#aud'), fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
$('#mfile').onchange = e => { const f = e.target.files[0]; if (!f) return; aud.src = URL.createObjectURL(f); $('#mnome').textContent = f.name.replace(/\.[^.]+$/, ''); aud.play().catch(() => { }); };
$('#mplay').onclick = () => { if (!aud.src) aud.src = 'assets/musicas/musica.mp3'; aud.paused ? aud.play().catch(() => { $('#mnome').textContent = 'Escolha um MP3'; }) : aud.pause(); };
aud.onplay = () => $('#mplay').textContent = '⏸ Pausar'; aud.onpause = () => $('#mplay').textContent = '▶ Tocar';
aud.ontimeupdate = () => { $('#mprog').value = aud.duration ? aud.currentTime / aud.duration * 100 : 0; $('#mtempo').textContent = fmt(aud.currentTime) + ' / ' + fmt(aud.duration); };
$('#mprog').oninput = e => { if (aud.duration) aud.currentTime = e.target.value / 100 * aud.duration; };
$('#mvol').oninput = e => aud.volume = e.target.value; aud.volume = .8;

/* ---------- modo edição (✎): textos e fotos ficam salvos SÓ neste navegador/aparelho ---------- */
$('#edit').onclick = () => {
  edit = !edit; document.body.classList.toggle('edit', edit);
  $$('[data-k]').forEach(el => el.contentEditable = edit);
  if (edit) alert('Modo edição: toque nos textos para editar e nas fotos para trocar.\nAtenção: o que você salva fica apenas neste navegador e NÃO é enviado para outros aparelhos. Para todos verem, coloque as fotos na pasta assets/fotos e os textos em script.js, e publique de novo.');
};
document.addEventListener('input', e => { const k = e.target.dataset?.k; if (k && edit) { TX[k] = e.target.innerHTML; try { localStorage.setItem('album_textos', JSON.stringify(TX)); } catch (x) { } } });
document.addEventListener('click', e => {
  const s = e.target.closest('.slot'); if (!s || !edit) return;
  const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const u = URL.createObjectURL(f), m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div><img src="${u}"><br><button class="btn" id="ok">Usar esta foto</button><button class="btn" id="no">Cancelar</button></div>`; document.body.append(m);
    $('#no', m).onclick = () => m.remove(); $('#ok', m).onclick = async () => { await idb('put', s.dataset.id, f); fill(s); m.remove(); }; };
  inp.click();
});

/* ---------- partículas douradas (leves) ---------- */
(() => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = $('#fx'), x = c.getContext('2d'); let W, H; const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; rs(); addEventListener('resize', rs);
  const ps = Array.from({ length: 35 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, v: Math.random() * .4 + .1 }));
  (function t() { x.clearRect(0, 0, W, H); ps.forEach(p => { p.y -= p.v; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } x.fillStyle = 'rgba(217,179,108,.6)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }); requestAnimationFrame(t); })(); })();

/* ---------- pétalas/corações caindo (leve: só 12 elementos) ---------- */
(() => { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 12; i++) { const p = document.createElement('span'); p.className = 'petal'; p.textContent = ['❀', '♥', '✿'][i % 3];
    p.style.cssText = `left:${Math.random() * 100}vw;font-size:${10 + Math.random() * 12}px;color:${i % 2 ? '#e8a0b0' : '#d9b36c'};animation-duration:${9 + Math.random() * 8}s;animation-delay:${-Math.random() * 14}s;--dx:${(Math.random() - .5) * 120}px`;
    document.body.append(p); } })();
