/* 5장. 끊어지는 신호 — 입력에 따라 게이트를 다르게 연다 */
const NOISE = '<i class="snow"></i>';
CH[5] = async () => {
  await Scene.set('lobby', { amb: 'hall', music: 'signal', at: 0.7 }); await Veil.off();
  await say(['시스템', '모모의 신호 수신. 연결 불안정.', { snd: 'data', sv: 0.4 }], ['서윤', '어디예요? 지금 어디 있는 거예요?'], ['시스템', '위치 추정 실패. 여러 기록이 서로 다른 장소를 가리킴.'], ['', '모두 믿을 수도, 모두 버릴 수도 없다. 무엇을 얼마나 믿을지 정해야 한다.']);
  await gates();
  await say(['시스템', '추정 위치. 310관 지하 4층, 우편취급국.', { snd: 'right', sv: 0.4 }], ['서윤', '우편취급국이요?'], ['서윤', '…….', { slow: 1 }], ['서윤', '봉투. 편지 봉투를 들고 갔잖아요.'], ['서윤', '먼저 내려가 주시겠어요? 저…… 이것만 챙겨서 금방 갈게요.'], ['', '서윤의 손이 상자에서 액자를 꺼낸다.', { snd: 'put' }]);
};
async function gates() {
  const PL = [['cafeteria', '참슬기식당'], ['lobby', '1층 로비'], ['postoffice', '우편취급국']];
  // v: [식당, 로비, 우편취급국]에 대한 각 기록의 주장
  const R = [
    { time: '18:24', ans: 1, need: 60, min: 1, lead: '모모가 연구실을 나선 지 4분. 기록을 하나씩 조사하고, 믿을 만한 만큼 게이트를 여세요.', src: [
      { n: '카메라', k: 'cam1', v: [0.9, 0.1, 0], look: '크림색 종이가 렌즈를 덮고 있다. 종이 너머의 불빛만으로 식당이라고 추정했다.' },
      { n: '마이크', k: 'mic', v: [0.05, 0.9, 0.05], look: '에스컬레이터가 규칙적으로 덜컹거린다. 바로 옆에서 녹음한 듯 또렷하다.', snd: 'escalator', cap: '규칙적으로 덜컹거리는 에스컬레이터' },
      { n: '이동 기록', k: 'mv', v: [1, 0, 0], look: '마지막 갱신 17시 38분. 한 시간 가까이 지난 기록이다.', text: '현재 위치<br>참슬기식당<br><small>갱신 17:38</small>' }],
      bad: { 0: '식당이라고? 카메라는 가려졌고 이동 기록은 17시 38분에 멈춰 있다. 점수가 높아도 근거가 낡았다.', 2: '우편취급국을 가리키는 기록이 아직 부족하다.' }, low: '로비가 앞서지만 아직 흐릿하다. 믿기 어려운 기록의 게이트를 더 닫아 보자.', fin: '18시 24분, 모모는 1층 로비에 있었다. 에스컬레이터 옆을 지나 아래로 향하고 있다.',
      hint: ['기록 그림을 눌러 상태부터 확인해 봐. 가려지거나 오래된 것이 있어.', '카메라는 종이에 가려졌고, 이동 기록은 한 시간 전 것이야.', '마이크를 활짝 열고 나머지 둘을 닫아 봐.'] },
    { time: '18:31', ans: 2, need: 65, min: 2, lead: '7분 뒤의 신호. 아까 정한 비중을 그대로 써도 될까요? 기록을 다시 조사하세요.', src: [
      { n: '카메라', k: 'cam2', v: [0, 0.3, 0.7], look: '종이가 비켜났다. 흔들렸지만 붉은 간판과 유리문이 보인다.' },
      { n: '마이크', k: 'mic', v: [0.45, 0.55, 0], look: '환풍기 바로 밑이다. 웅웅거리는 소음에 다른 소리가 모두 묻혔다.', snd: 'fan', cap: '귀를 덮는 환풍기 소음' },
      { n: '저장된 소리', k: 'old', v: [1, 0, 0], look: '식판이 부딪히는 소리. 또렷하지만 녹음 시각이 17시 38분이다.', snd: 'tray', cap: '금속 식판이 떨어져 튀는 소리', text: '녹음<br><small>17:38</small>' },
      { n: '바닥 진동 센서', k: 'vib', v: [0.2, 0, 0.8], look: '테이프를 길게 뜯는 소리, 이어서 도장을 찍는 울림. 방금 들어온 기록이다.', snd: 'tape', snd2: 'stamp', cap: '테이프 뜯는 소리, 그리고 쿵 하는 도장 소리' }],
      bad: { 0: '식판 소리는 또렷하지만 한 시간 전의 소리다. 선명하다고 지금의 기록인 것은 아니다.', 1: '로비라고? 환풍기 소음이 장소를 헷갈리게 하고 있다.' }, low: '우편취급국이 앞서지만 확신하기 이르다. 방해하는 기록을 더 닫아 보자.', one: '근거가 하나뿐이면 그것이 틀렸을 때 알아챌 수 없다. 함께 뒷받침하는 기록을 더 열어 보자.', fin: '붉은 간판, 테이프, 도장. 서로 다른 기록이 같은 곳을 가리킨다.',
      hint: ['카메라의 상태가 아까와 달라졌어. 다시 눌러 봐.', '저장된 소리는 옛날 것이고, 마이크는 환풍기에 묻혔어.', '카메라와 바닥 진동 센서를 열고, 마이크와 저장된 소리는 닫아 봐.'] }
  ];
  const s = Work.open('<div class="gt"></div>', 'wide'), root = $('.gt', s); let keep = {};
  for (const q of R) {
    const g = q.src.map(x => keep[x.n] ?? 0.6), seen = new Set(); Hint.set(...q.hint);
    root.innerHTML = `<div class="gl"><h3>${q.time}의 신호</h3><p class="lead">${q.lead}</p>${q.src.map((x, i) => `<div class="src"><button class="th ${x.k}" data-i="${i}" aria-label="${x.n} 조사하기">${{ cam1: '<img src="assets/cafeteria.webp" alt=""><i class="flap"></i>', cam2: `<img src="assets/postoffice.webp" alt="">${NOISE}`, mic: ICON.play + ICON.wave(Array.from({ length: 16 }, (_, k) => x.snd === 'fan' ? 0.7 + 0.3 * Math.sin(k * 2.3) : k % 4 ? 0.2 : 0.75)), mv: `<p>${x.text}</p>`, old: ICON.play + `<p>${x.text}</p>`, vib: ICON.play + ICON.wave([.3, .4, .35, .45, .4, .5, .45, .1, .05, .05, 1, .5, .2, .1, .05, .05]) }[x.k]}</button><label><span>${x.n}</span><input type="range" min="0" max="1" step="0.05" value="${g[i]}" data-i="${i}" aria-label="${x.n} 게이트"><small><b>닫힘</b><b>열림</b></small></label><i class="pipe"></i></div>`).join('')}</div>
      <div class="gr">${PL.map(([im, n]) => `<figure class="pl"><img src="assets/${im}.webp" alt=""><figcaption>${n}<b></b></figcaption><i></i></figure>`).join('')}<button class="b gold ok">이 위치로 추정</button></div>`;
    let top, sh; const pls = $$('.pl', root);
    const draw = () => { const t = PL.map((_, k) => q.src.reduce((a, x, i) => a + g[i] * x.v[k], 0) + 0.04), S = t.reduce((a, b) => a + b); sh = t.map(v => v / S * 100); top = sh.indexOf(Math.max(...sh)); pls.forEach((p, k) => { $('b', p).textContent = Math.round(sh[k]) + '%'; $('i', p).style.width = sh[k] + '%'; p.style.setProperty('--p', sh[k] / 100); p.classList.toggle('top', k === top); }); $$('.src', root).forEach((e, i) => e.style.setProperty('--g', g[i])); }; draw();
    $$('input', root).forEach(i => i.oninput = () => { g[i.dataset.i] = +i.value; if (Math.round(i.value * 20) % 4 === 0) Sound.play('hover', { vol: 0.4, rate: 0.8 + i.value * 0.6, rev: 0 }); draw(); });
    $$('.th', root).forEach(b => b.onclick = () => { const x = q.src[b.dataset.i]; seen.add(+b.dataset.i); b.classList.add('seen'); Sound.play('zoom', { vol: 0.35 }); if (x.snd) { Sound.play(x.snd, { vol: x.snd === 'fan' ? 0.7 : 0.9 }); if (x.snd2) Sound.play(x.snd2, { delay: 1.15 }); caption(x.cap); } Work.memo(`${x.n}. ${x.look}`); });
    Work.memo(q === R[0] ? '왼쪽 그림을 누르면 기록의 상태를 볼 수 있다.' : '같은 센서라도 상황이 바뀌었을지 모른다.');
    await new Promise(ok => $('.ok', root).onclick = () => { if (seen.size < 2) return Work.memo('아직 기록을 제대로 살펴보지 않았다. 그림을 눌러 상태를 확인하자.', 'no'); if (top !== q.ans) return Work.memo(q.bad[top], 'no'); if (sh[top] < q.need) return Work.memo(q.low, 'no'); if (g.filter((v, i) => v >= 0.35 && q.src[i].v[q.ans] > 0.5).length < q.min) return Work.memo(q.one, 'no'); ok(); });
    q.src.forEach((x, i) => keep[x.n] = g[i]); $$('input,.ok', root).forEach(e => e.disabled = true); pls[q.ans].classList.add('sure'); Sound.play('clue'); await Work.memo(q.fin, 'ok'); await wait(1300);
  }
  await Work.close();
}
