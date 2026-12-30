/* 1장. 사라진 모모 — 원시 데이터에서 특징을 뽑아 한 대를 가려낸다 */
const CH = {};
/* 녹음 파형: 송풍음 바닥 위에 발소리 넷, 문소리 하나, 신호음 둘 */
const REC1 = (() => { const n = 110, a = []; const peak = (i, c, w, h) => h * Math.exp(-(((i - c) / w) ** 2)); for (let i = 0; i < n; i++) a.push(Math.min(1, 0.1 + 0.07 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) + [14, 24, 34, 45].reduce((s, c, k) => s + peak(i, c, 1.5, 0.27 + k * 0.045), 0) + peak(i, 62, 2, 0.52) + peak(i, 80, 1.7, 0.78) + peak(i, 88, 1.9, 0.84))); return a; })();

CH[1] = async () => {
  await Scene.set('lobby', { amb: 'hall', music: 'search', at: 0.25, alt: '눈 내린 겨울 저녁, 310관 1층 로비' }); await Veil.off();
  await say(['', '눈이 그친 저녁. 중앙대학교 310관.'], ['시스템', '조사 요청 1건. 멀티모달 인공지능 연구실, 서윤.']);
  await Veil.on(); await Scene.set('desk', { amb: 'room', at: 0.35, alt: '연구실 책상. 빈 충전대와 사진, 녹음기, 메모가 놓여 있다' }); await Veil.off();
  await say(['서윤', '와 주셔서 감사해요.', { snd: 'steps', sv: 0.35, cap: '다가오는 발소리' }], ['서윤', '모모가 없어졌어요. 우리 연구실이 돌보는 로봇 네 대 중 하나예요.'], ['서윤', '여섯 시까지는 여기 충전대에 있었거든요.'], ['서윤', '오늘이 제 마지막 출근이라…… 인사는 하고 가려고 했는데.'], ['서윤', '요즘 기록이 자꾸 어긋났어요. 고장 난 걸까요.'], ['서윤', '남은 건 사진이랑 녹음, 그리고 제가 쓴 메모예요.'], ['서윤', '연구실에서는 이렇게 종류가 다른 정보를 모달리티라고 불러요. 모모도 셋을 다 읽고요.', { term: '모달리티' }]);
  const got = {}, pick = async () => { if (Object.keys(got).length === 1) await say(['서윤', '필요한 것만 쏙 골라내셨네요. 모모도 그렇게 배웠어요. 특징 추출이라고 해요.', { term: '특징 추출' }]); };
  Hint.set('빛나는 물건을 눌러 봐. 사진, 녹음기, 메모에 모모의 흔적이 있어.');
  await Scene.explore([
    { id: 'photo', name: '모모가 찍힌 사진', x: 160, y: 165, w: 340, h: 375, need: 1, run: async () => { await photo(); got.p = 1; await pick(); } },
    { id: 'rec', name: '녹음기', x: 1025, y: 395, w: 435, h: 315, need: 1, run: async () => { await record(); got.r = 1; await pick(); } },
    { id: 'memo', name: '서윤의 메모', x: 512, y: 445, w: 345, h: 395, need: 1, run: async () => { await memo(); got.m = 1; await pick(); } },
    { id: 'dock', name: '충전대', x: 668, y: 110, w: 304, h: 225, run: () => say(['', '충전대는 비어 있다. 아직 따뜻하다.'], ['서윤', '전원 문제면 여기서 멈춰 있었을 텐데요.']) },
    { id: 'gap', name: '빈 자리', x: 1040, y: 95, w: 262, h: 185, run: () => say(['', '먼지 위에 네모난 자국이 남아 있다.'], ['서윤', '어…… 편지 봉투가 있었어요. 아직 아무것도 안 쓴 거요.'], ['서윤', '그것도 같이 없어졌네요.']) },
    { id: 'star', name: '별 스티커', x: 135, y: 592, w: 330, h: 268, run: () => say(['', '여섯 장 중 두 장이 비어 있다.'], ['서윤', '하나는 모모한테 붙여 줬어요. 다른 하나는…… 어디 붙였더라.']) }
  ]);
  await match();
};

/* 사진: 돋보기를 움직여 특징이 있는 곳을 고른다 */
async function photo() {
  const s = Work.open(`<h3>어두운 사진</h3><p class="lead">돋보기를 움직여 다른 로봇과 구별할 특징을 찾아 누르세요.</p><div class="darkroom" tabindex="0"><div class="lay dim"><img src="assets/desk.webp" alt=""></div><div class="lay clear"></div><i class="lens"></i></div>`, 'narrow');
  const box = $('.darkroom', s), dim = $('.dim', s), clear = $('.clear', s), lens = $('.lens', s); dim.innerHTML = clear.innerHTML = '<img src="assets/lobby.webp" alt="">'; dim.append(momo()); clear.append(momo());
  Hint.set('모모의 얼굴 쪽을 비춰 봐.', '배경은 다른 사진에도 똑같이 있어. 화면 속에서 빛나는 부분을 눌러 봐.');
  const at = (x, y) => { clear.style.setProperty('--x', x * 100 + '%'); clear.style.setProperty('--y', y * 100 + '%'); lens.style.left = x * 100 + '%'; lens.style.top = y * 100 + '%'; }; at(0.2, 0.75);
  const pos = e => { const r = box.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  box.style.touchAction = 'none'; box.addEventListener('pointermove', e => at(...pos(e))); Work.memo('불이 꺼진 복도에서 찍힌 사진. 색이 거의 보이지 않는다.');
  await new Promise(ok => box.addEventListener('click', e => {
    const [x, y] = pos(e); at(x, y); const r = $('.momo', clear).getBoundingClientRect(), mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height; Sound.play('zoom', { vol: 0.5 });
    if (mx > 0.24 && mx < 0.62 && my > 0.22 && my < 0.55) ok();
    else if (mx > 0.35 && mx < 0.52 && my > 0.64 && my < 0.8) Work.memo('가슴에 무언가 붙어 있다. 어두워서 무엇인지 모르겠다. 다른 기록이 필요하다.');
    else if (mx > 0.55 && mx < 0.7 && my < 0.13) Work.memo('안테나. 같은 기종은 모두 달고 있다.');
    else if (mx > 0.15 && mx < 0.8 && my > 0 && my < 1) Work.memo('로봇의 몸체. 같은 기종이라면 구별하기 어렵다.');
    else Work.memo('건물 배경. 이 복도에서 찍은 사진이라면 어디에나 있다.');
  }));
  box.classList.add('found'); Sound.play('clue'); await Work.memo('파란색 LED 눈. 사진에서 얻은 특징이다.', 'ok'); await wait(700); await Work.close();
}

/* 녹음: 기준선을 올려 잡음 아래로 묻고 신호만 남긴다 */
async function record() {
  const s = Work.open(`<h3>잡음 섞인 녹음</h3><p class="lead">기준선을 끌어 올려 신호만 남기고, 들어 보세요.</p><div class="osc"><svg viewBox="0 0 660 220" preserveAspectRatio="none">${REC1.map((v, i) => `<rect x="${i * 6 + 1}" y="${110 - v * 104}" width="4" height="${v * 208}" rx="2"/>`).join('')}</svg><i class="head"></i><div class="line" role="slider" tabindex="0" aria-label="기준선" aria-valuemin="0" aria-valuemax="100"><b></b></div></div><div class="btns"><button class="b play">${ICON.play}남은 소리 듣기</button><span class="tally" aria-live="polite"></span><button class="b gold ok">이 신호로 기록</button></div>`, 'narrow');
  let th = 0.22; const o = $('.osc', s), line = $('.line', s), bars = $$('rect', s), tally = $('.tally', s);
  const groups = () => { let g = 0, on = false; REC1.forEach(v => { const x = v > th; if (x && !on) g++; on = x; }); return g; };
  const draw = () => { line.style.top = (0.5 - th / 2 * 0.945) * 100 + '%'; line.setAttribute('aria-valuenow', Math.round(th * 100)); bars.forEach((b, i) => b.classList.toggle('on', REC1[i] > th)); const g = groups(); tally.textContent = g > 12 ? '남은 소리 많음' : `남은 소리 ${g}개`; };
  const mv = e => { const r = o.getBoundingClientRect(); th = clamp((0.5 - (e.clientY - r.top) / r.height) * 2 / 0.945, 0.08, 0.98); draw(); }; draw();
  o.style.touchAction = 'none'; o.addEventListener('pointerdown', e => { o.setPointerCapture(e.pointerId); mv(e); o.onpointermove = mv; }); o.addEventListener('pointerup', () => o.onpointermove = null); o.addEventListener('pointercancel', () => o.onpointermove = null);
  line.addEventListener('keydown', e => { const d = { ArrowUp: 0.04, ArrowDown: -0.04 }[e.key]; if (d) { e.preventDefault(); th = clamp(th + d, 0.08, 0.98); draw(); } });
  Hint.set('선보다 낮은 소리는 지워져. 발소리와 문소리는 신호보다 작아.', '선을 위쪽 3분의 1 지점까지 올려 봐. 막대 묶음이 두 개만 남으면 돼.'); Work.memo('송풍기, 발소리, 문소리가 한데 섞여 있다. 모모의 소리는 어느 것일까.');
  let playing = 0; $('.play', s).onclick = () => {
    const id = ++playing, h = $('.head', s); h.style.animation = 'none'; void h.offsetWidth; h.style.animation = 'sweep 4s linear'; const at = i => i / 110 * 4, cap = [];
    if (th < 0.2) { Sound.play('fan', { vol: 0.35 }); Sound.play('fan', { vol: 0.35, delay: 2, solo: false }); cap.push('송풍기'); }
    if (th < 0.45) { Sound.play('steps', { vol: 0.45, delay: at(14), rate: 1.45 }); cap.push('발소리'); } if (th < 0.62) { Sound.play('door', { vol: 0.6, delay: at(61) }); cap.push('문 닫히는 소리'); } if (th < 0.92) { Sound.play('signal', { vol: 0.85, delay: at(79) }); cap.push('맑은 신호음 두 번'); }
    caption(cap.length ? cap.join(', ') : '아무 소리도 남지 않았다', 4200); setTimeout(() => { if (id === playing) h.style.animation = 'none'; }, 4100);
  };
  await new Promise(ok => $('.ok', s).onclick = () => { const g = groups(); if (g === 2) return ok(); Work.memo(g < 2 ? '신호까지 지워졌다. 선을 조금 내려 보자.' : g === 3 ? '문 닫히는 소리가 아직 남아 있다.' : '모모의 신호가 아닌 소리까지 남아 있다. 선을 더 올려 보자.', 'no'); });
  Sound.play('signal'); caption('맑은 신호음 두 번'); o.classList.add('found'); await Work.memo('짧고 맑은 신호가 두 번. 소리에서 얻은 특징이다.', 'ok'); await wait(700); await Work.close();
}

/* 메모: 문장 속에서 구별되는 말을 짚는다 */
async function memo() {
  const L = [['모모 돌보는 법', 'h'], ['밤 열 시에 [충전]하기.', '네 대 모두 충전한다. 모모만의 특징은 아니다.'], ['[바퀴]에 기름칠은 금요일마다.', '같은 기종이라 네 대 모두 바퀴로 다닌다. 모모만의 특징은 아니다.'], ['계단은 무서워하니까 [같이] 가기.', '다정한 메모다. 하지만 사진이나 기록과 맞춰 볼 수 없다.'], ['이름표를 자꾸 떼어 내서', ''], ['대신 [노란 별 스티커]를 붙여 줬다.', '*'], ['그 뒤로는 한 번도 안 뗐다.', '']];
  const s = Work.open(`<div class="note">${L.map(([t, r]) => `<p class="${r === 'h' ? 'h' : ''}">${t.replace(/\[(.+?)\]/, (_, w) => `<button data-r="${r}">${w}</button>`)}</p>`).join('')}</div><p class="lead">모모만의 특징을 가리키는 말을 누르세요.</p>`, 'narrow notesheet');
  Hint.set('다른 로봇에게도 해당하는 말은 특징이 될 수 없어.', '이름표 대신 붙여 준 것이 있어.'); Work.memo('서윤의 글씨다.');
  await new Promise(ok => $$('.note button', s).forEach(b => b.onclick = () => { if (b.dataset.r === '*') { b.classList.add('circled'); ok(); } else { b.classList.add('no'); Work.memo(b.dataset.r); Sound.play('click', { vol: 0.5 }); } }));
  Sound.play('clue'); await Work.memo('노란 별 스티커. 글에서 얻은 특징이다.', 'ok'); await wait(700); await Work.close();
}

/* 대조: 세 특징이 모두 맞는 기록 하나 */
async function match() {
  await say(['시스템', '이탈 기록 4건 발견. 개체 이름 손상.'], ['서윤', '로봇 네 대는 모두 같은 기종이에요. 몸은 똑같고, 눈 색이나 신호음이 조금씩 달라요.'], ['서윤', '이 중에 모모 기록이 있을 거예요.']);
  const R = [['#7df3f4', 3, '가슴에 노란 별 스티커'], ['#7df3f4', 2, '가슴에 노란 이름표'], ['#8be08a', 2, '가슴에 노란 별 스티커'], ['#7df3f4', 2, '가슴에 노란 별 스티커']], ORD = [0, 3, 2, 1];
  const wf = n => ICON.wave(Array.from({ length: 26 }, (_, i) => Math.max(0.06, ...(n === 3 ? [6, 13, 20] : [8, 15]).map(c => 0.95 * Math.exp(-(((i - c) / 1.4) ** 2))))));
  const s = Work.open(`<h3>네 대의 기록</h3><p class="lead">사진, 소리, 글이 모두 모모와 맞는 기록에 별을 붙이세요.</p><div class="logs">${ORD.map((k, i) => `<article class="log" data-k="${k}"><div class="face"></div><button class="snd" aria-label="기록 ${i + 1} 소리 재생">${ICON.play}${wf(R[k][1])}</button><p>${R[k][2]}</p><button class="pin">별 붙이기</button></article>`).join('')}</div><p class="found3"><span>파란 눈</span><span>신호 두 번</span><span>노란 별 스티커</span></p>`);
  $$('.log', s).forEach(a => { const r = R[a.dataset.k]; $('.face', a).append(momo({ led: r[0] })); $('.snd', a).onclick = () => { Sound.play(r[1] === 3 ? 'signal3' : 'signal'); caption(`맑은 신호음 ${r[1] === 3 ? '세' : '두'} 번`); }; });
  Hint.set('한 가지만 보면 셋이나 맞아. 하나씩 지워 보자.', '눈 색이 다른 기록 하나, 신호 횟수가 다른 기록 하나를 먼저 빼 봐.'); Work.memo('특징 하나로는 부족하다. 셋을 함께 봐야 한다.');
  await new Promise(ok => $$('.pin', s).forEach(b => b.onclick = () => { const a = b.closest('.log'), k = +a.dataset.k; if (k === 3) { a.classList.add('yes'); b.outerHTML = STAR; return ok(); } a.classList.add('out'); Work.memo(['눈 색과 별은 맞지만 신호가 세 번 울린다.', '눈 색과 신호는 맞지만 별이 아니라 이름표다.', '신호와 별은 맞지만 눈이 초록색이다.'][k], 'no'); }));
  Sound.play('right'); await Work.memo('사진과 소리와 글이 한 대를 가리킨다.', 'ok'); await wait(800); await Work.close();
  await say(['시스템', '사진, 소리, 글의 특징 일치. 모모로 확인.', { snd: 'data', sv: 0.4 }], ['시스템', '18시 20분, 충전대 이탈. 외부 명령 없음.'], ['서윤', '명령이 없었다고요? 그럼…… 혼자 나간 거예요?'], ['시스템', '이탈 직전, 17시대의 기록 하나를 14회 반복 재생.'], ['서윤', '열네 번이나. 무슨 기록인데요?'], ['시스템', '확인 불가. 사진과 소리의 시각이 서로 다름.']);
}
