/* 6장. 편지의 첫 문장 — 본 것과 짐작한 것을 나누고, 모르는 것은 묻는다 */
CH[6] = async () => {
  await Scene.set('postoffice', { amb: 'post', music: null, at: 0.75, alt: '지하 4층 우편취급국 앞. 유리문 안쪽에 불이 켜져 있고, 안내판 두 개가 서 있다' }); await Veil.off();
  await say(['', '지하 4층. 문을 닫기 직전의 우편취급국은 조용하다.'], ['', '어디선가 아주 작은 소리가 들린다.']);
  Hint.set('신호음이 날 때 어디가 움직이는지 봐.', '안내판 위로 금색 구슬 하나가 보여.');
  const peek = el('<div class="peek"></div>'); peek.append(momo()); $('#over').append(peek, el('<i class="ring"></i>'));
  const call = () => { Sound.play('signal', { vol: 0.5, pan: 0.35, rev: 0.6 }); caption('맑은 신호음이 두 번. 안내판 쪽이다'); $('.ring')?.classList.remove('go'); void document.body.offsetWidth; $('.ring')?.classList.add('go'); }; setTimeout(call, 700); const iv = setInterval(() => { if (!Talk.open) call(); }, 6500);
  await Scene.explore([
    { id: 'momo', name: '안내판 뒤', x: 1045, y: 370, w: 285, h: 325, need: 1, gone: 1, run: async () => { clearInterval(iv); } },
    { id: 'shelf', name: '소포 선반', x: 980, y: 325, w: 175, h: 125, run: () => say(['', '보낼 곳이 적힌 상자들. 모모가 숨을 만한 틈은 없다.']) },
    { id: 'door', name: '유리문', x: 470, y: 230, w: 390, h: 470, run: () => say(['', '창구 직원이 편지에 도장을 찍고 있다. 편지는 저 도장을 받아야 떠난다.', { snd: 'stamp', sv: 0.4 }]) },
    { id: 'stair', name: '계단', x: 1490, y: 350, w: 180, h: 205, run: () => say(['', '연구실에서 내려오는 계단. 바퀴 자국이 난간 쪽에 바짝 붙어 있다.'], ['', '계단은 무서워한다고 했는데. 혼자 내려왔다.']) }
  ]);
  peek.remove(); $('.ring')?.remove(); const bot = momo({ mood: 'shy' }); const st = el('<div class="stand"></div>'); st.append(bot); $('#over').append(st); Sound.play('wheels', { vol: 0.5 }); caption('작은 바퀴가 구르는 소리'); await wait(1900);
  await say(['모모', '…….', { mood: 'shy', slow: 1 }], ['모모', '찾으러 온 거야?', { mood: 'shy' }]); Sound.music('warm'); bot.className = 'momo';
  await say(['', '모모의 손에 빈 봉투가 들려 있다. 귀퉁이가 조금 구겨졌다.', { snd: 'envelope', cap: '봉투가 바스락거리는 소리' }], ['모모', '서윤이 기쁘다고 했어.'], ['모모', '그런데…… 내 사진을 한참 동안 내려놓지 않았어.'], ['모모', '열네 번 다시 봤는데, 잘 모르겠어. 어떤 마음이었던 걸까?', { mood: 'ask' }], ['모모', '사진은 볼 수 있어. 글도 쓸 수 있어. 그런데 본 것을 글로 잇는 게 어려워.'], ['모모', '편지를 쓰려고 했는데, 첫 문장부터 막혔어.'], ['', '모모가 메모 조각들을 내민다. 본 것과 짐작한 것이 뒤섞여 있다.']);
  await sort();
  await say(['모모', '그럼 나는…… 마음은 못 본 거네.', { mood: 'sad', slow: 1 }], ['모모', '못 본 걸 본 것처럼 쓰는 건 환각이래. 서윤이 조심하랬어.', { term: '환각' }], ['모모', '모르는 건, 물어보면 되나?', { mood: 'ask' }]);
  await letter(); st.classList.add('hold');
  await say(['모모', '다 썼다.', { mood: 'happy', snd: 'happy', sv: 0.5 }]);
};
/* 모든 개념 설명이 끝난 뒤의 마지막 장면 */
CH.finale = async () => {
  await Scene.set('postoffice', { amb: 'post', music: null, at: 0.75 }); $('#over').innerHTML = ''; const st = el('<div class="stand still hold"></div>'), bot = momo(); st.append(bot); $('#over').append(st); await Veil.off();
  await read();
  Sound.play('steps', { vol: 0.5, rev: 0.6 }); caption('다가오는 발소리'); await wait(2900);
  await say(['', '서윤이 모모에게 다가간다.', { slow: 1 }], ['서윤', '……모모야.', { slow: 1 }], ['모모', '아직 안 부쳤는데.', { snd: 'ask', sv: 0.35, mood: 'shy' }], ['', '서윤이 편지를 받아 읽는다. 다 읽고, 처음부터 한 번 더 읽는다.', { slow: 1, snd: 'paper', sv: 0.4, cap: '편지지가 바스락거리는 소리' }]); await wait(900);
  Sound.music('warm'); await say(['서윤', '기뻤어. 정말로.', { slow: 1 }], ['서윤', '그런데 네 사진을 보니까, 손이 안 떨어지더라.', { slow: 1 }], ['모모', '둘 다였구나.', { slow: 1 }], ['서윤', '응. 둘 다.', { slow: 1 }], ['모모', '…….', { mood: 'happy', slow: 1 }], ['모모', '기록할게. 기쁨, 그리고 아쉬움.', { mood: 'happy' }], ['모모', '이번에는 취소 안 해.', { mood: 'happy', slow: 1 }]);
  bot.className = 'momo happy'; await wait(600); Sound.play('stamp', { vol: 0.9, rev: 0.7 }); caption('쿵. 도장 찍는 소리'); $('#over').append(el('<div class="postmark"><span>중앙대학교</span><b>310</b><span>첫 편지</span></div>')); await wait(1500);
  await say(['', '모모의 첫 편지에 소인이 찍혔다. 편지는 그날, 가장 가까운 곳으로 배달되었다.', { slow: 1 }]); await wait(700);
};
async function sort() {
  const C = [['상자 안에 학사모가 있었다', 1, ''], ['서윤은 졸업하기 싫다', 0, '싫다는 말은 기록에 없어. 내가 짐작한 거야.'], ['서윤이 “정말 좋다”고 말했다', 1, ''], ['슬퍼서 손을 멈췄다', 2, ''], ['내가 잊힐까 봐 걱정했다', 0, '그건…… 내 마음이었나 봐. 사진에는 안 보여.']];
  const s = Work.open(`<h3>모모의 메모 조각</h3><p class="lead">조각을 끌어다 놓거나, 조각을 누른 뒤 자리를 누르세요.</p><div class="pile"></div><div class="bins"><div class="bin" data-b="1" role="button" tabindex="0"><h4>본 것</h4><small>기록에서 확인할 수 있다</small><div></div></div><div class="bin" data-b="0" role="button" tabindex="0"><h4>짐작한 것</h4><small>기록만으로는 알 수 없다</small><div></div></div></div>`, 'wide');
  const pile = $('.pile', s); let sel = null, left = C.length; Hint.set('카메라에 찍히거나 문자로 남은 것만 ‘본 것’이야.', '한 문장에 본 것과 짐작한 것이 섞여 있을 수도 있어. 일단 놓아 봐.'); Work.memo('마음을 나타내는 말이 있다면, 어느 기록에서 나온 말인지 생각해 보자.');
  await new Promise(done => {
    const put = (c, bin) => {
      const k = +c.dataset.k, b = +bin.dataset.b; sel = null; $$('.slip', s).forEach(x => x.classList.remove('sel')); c.style.transform = '';
      if (k === 2) { Sound.play('tape', { vol: 0.35, rate: 1.4 }); caption('종이가 나뉘는 소리', 1500); const a = mk('손을 멈췄다', 1), d = mk('슬퍼서', 0); c.replaceWith(d, a); d.classList.add('cut'); a.classList.add('cut'); left++; Work.memo('멈춘 것은 보았다. 슬퍼서였는지도 보았을까? 문장이 둘로 나뉘었다.'); return; }
      if (k !== b) { Work.memo(c.dataset.no || '이건 기록에 남아 있다. 직접 확인할 수 있다.', 'no'); return; }
      $('div', bin).append(c); c.disabled = true; c.classList.add('in'); Sound.play('put', { vol: 0.5 }); if (!--left) done(); else Work.memo(k ? '기록에서 확인할 수 있는 내용이다.' : '그럴 수도 있지만, 기록에는 없다.');
    };
    const mk = (t, k, no = '') => { const c = el(`<button class="slip" data-k="${k}">${t}</button>`); c.dataset.no = no; draggable(c, { start: () => Sound.play('paper', { vol: 0.2, rate: 1.4 }), move: (e, x, y) => { c.style.transform = `translate(${x}px,${y}px) rotate(-2deg)`; $$('.bin', s).forEach(b => b.classList.toggle('over', b === under(e, '.bin'))); }, drop: (e, cancel) => { $$('.bin', s).forEach(b => b.classList.remove('over')); const b = !cancel && under(e, '.bin'); if (b) put(c, b); else c.style.transform = ''; }, tap: () => { sel = c; $$('.slip', s).forEach(x => x.classList.toggle('sel', x === c)); Sound.play('click', { vol: 0.4 }); } }); return c; };
    C.forEach(([t, k, no]) => pile.append(mk(t, k, no)));
    $$('.bin', s).forEach(b => { b.onclick = () => sel && put(sel, b); b.onkeydown = e => { if (/Enter| /.test(e.key) && sel) { e.preventDefault(); put(sel, b); } }; });
  });
  Sound.play('right'); await Work.memo('본 것 세 가지와 짐작한 것 세 가지. 마음은 전부 짐작 쪽에 있다.', 'ok'); await wait(1300); await Work.close();
}
async function letter() {
  const ST = [
    { l: '모모가 본 것을 한 줄 적어 주세요.', o: [['오늘 혼자 울고 있던 거, 봤어.', '어느 기록에도 없는 장면이다. 그럴듯해도 지어낸 말이 된다.'], ['오늘 내 사진을 오래 들고 있던 거, 봤어.', ''], ['오늘 졸업하기 싫어하던 거, 봤어.', '싫어했다는 것은 보이지 않는다. 짐작한 것이다.']], h: ['‘본 것’ 자리에 놓았던 조각들을 떠올려 봐.'] },
    { l: '모모가 모르는 것은 어떻게 쓸까요?', o: [['슬펐던 거 맞지?', '답을 정해 놓고 확인하는 말이다. 서윤이 다른 마음을 말하기 어렵다.'], ['무슨 마음인지 나는 다 알아.', '모모는 열네 번 보고도 알 수 없었다.'], ['그때 어떤 마음이었는지 들려줄래?', '']], h: ['모르는 마음은 짐작하지 말고, 서윤이 대답할 수 있게 물어봐.'] },
    { l: '모모의 마음은 무엇일까요? 정답은 없습니다.', o: [['나는 기쁘기도 하고\n벌써 보고 싶기도 해.', ''], ['나는 축하하고 싶은데\n조금만 천천히 가면 좋겠어.', ''], ['나는 아직 배우는 중이야.\n그래서 네 말로 듣고 싶어.', '']], h: ['마음에 드는 문장을 고르면 돼. 어떤 것이든 모모의 진심이야.'] }
  ];
  const s = Work.open(`<div class="lt"><div class="paperlet"><p>서윤에게</p><p>졸업 축하해!</p><p class="bl"></p><p class="bl"></p><p class="bl"></p><p class="sg">네가 별을 붙여 준 모모가.</p></div><div class="side"><p class="lead"></p><div class="strips"></div></div></div>`, 'wide flat'), pick = [];
  for (let i = 0; i < 3; i++) {
    const q = ST[i], slot = $$('.bl', s)[i]; slot.classList.add('now'); $('.lead', s).textContent = q.l; Hint.set(...q.h); const box = $('.strips', s); box.innerHTML = q.o.map((o, k) => `<button class="strip2" data-k="${k}">${o[0].replace('\n', '<br>')}</button>`).join(''); if (!i) Work.memo('문장을 누르거나 편지 위로 끌어다 놓는다.');
    await new Promise(ok => $$('.strip2', box).forEach(b => { const o = q.o[b.dataset.k], go = () => { b.style.transform = ''; if (o[1]) return Work.memo(o[1], 'no'); pick[i] = o[0]; slot.innerHTML = o[0].replace('\n', '<br>'); slot.classList.remove('now'); slot.classList.add('full'); Sound.play('paper', { vol: 0.4, rate: 1.2 }); ok(); }; draggable(b, { move: (e, x, y) => b.style.transform = `translate(${x}px,${y}px)`, drop: (e, c) => !c && under(e, '.paperlet') ? go() : b.style.transform = '', tap: go }); }));
    await Work.memo(['사진에서 확인할 수 있는 사실이다.', '모르는 것을 모른다고 적었다. 물음표 하나가 붙었다.', '모모가 직접 고른 말처럼 들린다.'][i], 'ok'); await wait(500);
  }
  Save.put({ letter: pick }); $('.side', s).innerHTML = ''; Sound.play('fold'); caption('편지지를 접는 소리'); await wait(900); await Work.close();
}
/* 편지 읽기: 한 줄씩 */
async function read() {
  const P = Save.d.letter || ['오늘 내 사진을 오래 들고 있던 거, 봤어.', '그때 어떤 마음이었는지 들려줄래?', '나는 기쁘기도 하고\n벌써 보고 싶기도 해.'], L = ['서윤에게', '', '졸업 축하해!', '', P[0], P[1], '', ...P[2].split('\n'), '', '네가 별을 붙여 준 모모가.'];
  Sound.play('envelope'); caption('봉투를 여는 소리'); await wait(700); const v = el(`<section class="letter"><div>${L.map((t, i) => `<p class="${i === L.length - 1 ? 'sg' : ''}">${t ? '' : '&nbsp;'}</p>`).join('')}<i>${STAR}</i></div><button class="b go" hidden>편지를 접는다</button></section>`); document.body.append(v); await wait(30); v.classList.add('on'); Sound.play('paper', { vol: 0.5 }); await wait(1100);
  let cur = null; v.onclick = () => { if (cur) cur.skip(); }; const ps = $$('p', v);
  for (let i = 0; i < L.length; i++) { if (!L[i]) { await wait(260); continue; } cur = Talk.type(ps[i], L[i], '모모', { slow: true }); await cur.done; await wait(320); } cur = null; $('i', v).classList.add('on'); await wait(700); const b = $('.go', v); b.hidden = false; b.focus({ preventScroll: true }); await once(b); Sound.play('fold', { vol: 0.6 }); v.classList.remove('on'); await wait(700); v.remove();
}
