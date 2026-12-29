/* 전체 흐름: 표지 → 1~6장(각 장 뒤 수첩) → 편지 → 강좌 소개 */
const COURSE = 'https://www.kmooc.kr/view/course/detail/20002';
const TITLE_EYES = '<svg viewBox="0 0 1672 941" class="ov teyes"><g><path d="M1167 399 1184 428"/><path d="M1262 357 1279 386"/></g></svg>';
const PLACES = ['310관 멀티모달 인공지능 연구실', '310관 중앙 계단', '참슬기식당', '다시, 17시 42분의 사진', '310관 어딘가', '지하 4층 우편취급국'];
async function title() {
  await Scene.set('title', { at: 0.86, overlay: TITLE_EYES, alt: '편지를 든 로봇 모모가 310관 로비에 서 있다' }); const t = $('#title'), n = Save.d.done; $('#hud').hidden = true;
  t.innerHTML = `<div><p class="ov1">중앙대학교 K-MOOC 멀티모달 인공지능의 이해와 학습</p><h1><span>310관에서</span><span>사라진 모모</span></h1><p class="sub">졸업을 앞둔 겨울 저녁, 연구 로봇이 사라졌다.<br>책상 위에 있던 빈 편지 봉투도 함께.</p><div class="btns">${n > 0 && n < 6 ? `<button class="b gold cont">${n + 1}장부터 이어하기</button><button class="b new">처음부터</button>` : '<button class="b gold new">조사 시작</button>'}</div><p class="tip">소리를 켜면 더 좋습니다. 꺼도 모든 퍼즐을 풀 수 있습니다.</p></div>`; t.classList.add('on'); await Veil.off();
  const from = await new Promise(r => { $('.new', t).onclick = () => r(1); const c = $('.cont', t); if (c) c.onclick = () => r(n + 1); });
  Sound.init(); Sound.play('click'); if (from === 1) Save.clear(); t.classList.remove('on'); play(from);
}
async function play(from) {
  Hint.set(); $('#hud').hidden = false; Sound.music('search');
  for (let i = from; i <= 6; i++) { await Veil.chapter(i, LESSONS[i - 1].title, PLACES[i - 1]); await CH[i](); Hint.set(); Save.put({ done: Math.max(Save.d.done, i) }); Sound.play('stage', { vol: 0.6 }); await Book.show(i - 1, true); }
  await Veil.on(900); $('#place').textContent = ''; await CH.finale(); await Veil.on(1200); ending();
}
async function ending() {
  $('#hud').hidden = true; Hint.set(); Sound.ambience('hall', 0.6); Sound.music('title'); await Scene.set('title', { at: 0.86, overlay: TITLE_EYES }); const t = $('#title'); t.innerHTML = ''; t.classList.add('on', 'end'); await Veil.off();
  const box = el('<div class="after" role="button" tabindex="0" aria-label="눌러서 계속"></div>'); t.append(box); let cur; box.onclick = () => cur && cur.skip();
  for (const l of ['모모는 사진을 보고, 소리를 듣고,\n사람이 남긴 글을 읽으며 세상을 배웠습니다.', '여러분도 모모와 함께\n서로 다른 정보를 잇고 해석했습니다.', '그렇다면 실제 인공지능은\n이 모든 정보를 어떻게 이해할까요?']) { const p = el('<p></p>'); box.append(p); cur = Talk.type(p, l, '', { slow: true }); await cur.done; await wait(750); }
  cur = null; await wait(700); box.classList.add('out'); await wait(600);
  const W = [['1·2주차', '사진과 소리와 글을 AI는 어떤 숫자로 바꿀까'], ['3주차', '서로 다른 데이터의 짝을 어떻게 찾을까'], ['4주차', '여러 정보를 합치는 데에는 어떤 방법이 있을까'], ['5주차', 'CLIP은 어떻게 사진과 문장을 함께 배웠을까'], ['6주차', 'GPT-4V와 Gemini는 어떤 구조로 이미지를 읽을까']];
  t.innerHTML = `<div class="promo"><p class="ov1">중앙대학교 K-MOOC</p><h2>멀티모달 인공지능의<br>이해와 학습</h2><ol>${W.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><div class="btns"><a class="b gold" href="${COURSE}" target="_blank" rel="noopener">강좌 살펴보기</a><button class="b rec">조사 기록 다시 보기</button><button class="b re">다시 플레이</button></div><p class="tip">이 게임은 강의 개념을 단순화한 교육용 시뮬레이션이며, 실제 AI 모델을 실행하지 않습니다. 등장하는 사건과 건물의 세부는 허구입니다. 그림, 음악, 코드 제작에 생성형 AI를 활용했습니다.</p></div>`;
  $('.rec', t).onclick = () => Book.show(0); $('.re', t).onclick = () => { Save.clear(); t.classList.remove('on', 'end'); Veil.on().then(() => play(1)); };
}
/* ?ch=3 처럼 주소에 적으면 해당 장부터 시작(점검용) */
(async () => {
  const q = +new URLSearchParams(location.search).get('ch'); if (q >= 1 && q <= 7) Save.put({ done: Math.max(Save.d.done, q - 1) });
  for (const n of ['desk', 'momo', 'lobby', 'atrium', 'cafeteria', 'farewell', 'postoffice', 'book', 'paper']) setTimeout(() => { new Image().src = `assets/${n}.webp`; }, 600);
  if (q >= 1 && q <= 7) { await Scene.set('title', { at: 0.86, overlay: TITLE_EYES }); const t = $('#title'); t.innerHTML = `<div><h1><span>${q > 6 ? "마지막 장면" : q + "장"}부터</span></h1><div class="btns"><button class="b gold new">조사 시작</button></div></div>`; t.classList.add('on'); await Veil.off(); await once($('.new', t)); Sound.init(); t.classList.remove('on'); play(q); } else title();
})();
