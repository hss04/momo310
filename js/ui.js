/* 화면 공통 부품: 장면, 대화, 자막, 힌트, 작업지, 설정 */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const once = (node, type = 'click') => new Promise(r => node.addEventListener(type, r, { once: true }));

const STAR = '<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 63 36 95 39 71 61 78 93 50 76 22 93 29 61 5 39 37 36Z" fill="#f7c23c" stroke="#fff6df" stroke-width="7" stroke-linejoin="round"/><path d="M50 6 63 36 95 39 71 61 78 93 50 76 22 93 29 61 5 39 37 36Z" fill="none" stroke="#8a5a1c" stroke-width="2" stroke-linejoin="round"/></svg>';
const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
  wave: h => `<svg class="wave" viewBox="0 0 ${h.length * 6} 40" preserveAspectRatio="none" aria-hidden="true">${h.map((v, i) => `<rect x="${i * 6 + 1}" y="${20 - v * 19}" width="3.6" height="${Math.max(1.5, v * 38)}" rx="1.8"/>`).join('')}</svg>`
};

/* ── 모모 ── 눈을 그림에서 분리해 표정을 바꾼다 */
function momo({ led = '#7df3f4', mood = '' } = {}) {
  return el(`<div class="momo ${mood}" style="--led:${led}"><img src="assets/momo.webp" alt="모모" draggable="false"><svg viewBox="0 0 1254 1254" aria-hidden="true"><g class="e-line"><path d="M467 417 428 521"/><path d="M660 471 623 575"/></g><g class="e-arc"><path d="M408 500Q458 395 494 500"/><path d="M598 556Q650 448 686 552"/></g></svg></div>`);
}

/* ── 장면 ── */
const Scene = (() => {
  const world = $('#world'), inner = $('#inner'); let focus = 0.5, cur = '';
  function fit() {
    const W = innerWidth, H = innerHeight, w = Math.max(W, H * 16 / 9), h = w * 9 / 16, port = W < H;
    document.documentElement.style.setProperty('--u', port ? '9px' : Math.min(W / 100, H * 16 / 900) + 'px');
    document.body.classList.toggle('port', port);
    inner.style.width = w + 'px'; inner.style.height = h + 'px'; inner.style.marginTop = (H - h) / 2 + 'px'; inner.style.fontSize = w / 100 + 'px';
    world.scrollLeft = (w - W) * focus;
  }
  addEventListener('resize', fit); fit();
  addEventListener('pointermove', e => { if (calm || e.pointerType === 'touch' || document.body.classList.contains('port')) return; $('#bg').style.transform = `scale(1.025) translate(${(0.5 - e.clientX / innerWidth) * 0.9}%,${(0.5 - e.clientY / innerHeight) * 0.9}%)`; });
  // PC에서도 화면이 좁으면 끌어서 둘러볼 수 있다
  let drag = null; world.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && world.scrollWidth > world.clientWidth + 2) drag = [e.clientX, world.scrollLeft]; });
  addEventListener('pointermove', e => { if (drag) world.scrollLeft = drag[1] - e.clientX + drag[0]; }); addEventListener('pointerup', () => drag = null);
  async function set(name, { at = 0.5, amb, music, overlay = '', alt = '' } = {}) {
    focus = at; $('#hots').innerHTML = '';
    if (cur !== name) { cur = name; const im = new Image(); im.src = `assets/${name}.webp`; im.alt = alt; im.draggable = false; try { await im.decode(); } catch {} $('#bg').replaceChildren(im); }
    $('#over').innerHTML = overlay; document.body.dataset.scene = name; fit(); if (amb !== undefined) Sound.ambience(amb); if (music !== undefined) Sound.music(music); Fx.set(name);
  }
  /* 조사 지점: 좌표는 원본 그림(1672×941) 기준. 필수 지점을 모두 보면 끝난다 */
  function explore(spots) {
    return new Promise(done => {
      const left = new Set(spots.filter(s => s.need).map(s => s.id)); let busy = false; const layer = $('#hots');
      spots.forEach(s => {
        const b = el(`<button class="hot ${s.need ? 'need' : ''}" data-id="${s.id}" style="left:${s.x / 16.72}%;top:${s.y / 9.41}%;width:${s.w / 16.72}%;height:${s.h / 9.41}%"><i></i><span>${s.name}</span></button>`);
        b.onpointerenter = e => { if (e.pointerType === 'mouse') Sound.play('hover', { vol: 0.25, rev: 0 }); };
        b.onclick = async () => {
          if (busy || Talk.open) return; busy = true; layer.classList.add('busy'); Sound.play('click', { vol: 0.6 });
          const r = await s.run(b); if (r !== false) { left.delete(s.id); b.classList.add('seen'); if (s.gone) b.remove(); }
          busy = false; layer.classList.remove('busy'); if (!left.size) { layer.innerHTML = ''; done(); }
        };
        layer.append(b);
      });
    });
  }
  return { set, explore, look: x => { focus = x; world.scrollTo({ left: (world.scrollWidth - innerWidth) * x, behavior: 'smooth' }); } };
})();

/* ── 공기 중의 먼지와 눈 ── */
const Fx = (() => {
  const c = $('#fx'), g = c.getContext('2d'); let ps = [], kind = 'dust', on = !calm;
  function size() { c.width = innerWidth; c.height = innerHeight; } addEventListener('resize', size); size();
  function set() { ps = Array.from({ length: on ? 34 : 0 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.2 + Math.random(), p: Math.random() * 6 })); }
  let last = 0; function tick(t) { requestAnimationFrame(tick); if (!on || t - last < 33) return; last = t; g.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.y -= p.v * 0.0005; p.x += Math.sin(t / 2600 + p.p) * 0.0002; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } g.globalAlpha = 0.16 + 0.22 * Math.sin(t / 1500 + p.p) ** 2; g.fillStyle = '#ffe3ac'; g.beginPath(); g.arc(p.x * c.width, p.y * c.height, p.r * innerHeight / 800, 0, 7); g.fill(); } }
  requestAnimationFrame(tick); return { set };
})();

/* ── 대화 ── */
const Talk = (() => {
  const box = $('#say'), name = $('#who'), out = $('#txt'), sr = $('#sr'), face = $('#face'); let press = null, raf = 0;
  const bot = momo(); face.append(bot);
  const RATE = { '모모': [30, 45], '서윤': [38, 50], '시스템': [30, 40], '': [35, 50] };
  const segment = t => { t = t.normalize('NFC'); return window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(t)].map(s => s.segment) : Array.from(t); };
  function pause(ch, next) {
    if (ch === '…') return next === '…' ? 0 : 420 + Math.random() * 120;
    if (/[.!?]/.test(ch)) return /[.!?"”’]/.test(next || '') ? 0 : 210 + Math.random() * 80;
    if (/[,，·]/.test(ch)) return 130 + Math.random() * 45; return 0;
  }
  /* 글자를 하나씩 드러낸다. 자리는 미리 잡아 두어 줄바꿈이 흔들리지 않는다 */
  function type(node, text, who, { slow = false, mute = false, term = '' } = {}) {
    const ch = segment(text), on = document.createElement('span'), off = document.createElement('span'); off.className = 'off'; off.setAttribute('aria-hidden', 'true');
    node.replaceChildren(on, off); let i = 0, due = performance.now() + 60, live = true, fin; const done = new Promise(r => fin = r);
    const draw = () => { const s = ch.slice(0, i).join(''), k = term ? s.indexOf(term) : -1; if (k < 0) on.textContent = s; else { const m = document.createElement('b'); m.className = 'term'; m.textContent = term; on.replaceChildren(s.slice(0, k), m, s.slice(k + term.length)); } off.textContent = ch.slice(i).join(''); }; draw();
    const [a, b] = slow ? [55, 75] : RATE[who] || RATE[''];
    (function step(now) {
      if (!live) return; let moved = false; if (now - due > 400) due = now;
      while (i < ch.length && now >= due) { const c = ch[i++]; moved = true; if (!mute && !/[\s.,!?…·"“”‘’'()—:~]/.test(c)) Sound.blip(who); due += a + Math.random() * (b - a) + pause(c, ch[i]); }
      if (moved) draw(); if (i >= ch.length) { live = false; fin(); } else raf = requestAnimationFrame(step);
    })(performance.now());
    return { done, get live() { return live; }, skip() { if (!live) return; live = false; i = ch.length; draw(); Sound.stopBlips(); fin(); } };
  }
  const input = () => { if (press) press(); };
  box.addEventListener('click', e => { e.stopPropagation(); input(); }); $('#sayhit').addEventListener('click', input);
  addEventListener('keydown', e => { if (!api.open || !/^( |Enter|Spacebar)$/.test(e.key) || document.querySelector('dialog[open]')) return; e.preventDefault(); if (!e.repeat) input(); }, true);
  /* lines: [화자, 문장, {slow, snd, cap, mood, before, term}] term은 금색으로 보여 줄 강의 용어 */
  async function say(...lines) {
    api.open = true; $('#sayhit').hidden = false; document.body.classList.add('talking');
    for (const [who, text, o = {}] of lines) {
      if (o.before) await o.before();
      name.textContent = who; name.hidden = !who; box.dataset.who = who; box.classList.remove('ready'); box.classList.add('on');
      const m = who === '모모' && !o.noface; face.hidden = !m; if (m) bot.className = 'momo ' + (o.mood || '');
      if (o.snd) Sound.play(o.snd, { vol: o.sv ?? 0.7 }); if (o.cap) caption(o.cap); sr.textContent = (who ? who + '. ' : '') + text;
      const t = type(out, text, who, o); let lock = performance.now() + 110;
      await new Promise(next => {
        press = () => { const n = performance.now(); if (n < lock) return; if (t.live) { t.skip(); lock = n + 170; } else { press = null; next(); } };
        t.done.then(() => { box.classList.add('ready'); lock = Math.max(lock, performance.now() + 60); });
      });
      Sound.play('click', { vol: 0.16, rate: 1.2, rev: 0 });
    }
    api.open = false; box.classList.remove('on', 'ready'); $('#sayhit').hidden = true; document.body.classList.remove('talking'); await wait(160);
  }
  const api = { say, type, open: false }; return api;
})();
const say = Talk.say;

/* ── 소리 자막 ── 음소거 상태에서도 소리 단서를 읽을 수 있다 */
let capT; function caption(t, ms = 3600) { if (!Sound.vol.caption && !Sound.vol.mute) return; const c = $('#cap'); c.textContent = '♪ ' + t; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), ms); }

/* ── 힌트 ── 눌렀을 때만, 한 단계씩 */
const Hint = (() => {
  let list = [], n = 0; const b = $('#hintbtn'), p = $('#hint'); let t;
  b.onclick = () => { if (!list.length || Talk.open) return; const i = Math.min(n, list.length - 1); n++; p.querySelector('b').textContent = `힌트 ${i + 1}/${list.length}`; p.querySelector('span').textContent = list[i]; p.classList.add('on'); Sound.play('page', { vol: 0.4 }); clearTimeout(t); t = setTimeout(hide, 12000); };
  const hide = () => p.classList.remove('on'); p.onclick = hide;
  return { set(...a) { list = a; n = 0; hide(); b.hidden = !a.length; } };
})();

/* ── 작업지 ── 퍼즐이 놓이는 종이 */
const Work = (() => {
  const w = $('#work'); let line;
  return {
    open(html, cls = '') {
      const s = el(`<section class="sheet ${cls}">${html}<p class="memo" role="status"></p></section>`); w.replaceChildren(s); w.classList.add('on'); w.scrollTop = 0; document.body.classList.add('working'); Sound.play('paper', { vol: 0.35 }); return s;
    },
    memo(text, tone = '') { const m = $('.memo', w); if (!m) return; if (line) line.skip(); m.className = 'memo ' + tone; if (tone === 'no') { Sound.play('wrong', { vol: 0.5 }); const s = $('.sheet', w); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); } line = Talk.type(m, text, ''); return line.done; },
    async close() { if (line) line.skip(); w.classList.remove('on'); document.body.classList.remove('working'); await wait(320); w.innerHTML = ''; }
  };
})();

/* 끌어서 놓기: 마우스와 터치를 함께 처리. 움직이지 않으면 tap */
function draggable(node, { start, move, drop, tap }) {
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', e => {
    if (e.button || node.disabled) return; const x0 = e.clientX, y0 = e.clientY; let moved = false; try { node.setPointerCapture(e.pointerId); } catch {}
    const mv = v => { const dx = v.clientX - x0, dy = v.clientY - y0; if (!moved && Math.hypot(dx, dy) < 6) return; if (!moved) { moved = true; node.classList.add('drag'); start && start(v); } move && move(v, dx, dy); };
    const up = v => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); node.classList.remove('drag'); if (moved) { node._drag = performance.now(); drop && drop(v, v.type === 'pointercancel'); } };
    node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
  if (tap) node.addEventListener('click', e => { if (node._drag && performance.now() - node._drag < 250) return; tap(e); });
}
/* 끌기를 마친 직후의 빠른 탭은 브라우저가 click을 보내지 않을 때가 있다. 오지 않으면 대신 한 번 누른다 */
(() => {
  const S = 'button,[role=button]'; let down = null, sent = null;
  addEventListener('pointerdown', e => { down = e.pointerType === 'touch' && e.isPrimary ? { n: e.target.closest?.(S), x: e.clientX, y: e.clientY } : null; }, true);
  addEventListener('pointerup', e => {
    const d = down; down = null; if (!d || !d.n || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - (d.n._drag || -1e4) < 250) return;
    sent = { n: d.n, t: setTimeout(() => { if (!sent || sent.n !== d.n) return; sent.late = performance.now(); if (d.n.isConnected && !d.n.disabled) d.n.click(); }, 60) };
  }, true);
  addEventListener('click', e => { if (!e.isTrusted || !sent) return; if (sent.late) { if (performance.now() - sent.late < 400 && sent.n.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } } else clearTimeout(sent.t); sent = null; }, true);
})();
const under = (e, sel) => document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest(sel)).find(Boolean);

/* ── 장면 전환과 장 제목 ── */
const Veil = {
  async on(ms = 600) { $('#veil').classList.add('on'); await wait(ms); }, async off() { $('#veil').classList.remove('on'); await wait(500); },
  async chapter(n, title, place) {
    await this.on(); const v = $('#veil div'); v.innerHTML = `${STAR}<small>CHAPTER ${n}</small><h2>${title}</h2><p>${place}</p>`; v.className = 'show'; Sound.play('page', { vol: 0.5 });
    await Promise.race([wait(2300), once($('#veil'))]); v.className = ''; await wait(350); v.innerHTML = ''; $('#place').textContent = `${n}장  ${title}`;
  }
};

/* ── 설정 ── */
(() => {
  const d = $('#set'), rows = [['music', '배경음악'], ['amb', '환경음'], ['sfx', '효과음'], ['type', '대사 타건음']];
  $('#vols').innerHTML = rows.map(([k, n]) => `<label><span>${n}</span><input type="range" min="0" max="1" step="0.05" data-k="${k}" aria-label="${n} 볼륨"></label>`).join('');
  $$('input[data-k]', d).forEach(i => { i.value = Sound.vol[i.dataset.k]; i.oninput = () => { Sound.vol[i.dataset.k] = +i.value; Sound.apply(); }; i.onchange = () => i.dataset.k === 'type' ? Sound.blip('서윤') : i.dataset.k === 'sfx' && Sound.play('link'); });
  const m = $('#mute'), c = $('#caps'); m.checked = Sound.vol.mute; c.checked = Sound.vol.caption;
  const sync = () => { $('#mutebtn').classList.toggle('off', Sound.vol.mute); $('#mutebtn').setAttribute('aria-pressed', Sound.vol.mute); m.checked = Sound.vol.mute; };
  m.onchange = () => { Sound.vol.mute = m.checked; Sound.apply(); sync(); }; c.onchange = () => { Sound.vol.caption = c.checked; Sound.apply(); };
  $('#mutebtn').onclick = () => { Sound.vol.mute = !Sound.vol.mute; Sound.apply(); sync(); }; sync();
  $('#setbtn').onclick = () => { Sound.play('click', { vol: 0.5 }); d.showModal(); }; $('#setclose').onclick = () => d.close(); $('#home').onclick = () => location.href = location.pathname;
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
})();
