/* 5장. 끊어지는 신호 — 흔들린 사진과 또렷한 소리, 지금 믿을 쪽을 고른다 */
CH[5] = async () => {
  await Scene.set('lobby', { amb: 'hall', music: 'signal', at: 0.7 }); await Veil.off();
  await say(['시스템', '모모의 신호 수신.', { snd: 'data', sv: 0.4 }], ['서윤', '어디예요? 지금 어디 있는 거예요?'], ['시스템', '사진 1장, 소리 1건 도착. 위치 정보 없음.'], ['서윤', '모모가 움직이면서 보냈나 봐요. 둘 다 멀쩡하지는 않을 거예요.']);
  await trust(0);
  await say(['서윤', '로비를 지나갔네요. 그런데 어디로 가는 걸까요?'], ['시스템', '7분 뒤의 새 신호 수신.', { snd: 'data', sv: 0.4 }]);
  await trust(1);
  await say(['서윤', '아까는 소리를, 이번에는 사진을 믿으셨네요.'], ['서윤', '모모도 그때그때 믿을 쪽을 더 크게 반영해요. 이걸 게이트라고 불러요.', { term: '게이트' }], ['시스템', '현재 위치. 310관 지하 4층, 우편취급국.', { snd: 'right', sv: 0.4 }], ['서윤', '우편취급국…….', { slow: 1 }], ['서윤', '봉투. 편지 봉투를 들고 갔잖아요.'], ['서윤', '먼저 내려가 주시겠어요? 저…… 이것만 챙겨서 금방 갈게요.'], ['', '서윤의 손이 상자에서 액자를 꺼낸다.', { snd: 'put' }]);
};
async function trust(n) {
  const PL = [['cafeteria', '참슬기식당'], ['lobby', '1층 로비'], ['postoffice', '우편취급국']];
  const q = [
    { time: '18시 24분', good: 'snd', at: 1, pic: '흔들려서 어디인지 모르겠다', snd: ['escalator', '덜컹, 덜컹. 에스컬레이터 소리', '규칙적으로 덜컹거리는 에스컬레이터', k => k % 4 ? 0.2 : 0.75],
      no: '사진이 심하게 흔들렸다. 이것만 보고는 어디인지 알 수 없다.', ask: '에스컬레이터가 있는 곳은 어디일까요?', miss: '여기에는 에스컬레이터가 없다.', fin: '에스컬레이터가 있는 1층 로비. 모모는 여기를 지나갔다.', hint: ['둘 중 하나는 알아볼 수 없을 만큼 흔들렸어.', '소리를 고르고, 에스컬레이터가 보이는 곳을 찾아봐.'] },
    { time: '18시 31분', good: 'pic', at: 2, pic: '창구와 소포 상자가 또렷하다', snd: ['fan', '우우웅. 환풍기 소음뿐', '귀를 덮는 환풍기 소음', k => 0.7 + 0.3 * Math.sin(k * 2.3)],
      no: '환풍기 소음뿐이다. 아까는 소리가 도움이 되었지만, 이번에는 아니다.', ask: '창구와 소포 상자가 있는 곳은 어디일까요?', miss: '여기에는 소포를 맡기는 창구가 없다.', fin: '소포를 맡기는 창구. 모모는 우편취급국에 있다.', hint: ['아까 믿었던 쪽이 이번에도 멀쩡한지 봐.', '사진을 고르고, 소포를 보내는 곳을 찾아봐.'] }
  ][n];
  const s = Work.open(`<div class="tr"><h3>${q.time}, 모모가 보낸 사진과 소리</h3><p class="lead">지금 모모를 찾는 데 <b>더 믿을 만한 쪽</b>을 고르세요.</p>
    <div class="duo"><article class="rec" data-k="pic"><div class="shot s${n}"></div><h4>사진</h4><p>${q.pic}</p><span class="wt"><i></i><em></em></span><button class="b go">사진을 믿는다</button></article>
    <article class="rec" data-k="snd"><button class="shot hear" aria-label="소리 듣기">${ICON.play}${ICON.wave(Array.from({ length: 18 }, (_, k) => q.snd[3](k)))}</button><h4>소리</h4><p>${q.snd[1]}</p><span class="wt"><i></i><em></em></span><button class="b go">소리를 믿는다</button></article></div>
    <div class="where" hidden>${PL.map(([im, nm], i) => `<button data-i="${i}"><span class="p-${im}"></span><b>${nm}</b></button>`).join('')}</div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="mblur" x="-10%" width="120%"><feGaussianBlur stdDeviation="${innerWidth < innerHeight ? '11 2' : '24 4'}"/></filter></svg></div>`, 'wide flat');
  const recs = $$('.rec', s); $('.hear', s).onclick = () => { Sound.play(q.snd[0], { vol: 0.8 }); caption(q.snd[2]); };
  Hint.set(...q.hint); Work.memo(n ? '아까와 상황이 달라졌다. 다시 살펴보자.' : '사진과 소리의 상태를 비교해 보자.');
  await new Promise(ok => recs.forEach(r => $('.go', r).onclick = () => { if (r.dataset.k === q.good) return ok(); r.classList.remove('bad'); void r.offsetWidth; r.classList.add('bad'); Work.memo(q.no, 'no'); }));
  // 고른 쪽을 크게 반영한다는 뜻을 막대로 보여 준다(비율은 예시)
  recs.forEach(r => { const g = r.dataset.k === q.good; r.classList.remove('bad'); r.classList.add(g ? 'yes' : 'faint'); $('.wt i', r).style.width = g ? '90%' : '10%'; $('.wt em', r).textContent = g ? '크게 반영' : '조금만 반영'; });
  $('.tr', s).classList.add('two'); $('.where', s).hidden = false; $('.lead', s).innerHTML = `<b>${q.ask}</b>`; Sound.play('link'); Work.memo(q.good === 'pic' ? '사진을 믿고 장소를 찾아보자.' : '소리를 믿고 장소를 찾아보자.');
  await new Promise(ok => $$('.where button', s).forEach(b => b.onclick = () => { if (+b.dataset.i === q.at) { b.classList.add('yes'); return ok(); } b.classList.add('out'); Work.memo(q.miss, 'no'); }));
  Sound.play('clue'); await Work.memo(q.fin, 'ok'); await wait(1300); await Work.close();
}
