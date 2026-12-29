/* 5장. 끊어지는 신호 — 상황에 맞춰 믿을 기록만 켠다 */
CH[5] = async () => {
  await Scene.set('lobby', { amb: 'hall', music: 'signal', at: 0.7 }); await Veil.off();
  await say(['시스템', '모모의 신호 수신. 연결 불안정.', { snd: 'data', sv: 0.4 }], ['서윤', '어디예요? 지금 어디 있는 거예요?'], ['시스템', '위치 추정 실패. 기록마다 가리키는 장소가 다름.'], ['', '망가진 기록이 섞여 있다. 믿을 수 있는 기록만 골라야 한다.']);
  await gates();
  await say(['시스템', '추정 위치. 310관 지하 4층, 우편취급국.', { snd: 'right', sv: 0.4 }], ['서윤', '우편취급국이요?'], ['서윤', '…….', { slow: 1 }], ['서윤', '봉투. 편지 봉투를 들고 갔잖아요.'], ['서윤', '먼저 내려가 주시겠어요? 저…… 이것만 챙겨서 금방 갈게요.'], ['', '서윤의 손이 상자에서 액자를 꺼낸다.', { snd: 'put' }]);
};
async function gates() {
  const PL = [['cafeteria', '참슬기식당'], ['lobby', '1층 로비'], ['postoffice', '우편취급국']];
  // ok: 지금 믿을 수 있는 기록인가, at: 이 기록이 가리키는 장소, no: 잘못 켜거나 껐을 때의 설명
  const R = [
    { time: '18시 24분', at: 1, lead: '모모는 지금 어디에 있을까요? 기록 세 개를 살펴보고, <b>믿을 수 없는 기록은 끄세요.</b>', memo: '셋을 모두 켜 두니 화면이 뒤섞여 흐리다.', src: [
      { n: '카메라', k: 'cam1', at: 0, ok: 0, d: '종이에 가려 앞이 안 보인다.', no: '카메라는 종이에 가려져 있다. 보이지 않는 카메라를 믿어도 될까?' },
      { n: '마이크', k: 'mic', at: 1, ok: 1, d: '에스컬레이터 소리가 또렷하다.', snd: 'escalator', cap: '규칙적으로 덜컹거리는 에스컬레이터', no: '마이크 소리는 또렷하다. 켜 두면 도움이 될 것이다.' },
      { n: '이동 기록', k: 'mv', at: 0, ok: 0, d: '17시 38분에 멈췄다.', text: '식당<br><small>17:38</small>', no: '이동 기록은 17시 38분에 멈췄다. 지금 있는 곳을 알려 주지 못한다.' }],
      fin: '에스컬레이터가 있는 곳. 모모는 1층 로비를 지나갔다.', hint: ['가려지거나 오래된 기록은 지금 위치를 알려 주지 못해.', '카메라와 이동 기록을 끄고, 마이크만 켜 봐.'] },
    { time: '18시 31분', at: 2, lead: '7분 뒤에 온 새 신호입니다. <b>기록의 상태가 달라졌습니다.</b> 다시 골라 보세요.', memo: '아까 켜고 끈 상태 그대로다. 지금도 맞을까?', src: [
      { n: '카메라', k: 'cam2', at: 2, ok: 1, d: '종이가 떨어졌다. 빨간 간판이 보인다.', no: '카메라를 가리던 종이가 떨어졌다. 이제는 믿을 수 있다.' },
      { n: '마이크', k: 'mic', at: 1, ok: 0, d: '환풍기 소음에 다 묻혔다.', snd: 'fan', cap: '귀를 덮는 환풍기 소음', no: '마이크에는 환풍기 소음뿐이다. 아까는 믿을 수 있었지만 지금은 아니다.' },
      { n: '바닥 진동', k: 'vib', at: 2, ok: 1, d: '쿵, 도장 찍는 울림이 느껴진다.', snd: 'stamp', cap: '쿵 하는 도장 소리', no: '바닥을 울리는 도장 소리는 또렷하다. 켜 두면 도움이 될 것이다.' }],
      fin: '빨간 간판과 도장 소리. 두 기록이 모두 우편취급국을 가리킨다.', hint: ['아까 믿었던 기록이 지금도 멀쩡한지 봐.', '카메라와 바닥 진동을 켜고, 마이크를 꺼 봐.'] }
  ];
  const s = Work.open('<div class="gt"></div>', 'wide flat'), root = $('.gt', s), keep = {};
  const pic = x => ({ cam1: '<img src="assets/cafeteria.webp" alt=""><i class="flap"></i>', cam2: '<img src="assets/postoffice.webp" alt="">', mic: ICON.play + ICON.wave(Array.from({ length: 16 }, (_, k) => x.snd === 'fan' ? 0.7 + 0.3 * Math.sin(k * 2.3) : k % 4 ? 0.2 : 0.75)), mv: `<p>${x.text}</p>`, vib: ICON.play + ICON.wave([.1, .05, .1, .05, .1, 1, .6, .25, .1, .05, .1, .05, .1, 1, .6, .25]) }[x.k]);
  for (const q of R) {
    const on = q.src.map(x => keep[x.n] ?? 1); Hint.set(...q.hint);
    root.innerHTML = `<div class="gtop"><div><h3>${q.time}, 모모의 신호</h3><p class="lead">${q.lead}</p></div><figure class="screen"><div></div><figcaption></figcaption></figure></div>
      <div class="cards">${q.src.map((x, i) => `<article class="card"><${x.snd ? 'button' : 'div'} class="th ${x.k}" data-i="${i}"${x.snd ? ` aria-label="${x.n} 소리 듣기"` : ''}>${pic(x)}</${x.snd ? 'button' : 'div'}><h4>${x.n}</h4><p>${x.d}</p><button class="sw" role="switch" data-i="${i}" aria-label="${x.n}"><i></i><span></span></button></article>`).join('')}</div>
      <div class="btns"><button class="b gold ok">이 기록들로 위치 찾기</button></div>`;
    const cards = $$('.card', root), scr = $('.screen', root);
    // 켠 기록이 가리키는 장소를 겹쳐 보여 준다. 서로 어긋날수록 흐리다
    const draw = () => {
      const n = on.reduce((a, b) => a + b, 0), w = PL.map((_, k) => q.src.reduce((a, x, i) => a + (on[i] && x.at === k ? 1 : 0), 0)), right = q.src.every((x, i) => !!on[i] === !!x.ok);
      $('div', scr).innerHTML = PL.map(([im], k) => w[k] ? `<img src="assets/${im}.webp" alt="" style="opacity:${w[k] / n}">` : '').join(''); scr.classList.toggle('sharp', right); scr.classList.toggle('none', !n);
      $('figcaption', scr).textContent = !n ? '켜진 기록이 없습니다' : w.filter(Boolean).length > 1 ? '장소가 뒤섞여 흐립니다' : `${PL[w.findIndex(Boolean)][1]}${right ? '' : '?'}`;
      cards.forEach((c, i) => { c.classList.toggle('shut', !on[i]); const b = $('.sw', c); b.setAttribute('aria-checked', !!on[i]); $('span', b).textContent = on[i] ? '켜짐' : '꺼짐'; });
    }; draw();
    $$('.sw', root).forEach(b => b.onclick = () => { const i = +b.dataset.i; on[i] = on[i] ? 0 : 1; cards[i].classList.remove('bad'); Sound.play('click', { vol: 0.6, rate: on[i] ? 1.2 : 0.8 }); draw(); });
    $$('button.th', root).forEach(b => b.onclick = () => { const x = q.src[b.dataset.i]; Sound.play(x.snd, { vol: 0.8 }); caption(x.cap); });
    Work.memo(q.memo);
    await new Promise(done => $('.ok', root).onclick = () => { const i = q.src.findIndex((x, k) => !!on[k] !== !!x.ok); if (i < 0) return done(); cards.forEach((c, k) => c.classList.toggle('bad', k === i)); Work.memo(q.src[i].no, 'no'); });
    q.src.forEach((x, i) => keep[x.n] = on[i]); $$('.sw,.ok', root).forEach(e => e.disabled = true); scr.classList.add('sure'); Sound.play('clue'); await Work.memo(q.fin, 'ok'); await wait(1300);
  }
  await Work.close();
}
