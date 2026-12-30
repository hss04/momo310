/* 3장. 마지막 식사 — 정보가 더해질 때마다 해석을 다시 표시한다 */
CH[3] = async () => {
  await Scene.set('cafeteria', { amb: 'cafe', music: 'warm', at: 0.35, alt: '저녁의 참슬기식당. 셔터가 내려간 배식대와 긴 탁자' }); await Veil.off();
  await say(['시스템', '17시 42분 기록 복구 시작.'], ['시스템', '대화 문자 2건. 사진과 소리는 손상.']); Sound.ambLevel(0.5);
  await say(['서윤', '드디어 졸업이네.', { slow: 1 }], ['서윤', '정말 좋다.', { slow: 1 }]);
  await say(['', '모모가 열네 번 다시 본 기록은 이 두 문장으로 시작한다.']);
  const p1 = await pad('말만 남은 기록', '이 두 문장만 보면, 서윤의 마음은 어디쯤일까요? 별을 놓아 보세요.', null, () => null, ['“드디어 졸업이네.”', '“정말 좋다.”']); Save.put({ p1, p2: null });
  await say(['', '여기까지만 읽으면 그렇게 보인다. 손상된 사진을 닦아 보자.']);
  await wipe(); await say(['', '졸업 짐이 담긴 상자. 서윤의 손이 모모의 사진 액자에 머물러 있다.']);
  await silence();
  await say(['서윤', '…….', { slow: 1 }], ['서윤', '이 사진은 가져가야겠다.', { slow: 1 }], ['모모', '……?', { mood: 'ask' }]);
  const p2 = await pad('다시 이어진 기록', '이제 세 가지 기록이 모두 있습니다. 서윤의 마음을 다시 표시해 보세요.', p1, ([x, y]) => x < 0.42 ? (y < 0.42 ? '말도 행동도 설명되지 않는 자리다.' : '그렇다면 “정말 좋다”는 말은 왜 했을까. 말도 하나의 기록이다.') : y < 0.3 ? '그렇다면 액자에 머문 손과 멈춘 소리는 무엇일까.' : null, ['“정말 좋다.”', '액자에 머문 손', '1.6초의 멈춤']); Save.put({ p2 });
  await say(['', '하나씩 볼 때는 몰랐다. 합쳐 놓으니 같은 말도 다르게 읽힌다.'], ['', '좋았고, 아쉬웠을지도 모른다. 둘은 함께 있을 수 있다.'], ['', '다만 이것은 기록이 허락하는 짐작일 뿐, 서윤에게 물어본 답은 아니다.']);
  await say(['시스템', '모모의 감정 판정 기록. 말만 읽음. 기쁨 100%.'], ['시스템', '말, 사진, 소리를 융합해 다시 읽음. 판정 취소.', { term: '융합' }], ['시스템', '다시 재생. 판정 취소.'], ['', '모모는 열네 번 판정했고, 열네 번 취소했다.', { slow: 1 }], ['서윤', '모모는 제 말만 들은 게 아니었네요.'], ['서윤', '저는 그냥…… 좋다고만 했는데.', { slow: 1 }]);
};
/* 해석판: 가로는 기쁨, 세로는 아쉬움. 점수가 아니라 범위로 답한다 */
async function pad(title, lead, ghost, judge, ev) {
  const s = Work.open(`<h3>${title}</h3><p class="lead">${lead}</p><div class="padrow"><ul class="ev">${ev.map(e => `<li>${e}</li>`).join('')}</ul><div class="pad" tabindex="0" role="application" aria-label="해석판. 화살표 키로 별을 옮길 수 있습니다"><span class="ax x">기쁨 →</span><span class="ax y">아쉬움 →</span>${ghost ? `<i class="ghost" style="left:${ghost[0] * 100}%;bottom:${ghost[1] * 100}%"><em>처음</em></i>` : ''}<i class="tok ${ghost ? 'wide' : ''}">${STAR}</i></div></div><div class="btns"><button class="b gold ok" disabled>${ghost ? '이렇게 다시 읽는다' : '이렇게 읽힌다'}</button></div>`, 'narrow');
  const p = $('.pad', s), t = $('.tok', s), ok = $('.ok', s); let v = null; const put = a => { v = a.map(n => clamp(n, 0.04, 0.96)); t.style.left = v[0] * 100 + '%'; t.style.bottom = v[1] * 100 + '%'; t.classList.add('on'); ok.disabled = false; };
  const mv = e => { const r = p.getBoundingClientRect(); put([(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]); };
  p.style.touchAction = 'none'; p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); mv(e); p.onpointermove = mv; }); p.addEventListener('pointerup', () => { p.onpointermove = null; Sound.play('put', { vol: 0.4 }); }); p.addEventListener('pointercancel', () => p.onpointermove = null);
  p.onkeydown = e => { const d = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (d) { e.preventDefault(); const b = v || [0.5, 0.5]; put([b[0] + d[0], b[1] + d[1]]); } };
  Hint.set(...(ghost ? ['세 기록을 모두 설명할 수 있는 자리를 찾아봐.', '“정말 좋다”는 기쁨 쪽으로, 액자에 머문 손은 아쉬움 쪽으로 별을 끌어당겨.'] : ['정답은 없어. 두 문장만 읽었을 때 드는 느낌대로 놓으면 돼.'])); Work.memo(ghost ? '새 기록이 처음의 해석을 지우는 것은 아니다. 함께 놓고 본다.' : '오른쪽으로 갈수록 기쁘고, 위로 갈수록 아쉽다.');
  await new Promise(done => ok.onclick = () => { const no = judge(v); if (no) return Work.memo(no, 'no'); done(); });
  Sound.play('put'); if (ghost) { p.classList.add('done'); Sound.play('clue', { delay: 0.3 }); await Work.memo('한 점이 아니라 넓은 자리. 기쁨과 아쉬움이 함께 들어 있다.', 'ok'); await wait(1100); } else await wait(350); await Work.close(); return v;
}
/* 사진 닦기 */
async function wipe() {
  const s = Work.open('<h3>손상된 사진</h3><p class="lead">사진을 문질러 닦아 내세요.</p><div class="wipe"><img src="assets/farewell.webp" alt="졸업 짐 상자와 모모의 사진 액자를 잡은 손"><canvas width="836" height="470"></canvas></div>', 'wide'); const c = $('canvas', s), g = c.getContext('2d');
  g.fillStyle = '#4d4a72'; g.fillRect(0, 0, 836, 470); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60},${145 + Math.random() * 50},${180 + Math.random() * 50},${Math.random() * 0.13})`; g.beginPath(); g.arc(Math.random() * 836, Math.random() * 470, Math.random() * 34, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; Hint.set('손가락이나 마우스를 누른 채 사진 위를 넓게 문질러 봐.'); Work.memo('서리가 낀 듯 뿌옇다.'); c.style.touchAction = 'none';
  await new Promise(ok => { const seen = new Set(); let l = null, n = 0; const P = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 836, (e.clientY - r.top) / r.height * 470]; };
    const go = e => { if (!l) return; const p = P(e); g.lineWidth = 104; g.beginPath(); g.moveTo(...l); g.lineTo(...p); g.stroke(); const d = Math.hypot(p[0] - l[0], p[1] - l[1]), k = Math.ceil(d / 30) || 1; for (let i = 0; i <= k; i++) { const x = l[0] + (p[0] - l[0]) * i / k, y = l[1] + (p[1] - l[1]) * i / k; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = Math.floor(x / 42 + a * 0.8), w = Math.floor(y / 42 + b * 0.8); if (u >= 0 && w >= 0 && u < 20 && w < 12) seen.add(u + w * 20); } } l = p; if (n++ % 9 === 0) Sound.play('hover', { vol: 0.5, rate: 0.5 + Math.random() * 0.3, rev: 0 }); if (seen.size > 118) { l = null; ok(); } };
    c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch {} l = P(e); go(e); }; c.onpointermove = go; c.onpointerup = c.onpointercancel = () => l = null; });
  c.classList.add('gone'); Sound.play('clue'); await Work.memo('17시 42분의 사진이 돌아왔다.', 'ok'); await wait(1500); await Work.close();
}
/* 멈춘 소리 찾기: 들리지 않는 구간도 정보가 된다 */
async function silence() {
  const seg = [['box', 0.1, 0.9], ['paper', 1.1, 0.95], ['box', 2.2, 0.8], ['put', 4.6, 0.4]], T = 6, N = 120, bars = Array.from({ length: N }, (_, i) => { const t = i / N * T; let v = 0.03; for (const [k, a, d] of seg) if (t >= a && t < a + d) v = Math.max(v, (k === 'paper' ? 0.45 : 0.85) * Math.abs(Math.sin(i * 1.9) * 0.6 + 0.4) * Math.exp(-(t - a) * (k === 'paper' ? 0.3 : 1.6)) + 0.08); return v; });
  const s = Work.open(`<h3>소리가 끊긴 곳 찾기</h3><div class="hushtop"><img src="assets/farewell.webp" alt="액자를 잡은 손"><p class="lead">짐을 싸던 손이 액자를 잡고 멈췄습니다. <b>손이 멈추면 짐 싸는 소리도 끊깁니다.</b> 재생해서 듣고, 소리가 끊긴 곳을 누르세요.</p></div><div class="osc hush"><svg viewBox="0 0 720 160" preserveAspectRatio="none">${bars.map((v, i) => `<rect class="on" x="${i * 6 + 1}" y="${80 - v * 76}" width="4" height="${v * 152}" rx="2"/>`).join('')}</svg><i class="head"></i><i class="mark"></i></div><div class="btns"><button class="b play">${ICON.play}재생</button></div>`, 'narrow');
  const o = $('.osc', s), h = $('.head', s); let heard = false, hs = [], ts = [];
  $('.play', s).onclick = () => { heard = true; hs.forEach(x => x.stop()); ts.forEach(clearTimeout); h.style.animation = 'none'; void h.offsetWidth; h.style.animation = `sweep ${T}s linear`; Sound.ambLevel(0.25); hs = seg.map(([k, a]) => Sound.play(k, { delay: a, solo: false, vol: k === 'put' ? 0.6 : 0.85 })); ts = [[100, '상자에 물건을 넣는 소리', 1000], [1100, '종이가 바스락거리는 소리', 1000], [2200, '물건을 정리하는 소리', 900], [3100, '……소리가 멈춘다', 1400], [4600, '액자를 내려놓는 소리', 1500]].map(([t, c, m]) => setTimeout(() => caption(c, m), t)); ts.push(setTimeout(() => { h.style.animation = 'none'; Sound.ambLevel(0.5); Work.memo('상자, 종이, 상자. 그러다 한동안 아무 소리도 없다. 거기를 눌러 보자.'); }, T * 1000)); };
  Hint.set('짐을 싸면 소리가 나고, 손이 멈추면 조용해져.', '파형이 가장 납작한 곳을 눌러 봐.'); Work.memo('막대가 높으면 소리가 크고, 납작하면 조용하다.');
  await new Promise(ok => o.onclick = e => { const r = o.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * T; if (!heard) return Work.memo('먼저 재생해서 들어 보자.'); if (t > 3 && t < 4.6) return ok(); Work.memo('여기서는 짐 싸는 소리가 난다. 손이 바쁘게 움직이고 있다. 소리가 없는 곳을 찾아보자.', 'no'); });
  $('.mark', s).classList.add('on'); Sound.play('link'); await Work.memo('짐 싸는 소리가 1.6초 멈췄다. 사진 속 손이 액자에 머문 바로 그때다.', 'ok'); await wait(1200); await Work.close();
}
