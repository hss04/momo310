/* 오디오: 배경음악 / 환경음 / 효과음 / 타건음 네 갈래의 독립 볼륨 */
const Sound = (() => {
  const KEY = 'momo310.audio';
  const vol = Object.assign({ music: 0.55, amb: 0.7, sfx: 0.85, type: 0.6, mute: false, caption: true }, store(KEY));
  let ctx, bus = {}, wet, cache = {}, loops = null, blips = new Set(), lastBlip = 0, active = new Map(), mood = null, musicTimer = 0, nextNote = 0, beat = 0, irs = {}, song = null;
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)) || {}; localStorage.setItem(k, JSON.stringify(v)); } catch { return {}; } }
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch { return; }
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(ctx.destination);
    bus.master = ctx.createGain(); bus.master.connect(lim);
    for (const k of ['music', 'amb', 'sfx', 'type']) { bus[k] = ctx.createGain(); bus[k].connect(bus.master); }
    wet = ctx.createConvolver(); const wg = ctx.createGain(); wg.gain.value = 0.9; wet.connect(wg); wg.connect(bus.sfx);
    const mv = ctx.createConvolver(); mv.buffer = irBuf(2.6, 0.7, 2600); const mg = ctx.createGain(); mg.gain.value = 0.5; mv.connect(mg); mg.connect(bus.music); bus.musicWet = mv;
    space('room'); apply(); ctx.resume();
    for (const [n, url] of Object.entries(window.SFX_FILES || {})) fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).then(b => { cache[n] = b; }).catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); if (song && song.el) { if (document.hidden) song.el.pause(); else song.el.play().catch(() => {}); } });
  }
  function irBuf(s, dec, br) { const ch = Synth.ir(ctx.sampleRate, s, dec, br), b = ctx.createBuffer(2, ch[0].length, ctx.sampleRate); b.getChannelData(0).set(ch[0]); b.getChannelData(1).set(ch[1]); return b; }
  const SPACE = { room: [0.5, 0.09, 4000], hall: [2.8, 0.75, 3200], cafe: [1.1, 0.25, 3500], post: [1.6, 0.4, 3000] };
  function space(n) { if (!ctx) return; wet.buffer = irs[n] ||= irBuf(...SPACE[n]); }
  function apply() {
    store(KEY, vol); if (!ctx) return; const t = ctx.currentTime;
    if (song && song.el) song.el.volume = tagVol();
    bus.master.gain.setTargetAtTime(vol.mute ? 0 : 1, t, 0.02);
    for (const k of ['music', 'amb', 'sfx', 'type']) bus[k].gain.setTargetAtTime(vol[k] * vol[k] * ({ music: 0.28, amb: 0.08, sfx: 0.75, type: 0.62 })[k], t, 0.03);
  }
  function get(n, amb) {
    if (cache[n]) return cache[n]; const x = amb ? Synth.ambient(n, ctx.sampleRate) : Synth.render(n, ctx.sampleRate);
    const b = ctx.createBuffer(1, x.length, ctx.sampleRate); b.getChannelData(0).set(x); return cache[n] = b;
  }
  /* 같은 이름의 소리는 겹치지 않는다(solo:false로 해제). 반환값의 stop()으로 중단 */
  function play(n, { vol: g = 1, rate = 1, pan = 0, rev = 0.18, delay = 0, solo = true, to = 'sfx' } = {}) {
    if (!ctx || !n) return { stop() {} };
    if (solo && active.has(n)) active.get(n).stop();
    const s = ctx.createBufferSource(), a = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    s.buffer = get(n); s.playbackRate.value = rate; a.gain.value = g; if (p.pan) p.pan.value = pan;
    s.connect(a); a.connect(p); p.connect(bus[to]); if (rev && to === 'sfx') { const r = ctx.createGain(); r.gain.value = rev; p.connect(r); r.connect(wet); }
    s.start(ctx.currentTime + delay);
    const h = { stop() { try { a.gain.setTargetAtTime(0, ctx.currentTime, 0.015); s.stop(ctx.currentTime + 0.08); } catch {} } };
    if (solo) active.set(n, h); s.onended = () => { if (active.get(n) === h) active.delete(n); a.disconnect(); p.disconnect(); };
    return h;
  }
  /* 타건음: 최소 간격을 두고, 음높이와 세기를 조금씩 흔든다 */
  const VOICE = { '서윤': ['keyWarm', 0.62, 0.07, 72], '모모': ['keyMomo', 0.34, 0.09, 78], '시스템': ['keySys', 0.3, 0.05, 66], '': ['keySoft', 0.3, 0.06, 84] };
  function blip(who) {
    if (!ctx) return; const [n, g, sp, gap] = VOICE[who] || VOICE[''], now = performance.now(); if (now - lastBlip < gap) return; lastBlip = now;
    const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = get(n);
    const scale = who === '모모' ? [1, 1.122, 1.26, 0.944][Math.random() * 4 | 0] : 1;
    s.playbackRate.value = scale * (1 - sp / 2 + Math.random() * sp); a.gain.value = g * (0.75 + Math.random() * 0.4);
    s.connect(a); a.connect(bus.type); s.start(); const h = { s, a }; blips.add(h); s.onended = () => blips.delete(h);
  }
  function stopBlips() { blips.forEach(({ s, a }) => { try { a.gain.value = 0; s.stop(); } catch {} }); blips.clear(); }
  function ambience(n, g = 1) {
    if (!ctx) return; if (loops && loops.n === n) { loops.g.gain.setTargetAtTime(g, ctx.currentTime, 0.4); return; }
    if (loops) { const o = loops; o.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(() => { try { o.s.stop(); } catch {} }, 2500); loops = null; }
    if (!n) return; space(n); const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = get(n, true); s.loop = true; a.gain.value = 0; a.gain.setTargetAtTime(g, ctx.currentTime, 0.9); s.connect(a); a.connect(bus.amb); s.start(); loops = { n, s, g: a };
  }
  const ambLevel = g => { if (loops) loops.g.gain.setTargetAtTime(g, ctx.currentTime, 0.25); };
  /* 배경음악: 펠트 피아노 음 하나로 화음을 드문드문 연주. 모모의 신호(솔-도)가 선율에 숨어 있다 */
  const M = {
    title: { bpm: 66, ch: [[-9, -2, 3, 7], [-14, -2, 2, 5], [-12, -5, 0, 3], [-7, -4, 0, 5]], mel: [10, 15, null, 14, 10, null, 7, null], g: 0.3 },
    search: { bpm: 60, ch: [[-12, -5, 0, 3], [-16, -4, 0, 3], [-9, -2, 3, 7], [-14, -2, 2, 5]], mel: [null, 7, null, null, 3, null, 2, null], g: 0.24 },
    signal: { bpm: 72, ch: [[-12, -5, 0], [-12, -4, 1], [-12, -5, 0], [-14, -5, -2]], mel: [null, null, 7, null, null, 8, null, null], g: 0.22 },
    warm: { bpm: 54, ch: [[-9, -2, 3, 7], [-7, 0, 5, 8], [-9, -2, 3, 7], [-14, -2, 2, 5]], mel: [10, 15, null, null, 12, 10, null, 7], g: 0.3 }
  };
  /* assets/bgm의 곡을 필요할 때 불러와 반복 재생한다. 못 불러오면 합성 피아노로 대신한다 */
  const BGM = n => 'assets/bgm/' + n + '.mp3';
  const FILE = location.protocol === 'file:'; // 이때는 fetch가 막히므로 audio 태그로 재생한다
  const tagVol = () => vol.mute ? 0 : vol.music * vol.music * 0.28;
  function music(n) {
    if (!ctx || mood === n) return; mood = n; clearInterval(musicTimer); if (song) { song.stop(); song = null; } if (!n) return;
    const fail = () => { if (mood === n) { song = null; piano(); } };
    if (FILE) {
      const el = new Audio(BGM(n)); el.loop = true; el.volume = tagVol(); el.onerror = fail; el.play().catch(() => {});
      song = { n, el, stop() { el.onerror = null; el.pause(); el.removeAttribute('src'); } }; return;
    }
    fetch(BGM(n)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => mood === n ? ctx.decodeAudioData(b) : null).then(b => {
      if (!b || mood !== n || song) return;
      const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.loop = true; a.gain.value = 0; a.gain.setTargetAtTime(1, ctx.currentTime, 0.7);
      s.connect(a); a.connect(bus.music); s.start(); s.onended = () => a.disconnect();
      song = { n, stop() { a.gain.setTargetAtTime(0, ctx.currentTime, 0.6); s.stop(ctx.currentTime + 3); } };
    }).catch(fail);
  }
  function piano() {
    beat = 0; clearInterval(musicTimer); nextNote = ctx.currentTime + 0.6;
    musicTimer = setInterval(() => {
      if (ctx.state !== 'running') return; if (nextNote < ctx.currentTime - 1) nextNote = ctx.currentTime + 0.1;
      const m = M[mood], q = 60 / m.bpm;
      while (nextNote < ctx.currentTime + 0.35) {
        const bar = Math.floor(beat / 8), c = m.ch[bar % m.ch.length], i = beat % 8;
        if (i === 0) note(c[0], m.g, nextNote); if ([2, 3, 5].includes(i)) note(c[1 + (i % (c.length - 1))], m.g * 0.55, nextNote + Math.random() * 0.02);
        if (bar % 2 === 1 || mood === 'warm') { const k = m.mel[i]; if (k !== null) note(k, m.g * 0.75, nextNote + 0.01); }
        beat++; nextNote += q;
      }
    }, 120);
  }
  function note(semi, g, t) { const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = get('piano'); s.playbackRate.value = Math.pow(2, semi / 12); a.gain.value = 1.8 * g * (0.85 + Math.random() * 0.3); s.connect(a); a.connect(bus.music); a.connect(bus.musicWet); s.start(t); }
  return { init, play, blip, stopBlips, ambience, ambLevel, music, vol, apply, get liveBlips() { return blips.size; }, get ctx() { return ctx; }, get song() { return song ? song.n : null; }, get musicBus() { return bus.music; } };
})();
