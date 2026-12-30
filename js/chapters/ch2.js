/* 2장. 어긋난 두 시계 — 녹음 띠를 밀어 같은 사건끼리 겹친다 */
const FIXTURE = '<g transform="translate(-265 -70) scale(1.7)"><rect x="354" y="424" width="24" height="7" rx="2" fill="#5b5266" stroke="#33243a" stroke-width="1.600"/><path d="M352 431h28l-4 11a11 9 0 0 1-20 0z" fill="VAL" stroke="#33243a" stroke-width="1.600"/></g>';
const BENCH = '<g stroke="#33243a" stroke-width="3" stroke-linejoin="round"><ellipse cx="492" cy="893" rx="92" ry="9" fill="#2a2140" stroke="none" opacity=".35"/><path d="M422 852v38M562 852v38" stroke-width="8"/><path d="M402 838h180l6 14H396z" fill="#a8703f"/><path d="M396 852h192v8H396z" fill="#7d4f2d"/><rect x="462" y="802" width="62" height="38" rx="5" fill="#efe0c4"/><circle cx="480" cy="819" r="8" fill="#5b5266"/><circle cx="506" cy="819" r="8" fill="#5b5266"/><path d="M470 833h46" stroke-width="2"/><path d="M524 830q22-4 26 10t22 10" fill="none" stroke="#f7ead0" stroke-width="6"/><path d="M524 827q24-5 29 9t20 10M524 833q18-3 23 9t22 12" fill="none" stroke-width="1.500"/></g>';
const LAMP0 = `<svg viewBox="0 0 1672 941" class="ov">${FIXTURE.replace('VAL', '#cfc4bb')}${BENCH}</svg>`;
const LAMP = `<svg viewBox="0 0 1672 941" class="ov">${BENCH}<g class="lamp"><circle cx="357" cy="682" r="96" fill="#ffd77a" opacity=".32"/><circle cx="357" cy="682" r="46" fill="#ffe9ac" opacity=".8"/>${FIXTURE.replace('VAL', '#fff6d0')}</g></svg>`;
const TRAY = '<svg viewBox="0 0 100 100" class="ov"><g transform="rotate(24 52 58)"><rect x="24" y="48" width="56" height="17" rx="4" fill="#d9dbe6" stroke="#33243a" stroke-width="2"/><path d="M29 53h16v7H29zM49 53h11v7H49zM64 53h11v7H64z" fill="#a9adc4" stroke="#33243a" stroke-width="1.300"/></g><path d="M30 24v14M46 17v16M63 20v13" stroke="#fff3d6" stroke-width="2.400" stroke-linecap="round"/><path d="m18 84 8-6m58 8-8-7M50 92v-7" stroke="#fff3d6" stroke-width="2.600" stroke-linecap="round"/></svg>';
CH[2] = async () => {
  await Scene.set('atrium', { amb: 'hall', music: 'search', at: 0.16, overlay: LAMP0, alt: '310관 중앙 계단. 에스컬레이터와 넓은 계단 위로 여러 층이 올려다보인다' }); await Veil.off();
  await say(['서윤', '저녁 먹으러 갈 때 모모랑 여기를 지났어요. 다섯 시 반쯤?'], ['서윤', '모모는 눈으로 찍고 귀로 녹음해요. 그런데 둘의 시계가 안 맞나 봐요.'], ['서윤', '같은 순간의 사진과 소리끼리 짝을 지어 줘야 해요. 이걸 정렬이라고 하죠.', { term: '정렬' }]);
  Hint.set('에스컬레이터 왼쪽을 살펴봐. 기둥에 센서등이, 그 옆에 벤치가 있어.');
  await Scene.explore([
    { id: 'lamp', name: '기둥의 센서등', x: 300, y: 625, w: 114, h: 118, need: 1, run: async () => { Sound.play('signal'); caption('신호음 두 번, 센서등이 켜진다'); $('#over').innerHTML = LAMP; await say(['', '누가 지나가면 켜지는 센서등이다.'], ['서윤', '모모는 꼭 여기를 지나가요. 지나가면 불이 켜지는 게 좋은가 봐요.'], ['서윤', '불이 켜질 때마다 신호음을 두 번 내거든요.']); $('#over').innerHTML = LAMP0; } },
    { id: 'bench', name: '벤치 위 녹음 장치', x: 400, y: 785, w: 188, h: 112, need: 1, run: () => say(['', '모모의 귀에 연결된 예비 녹음 장치. 시각이 찍힌 띠가 길게 풀려 있다.'], ['시스템', '음성 없음. 환경음 5건 복구.']) },
    { id: 'win', name: '유리창', x: 182, y: 684, w: 116, h: 142, run: () => say(['', '유리창 너머로 눈 쌓인 캠퍼스가 보인다. 바퀴 자국은 하나도 없다.'], ['', '모모는 건물 밖으로 나가지 않았다.']) }
  ]);
  await timeline();
  await say(['시스템', '정렬 완료. 녹음기가 카메라보다 2분 빠름.', { snd: 'data', sv: 0.4 }], ['', '짝이 없던 마지막 소리가 17시 42분 사진 아래에 놓인다. 종이가 스치는 소리.', { snd: 'paper', cap: '종이가 스치는 소리' }], ['서윤', '짝을 맞추니까, 사진만 볼 때는 몰랐던 소리가 들리네요.'], ['시스템', '14회 재생된 기록. 17시 42분.'], ['서윤', '그때면…… 식당에서 짐을 싸고 있었어요. 모모는 옆에 있었고요.'], ['', '모모는 길을 잃은 적이 없다. 저녁 내내 서윤을 따라다녔다.']);
};
async function timeline() {
  const T0 = 1050, SPAN = 18, pc = t => (t - T0) / SPAN * 100; // 17:30부터 18분
  const cam = [[1053, 'lamp', '17:33', '센서등이 켜진 순간'], [1058, 'tray', '17:38', '식판이 떨어진 순간'], [1062, 'box', '17:42', '식당의 상자']];
  const aud = [[1055, 'signal', '신호음 두 번', [.1, .8, .2, .1, .9, .3]], [1057, 'door', '문 닫히는 소리', [.6, .4, .2, .1]], [1058.5, 'chair', '의자 끄는 소리', [.2, .35, .3, .4, .25]], [1060, 'tray', '금속 식판이 떨어져 튀는 소리', [1, .5, .8, .4, .6, .3, .4, .2]], [1064, 'paper', '종이가 스치는 소리', [.2, .4, .3, .5, .3, .2]]];
  const s = Work.open(`<h3>사진과 소리의 시각</h3><p class="lead">소리를 눌러 듣고, 녹음 띠를 좌우로 밀어 같은 사건끼리 겹치세요.</p>
   <div class="tl"><div class="ruler">${[0, 3, 6, 9, 12, 15].map(m => `<i style="left:${m / SPAN * 100}%">17:${30 + m}</i>`).join('')}</div>
   <div class="track cam">${cam.map(([t, k, n, c]) => `<button class="pic ${k}" style="left:${pc(t)}%" aria-label="${n} ${c}"><span>${k === 'lamp' ? '<img src="assets/atrium.webp" alt="">' + '<i class="glow"></i>' : k === 'tray' ? '<img src="assets/cafeteria.webp" alt="">' + TRAY : '<img src="assets/farewell.webp" alt="">'}</span><b>${n}</b></button>`).join('')}</div>
   <div class="track aud"><div class="strip" tabindex="0" role="slider" aria-label="녹음 띠 위치" aria-valuemin="-6" aria-valuemax="4">${aud.map(([t, k, n, w], i) => `<button class="clip" data-i="${i}" style="left:${pc(t)}%" aria-label="소리 ${i + 1}">${ICON.wave(w)}<em></em></button>`).join('')}</div></div><i class="head"></i></div>
   <div class="btns"><span class="nudge"><button class="b" data-d="-0.5" aria-label="녹음 30초 당기기">◀</button><output></output><button class="b" data-d="0.5" aria-label="녹음 30초 늦추기">▶</button></span><button class="b gold ok">${ICON.play}함께 재생</button></div>`, 'wide');
  let off = 0, busy = false; const strip = $('.strip', s), out = $('output', s), tl = $('.tl', s), head = $('.head', s);
  const draw = () => { strip.style.transform = `translateX(${off / SPAN * 100}%)`; strip.setAttribute('aria-valuenow', off); const m = Math.abs(off); out.textContent = off ? `녹음을 ${Math.floor(m) ? Math.floor(m) + '분' : ''}${m % 1 ? ' 30초' : ''} ${off < 0 ? '앞으로' : '뒤로'}` : '보정 없음'; };
  const set = v => { v = clamp(Math.round(v * 2) / 2, -6, 4); if (v !== off) { off = v; Sound.play('hover', { vol: 0.35, rev: 0 }); draw(); } }; draw();
  let base = 0; const begin = () => base = off, shift = (e, dx) => { if (!busy) set(base + dx / tl.clientWidth * SPAN); };
  const hear = i => { const [, k, n] = aud[i]; if (busy) return; Sound.play(k === 'paper' ? 'paper' : k); caption(n); const c = $$('.clip', s)[i]; c.classList.add('heard'); $('em', c).textContent = n; };
  draggable(strip, { start: begin, move: shift });
  $$('.clip', s).forEach(c => { c.addEventListener('pointerdown', e => e.stopPropagation()); draggable(c, { start: begin, move: shift, tap: () => hear(+c.dataset.i) }); });
  $$('.pic', s).forEach((p, i) => p.onclick = () => Work.memo(['17시 33분. 모모가 지나가자 센서등이 막 켜졌다.', '17시 38분. 식당에서 누군가의 식판이 떨어지고 있다.', '17시 42분. 졸업 짐이 담긴 상자. 이때 어떤 소리가 났을까.'][i]));
  $$('.nudge button', s).forEach(b => b.onclick = () => !busy && set(off + +b.dataset.d)); strip.onkeydown = e => { const d = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key]; if (d && !busy) { e.preventDefault(); set(off + d); } };
  Hint.set('불이 켜지는 사진과 식판이 떨어지는 사진. 각각 어떤 소리가 나야 할까?', '먼저 신호음을 17:33 사진 아래로 옮겨 봐. 그때 식판 소리도 함께 맞는지 확인해.', '녹음 띠를 왼쪽으로 2분 밀면 두 사건이 모두 겹쳐.');
  Work.memo('같은 사건이 양쪽에 남아 있다면, 그것이 기준이 된다.');
  while (true) {
    await new Promise(r => $('.ok', s).onclick = r); busy = true; s.classList.add('running'); const D = 5200, ev = []; head.style.animation = 'none'; void head.offsetWidth; head.style.animation = `sweep ${D}ms linear`;
    cam.forEach(([t], i) => ev.push([pc(t), () => { const p = $$('.pic', s)[i]; p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 800); }])); aud.forEach(([t, k, n], i) => ev.push([pc(t + off), () => { const c = $$('.clip', s)[i]; Sound.play(k, { vol: 0.9 }); caption(n, 1500); c.classList.add('hit', 'heard'); $('em', c).textContent = n; setTimeout(() => c.classList.remove('hit'), 800); }]));
    const ts = ev.filter(e => e[0] >= 0 && e[0] <= 100).map(([p, f]) => setTimeout(f, p / 100 * D)); await wait(D + 250); ts.forEach(clearTimeout); head.style.animation = 'none'; busy = false; s.classList.remove('running');
    if (off === -2) break;
    const near = (a, c) => Math.abs(aud[a][0] + off - cam[c][0]) < 0.6;
    Work.memo(near(2, 1) ? '식판이 떨어지는데 의자 끄는 소리가 난다. 시각은 비슷해도 같은 사건이 아니다.' : near(1, 0) || near(2, 0) ? '불이 켜지는데 엉뚱한 소리가 난다.' : near(3, 2) || near(0, 1) ? '한 군데가 겹쳤지만 장면과 소리가 어울리지 않는다.' : '사진이 번쩍이는 순간과 소리가 나는 순간이 어긋났다.', 'no');
  }
  s.classList.add('synced'); Sound.play('right'); await Work.memo('불이 켜질 때 신호음이, 식판이 떨어질 때 충돌음이 난다. 두 사건이 함께 맞았다.', 'ok'); await wait(1100); await Work.close();
}
