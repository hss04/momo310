/* 단서 수첩: 왼쪽은 사건 기록, 오른쪽은 강의 개념 */
const Save = (() => { const K = 'momo310.save'; let d = { done: 0 }; try { d = Object.assign(d, JSON.parse(localStorage.getItem(K))); } catch {} return { get d() { return d; }, put(o) { Object.assign(d, o); try { localStorage.setItem(K, JSON.stringify(d)); } catch {} }, clear() { d = { done: 0 }; try { localStorage.removeItem(K); } catch {} } }; })();

function padFig(size = '') { // 3장에서 표시한 해석을 다시 그린다
  const { p1, p2 } = Save.d; if (!p1) return ''; const X = v => 40 + v * 200, Y = v => 122 - v * 104;
  return `<g ${INK}><path d="M40 14v108h208"/></g>${tx(228, 138, '기쁨')}${tx(20, 24, '아쉬')}${tx(20, 40, '움')}<circle cx="${X(p1[0])}" cy="${Y(p1[1])}" r="7" fill="none" stroke="#7d7390" stroke-width="2.500" stroke-dasharray="3 3"/>${tx(X(p1[0]), Y(p1[1]) - 12, '처음')}${p2 ? `<circle cx="${X(p2[0])}" cy="${Y(p2[1])}" r="22" fill="#e9a73a" opacity=".3"/><circle cx="${X(p2[0])}" cy="${Y(p2[1])}" r="7" fill="#d9912f"/>${tx(X(p2[0]), Y(p2[1]) + 24, '나중')}` : ''}`;
}
const Book = (() => {
  const root = $('#book'); let idx = 0, more = false, side = 'l', close = null, last = false;
  function left(i) {
    const L = LESSONS[i], pic = L.photo[0] === 'momo' ? '<div class="dark"></div>' : `<img src="assets/${L.photo[0]}.webp" alt="">`;
    const old = LESSONS.slice(0, i).map(o => `<s>${o.guess}</s>`).join('');
    return `<div class="pg l"><small>사건 기록 ${i + 1}</small><h3>${L.title}</h3><figure class="snap">${pic}<figcaption>${L.photo[1]}</figcaption></figure><ul>${L.clues.map(c => `<li>${c}</li>`).join('')}</ul><div class="guess"><b>모모는 왜 사라졌을까</b>${old}<span>${L.guess}</span></div><svg class="fig" viewBox="0 0 290 146" role="img" aria-label="${L.ko} 도식">${L.fig || padFig()}</svg></div>`;
  }
  function right(i) {
    const L = LESSONS[i];
    return `<div class="pg r"><small>${L.week}</small><h3>${L.ko}</h3><p class="en">${L.en}</p>${more ? `<div class="deep">${L.more.map((t, k) => k % 2 ? `<p>${t}</p>` : `<h4>${t}</h4>`).join('')}<p class="src">강의 자료 ${L.src}</p></div>` : `<h4>방금 한 일</h4><p>${L.did}</p><h4>실제 AI에서는</h4><p>${L.ai}</p><h4>일상에서는</h4><p>${L.life}</p>`}</div>`;
  }
  function draw(anim) {
    const n = Math.max(1, Save.d.done), empty = !Save.d.done;
    root.innerHTML = `<div class="bk ${side} ${anim || ''}"><div class="tabs">${LESSONS.slice(0, n).map((L, i) => empty ? '' : `<button data-i="${i}" class="${i === idx ? 'on' : ''}" aria-label="${i + 1}장 ${L.title}">${i + 1}</button>`).join('')}</div>${empty ? '<div class="pg l"><small>사건 기록</small><h3>아직 비어 있다</h3><p>조사를 마친 기록이 이곳에 붙는다.</p></div><div class="pg r"></div>' : left(idx) + right(idx)}</div><div class="bkbar">${empty ? '' : `<button class="turn">${side === 'l' ? '개념 읽기' : '사건 기록 보기'}</button><button class="deepbtn">${more ? '핵심 설명으로' : '자세히 알아보기'}</button>`}<button class="ok">${last ? '조사 계속하기' : '수첩 덮기'}</button></div>`;
    const m = $('.snap .dark', root); if (m) m.append(momo());
    $$('.tabs button', root).forEach(b => b.onclick = () => { idx = +b.dataset.i; more = false; Sound.play('page'); draw('flip'); });
    const d = $('.deepbtn', root), t = $('.turn', root); if (d) d.onclick = () => { more = !more; side = 'r'; Sound.play('page'); draw('flip'); }; if (t) t.onclick = () => { side = side === 'l' ? 'r' : 'l'; Sound.play('page'); draw('flip'); };
    $('.ok', root).onclick = () => { root.classList.remove('on'); Sound.play('close', { vol: 0.6 }); const c = close; close = null; setTimeout(() => { root.innerHTML = ''; c && c(); }, 380); };
  }
  function show(i, isLesson = false) { return new Promise(r => { idx = clamp(i, 0, 5); more = false; last = isLesson; side = isLesson && document.body.classList.contains('port') ? 'r' : 'l'; close = r; Sound.play('open', { vol: 0.7 }); draw('open'); root.classList.add('on'); $('.ok', root).focus({ preventScroll: true }); }); }
  $('#bookbtn').onclick = () => { if (!Talk.open && !close) show(Save.d.done - 1); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && close) $('.ok', root).click(); });
  return { show };
})();
