/* 4장. 별이 둘인 사진 — 닮은 오답과 멀어지는 문장을 만든다 */
CH[4] = async () => {
  await Scene.set('cafeteria', { amb: 'cafe', music: 'warm', at: 0.35 }); await Veil.off();
  await say(['시스템', '모모의 학습 메모 3건 발견. 사진과의 연결이 끊어져 있음.'], ['서윤', '모모는 사진을 보고 혼자 문장을 붙이는 연습을 했어요. 틀리면 다시 쓰고요.']);
  await contrast();
  await say(['시스템', '연결 복구. 수첩 마지막 장에 새 메모가 있음.', { snd: 'page' }], ['모모', '편지 쓰는 법.', { noface: 1 }], ['모모', '하나. 종이와 봉투가 필요하다.', { noface: 1 }], ['모모', '둘. 받는 사람을 쓴다. 서윤.', { noface: 1 }], ['모모', '셋. ……모르겠다. 가서 물어본다.', { noface: 1 }], ['서윤', '편지……?', { slow: 1 }], ['서윤', '저한테요?', { slow: 1 }]);
};
const josa = w => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '은' : '는');
async function contrast() {
  // 물건과 단어를 같은 특징 축 위의 벡터로 두고 코사인 유사도를 계산한다
  const AX = ['star', 'navy', 'eye', 'ribbon', 'tassel', 'paper', 'blank'], vec = o => AX.map(a => o[a] || 0), cos = (a, b) => { const d = a.reduce((s, v, i) => s + v * b[i], 0), n = v => Math.hypot(...v); return n(a) && n(b) ? d / n(a) / n(b) : 0; };
  const OBJ = { cap: ['학사모', vec({ tassel: 1, navy: 0.5 }), [2, 0, 38, 62]], roll: ['졸업장', vec({ ribbon: 1, paper: 1 }), [9.5, 41, 20, 50]], frame: ['모모의 사진', vec({ star: 1, eye: 1 }), [18.5, 22, 33, 61]], book: ['수첩', vec({ star: 1, navy: 1, paper: 0.6 }), [48.5, 31, 15, 41]], env: ['편지 봉투', vec({ paper: 1, blank: 1 }), [70, 56, 29, 37]] };
  const WORD = { star: '별이 있는', navy: '남색 표지의', eye: '파란 눈의', ribbon: '리본을 두른', tassel: '금색 술이 달린', paper: '종이로 만든', blank: '아직 비어 있는' };
  const Q = [
    { goal: 'book', memo: '서윤이 매일 밤 펼치던 것.', no: '서윤이 밤마다 펼쳐서 무언가를 적던 물건이다.', near: ['별이 있는 것이 둘이나 있다. ‘별’만으로는 수첩과 모모를 구별할 수 없다.', '종이로 된 물건이 많다. 수첩만의 특징을 넣어 보자.'], fin: '별 하나로는 부족했고, 남색 표지가 둘을 갈라놓았다.', hint: ['매일 밤 펼치는 물건이라면 펼칠 수 있는 것이겠지.', '수첩과 모모는 둘 다 별이 있어. 수첩에만 있는 특징을 함께 골라 봐.', '‘별이 있는’과 ‘남색 표지의’를 함께 써 봐.'] },
    { goal: 'frame', memo: '서윤이 오래 놓지 못한 것.', no: '17시 42분, 서윤의 손이 머문 곳을 떠올려 보자.', near: ['이번에는 수첩이 따라온다. 모모에게만 있는 특징이 필요하다.', '다른 물건의 특징이 섞였다.'], fin: '별과 파란 눈. 처음 모모를 찾을 때 썼던 특징이다.', hint: ['앞 장에서 손이 머물렀던 물건이야.', '이번에는 수첩이 헷갈리는 오답이야. 모모의 얼굴을 떠올려 봐.'] },
    { goal: 'env', memo: '사건 뒤에 책상에서 사라진 것.', no: '연구실 책상에는 네모난 먼지 자국만 남아 있었다.', near: ['종이로 만든 것이라면 졸업장도 있다.', '다른 물건의 특징이 섞였다.'], fin: '아직 비어 있는 종이. 누군가 쓰기를 기다리는 봉투다.', hint: ['연구실 책상 위의 빈 자리를 기억해?', '졸업장과 봉투는 둘 다 종이야. 둘을 가르는 말은 무엇일까?'] }
  ];
  const s = Work.open(`<div class="ct"><div class="photo5"><img src="assets/farewell.webp" alt="학사모, 졸업장, 모모의 사진, 수첩, 편지 봉투가 있는 사진">${Object.entries(OBJ).map(([k, [n, , r]]) => `<button class="ob" data-k="${k}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" aria-label="${n}"><b><span>${n}</span><i></i><em></em></b></button>`).join('')}</div>
   <div class="side"><small class="cnt"></small><p class="hand"></p><p class="lead"></p><div class="slots"><button class="slot"></button><button class="slot"></button><span class="noun"></span></div><div class="words">${Object.entries(WORD).map(([k, w]) => `<button class="w" data-w="${k}">${w}</button>`).join('')}</div><button class="b gold ok" disabled>이 문장으로 잇기</button></div></div>`, 'wide flat');
  const obs = $$('.ob', s), ok = $('.ok', s), slots = $$('.slot', s), lead = $('.lead', s);
  for (let r = 0; r < Q.length; r++) {
    const q = Q[r]; let pick = [], phase = 0; $('.cnt', s).textContent = `끊어진 메모 ${r + 1} / 3`; $('.hand', s).textContent = q.memo; lead.textContent = '메모가 가리키는 물건을 사진에서 누르세요.'; s.classList.remove('build'); obs.forEach(o => o.classList.remove('goal')); ok.disabled = true; Hint.set(...q.hint);
    const draw = () => { const v = vec(Object.fromEntries(pick.map(w => [w, 1]))); slots.forEach((b, i) => { b.textContent = pick[i] ? WORD[pick[i]] : '　'; b.classList.toggle('full', !!pick[i]); }); $$('.w', s).forEach(b => b.classList.toggle('used', pick.includes(b.dataset.w))); obs.forEach(o => { const c = cos(v, OBJ[o.dataset.k][1]); $('i', o).style.width = c * 100 + '%'; $('em', o).textContent = pick.length ? c.toFixed(2) : ''; o.style.setProperty('--c', c); }); ok.disabled = pick.length < 2; };
    draw(); await new Promise(next => obs.forEach(o => o.onclick = () => { if (phase) return; if (o.dataset.k !== q.goal) return Work.memo(josa(OBJ[o.dataset.k][0]) + ' 아닌 것 같다. ' + q.no, 'no'); phase = 1; o.classList.add('goal'); Sound.play('link'); next(); }));
    $('.noun', s).textContent = OBJ[q.goal][0]; s.classList.add('build'); lead.textContent = '단어 두 개로 문장을 만드세요. 이 물건의 유사도는 높고, 나머지는 낮아야 합니다.'; Work.memo(r ? '어떤 물건이 가장 헷갈리는지 먼저 살펴보자.' : '별이 붙은 물건이 둘이다. 문장이 어느 쪽을 가리키는지 분명해야 한다.');
    await new Promise(next => {
      $$('.w', s).forEach(b => b.onclick = () => { const w = b.dataset.w; if (pick.includes(w)) pick = pick.filter(x => x !== w); else { if (pick.length === 2) pick.shift(); pick.push(w); } Sound.play('put', { vol: 0.4, rate: 1.3 }); draw(); });
      slots.forEach((b, i) => b.onclick = () => { if (pick[i]) { pick.splice(i, 1); Sound.play('click', { vol: 0.4 }); draw(); } });
      ok.onclick = () => { const v = vec(Object.fromEntries(pick.map(w => [w, 1]))), sc = Object.entries(OBJ).map(([k, o]) => [k, cos(v, o[1])]).sort((a, b) => b[1] - a[1]), g = sc.find(x => x[0] === q.goal)[1], best = sc.find(x => x[0] !== q.goal); if (g - best[1] > 0.25 && g > 0.8) return next(); Work.memo(g <= best[1] + 0.001 ? `이 문장은 ${OBJ[best[0]][0]}에도 똑같이, 혹은 더 가깝다.` : `${OBJ[q.goal][0]} ${g.toFixed(2)}, ${OBJ[best[0]][0]} ${best[1].toFixed(2)}. 차이가 작다. ${q.near[pick.includes(r === 2 ? 'paper' : 'star') ? 0 : 1]}`, 'no'); };
    });
    Sound.play(r === 2 ? 'right' : 'clue'); s.classList.add('pull'); obs.forEach(o => o.onclick = null); await Work.memo(q.fin, 'ok'); await wait(1300); s.classList.remove('pull');
  }
  await Work.close();
}
