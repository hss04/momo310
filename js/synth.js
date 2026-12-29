/* 효과음 합성기 — 파일 없이 파형을 직접 계산한다.
   사물음은 전자음이 아니라 물리적 구조(공진 모드, 마찰 입자, 충돌 간격)를 흉내 내어 만든다. */
(function (root) {
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const rr = (a, b) => a + (b - a) * rnd();
  const buf = (sr, s) => new Float32Array(Math.ceil(sr * s));

  // 2차 필터(RBJ biquad)
  function biquad(x, sr, type, f, q = 0.707) {
    const w = TAU * Math.min(f, sr * 0.45) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * q);
    let b0, b1, b2; const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
    if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; }
    else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); }
    else { b0 = a; b1 = 0; b2 = -a; }
    const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  }
  const noise = (sr, s) => { const o = buf(sr, s); for (let i = 0; i < o.length; i++) o[i] = rnd() * 2 - 1; return o; };
  const env = (x, sr, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / sr); return x; };
  const mix = (o, x, at, g, sr) => { const s = Math.floor(at * sr); for (let i = 0; i < x.length && s + i < o.length; i++) if (s + i >= 0) o[s + i] += x[i] * g; return o; };
  const norm = (x, p = 0.8) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < x.length; i++) x[i] *= p / m; return x; };
  const fade = (x, sr, a = 0.002, b = 0.02) => { const n = x.length, A = a * sr, B = b * sr; for (let i = 0; i < n; i++) x[i] *= Math.min(1, i / A, (n - 1 - i) / B); return x; };

  // 공진 모드 합: [주파수, 세기, 감쇠시간]
  function modes(sr, s, list) {
    const o = buf(sr, s);
    for (const [f, g, d] of list) { const p = rnd() * TAU; for (let i = 0; i < o.length; i++) { const t = i / sr; if (t > d * 7) break; o[i] += g * Math.sin(TAU * f * t + p) * Math.exp(-t / d); } }
    return o;
  }
  const burst = (sr, s, d, type, f, q) => env(biquad(noise(sr, s), sr, type, f, q), sr, t => Math.exp(-t / d));

  /* ── 재질 ── */
  // 스테인리스 식판: 얇은 판의 비조화 공진 + 초기 충돌 잡음
  function plate(sr, bright, dec) {
    const base = [410, 655, 970, 1430, 1890, 2510, 3180, 3990, 4870, 5900, 7100, 8450];
    const o = modes(sr, 1.3, base.map((f, i) => [f * rr(0.985, 1.015), (0.35 + bright * i / 12) * rr(0.5, 1) / (1 + i * 0.12), dec * rr(0.6, 1.2) / (1 + i * 0.22)]));
    // 두 갈래로 갈라진 모드의 맥놀이 → 금속 특유의 떨림
    mix(o, modes(sr, 1.3, base.slice(2, 8).map(f => [f * 1.012, 0.25, dec * 0.7])), 0, 1, sr);
    mix(o, burst(sr, 0.05, 0.006, 'hp', 2500), 0, 2.2, sr);
    mix(o, burst(sr, 0.1, 0.018, 'bp', 320, 1), 0, 2, sr);
    return o;
  }
  // 종이: 섬유가 튀는 미세 입자 + 부드러운 마찰
  function paper(sr, s, density, shape, bright = 1) {
    const o = buf(sr, s), n = Math.floor(density * s);
    for (let k = 0; k < n; k++) {
      const at = rnd() * s, a = shape(at / s); if (rnd() > a) continue;
      const L = rr(0.0008, 0.006), g = burst(sr, L * 4, L, 'bp', rr(1500, 6500) * bright, rr(0.7, 2.4));
      mix(o, g, at, a * Math.pow(rnd(), 2.2) * 2.4, sr);
    }
    const fr = biquad(biquad(noise(sr, s), sr, 'bp', 3300 * bright, 0.5), sr, 'hp', 700);
    let w = 0; for (let i = 0; i < fr.length; i++) { if (i % 180 === 0) w = 0.65 * w + 0.35 * rnd(); fr[i] *= shape(i / sr / s) * (0.15 + w * 0.6) * 0.5; }
    return mix(o, fr, 0, 1, sr);
  }
  const wood = (sr, f, d = 0.045) => { const o = modes(sr, 0.35, [[f, 1, d], [f * 2.31, 0.5, d * 0.5], [f * 3.9, 0.28, d * 0.3], [f * 5.8, 0.12, d * 0.2]]); return mix(o, burst(sr, 0.02, 0.003, 'lp', 3500), 0, 0.8, sr); };
  const card = sr => { const o = modes(sr, 0.4, [[82, 1, 0.07], [138, 0.8, 0.05], [231, 0.45, 0.035]]); mix(o, burst(sr, 0.2, 0.03, 'lp', 900), 0, 1.6, sr); return o; };
  function step(sr) {
    const o = buf(sr, 0.32);
    mix(o, modes(sr, 0.2, [[rr(88, 105), 1, 0.03], [rr(180, 215), 0.45, 0.02]]), 0, 0.9, sr);
    mix(o, burst(sr, 0.05, 0.007, 'bp', rr(1400, 2000), 0.8), 0, 0.7, sr);
    mix(o, burst(sr, 0.09, 0.02, 'bp', rr(700, 1000), 0.7), 0.075, 0.55, sr);
    return o;
  }
  // 모모의 둥근 음색: 사인 + 약한 2·3배음 + 숨 같은 어택
  function round(sr, f0, f1, s, d) {
    const o = buf(sr, s); let p = 0;
    for (let i = 0; i < o.length; i++) {
      const t = i / sr, f = f1 + (f0 - f1) * Math.exp(-t / 0.018); p += TAU * f / sr;
      const e = Math.min(1, t / 0.006) * Math.exp(-t / d);
      o[i] = e * (Math.sin(p) + 0.22 * Math.sin(2 * p + 0.4) * Math.exp(-t / (d * 0.5)) + 0.09 * Math.sin(3.01 * p) * Math.exp(-t / (d * 0.3)));
    }
    mix(o, burst(sr, 0.012, 0.003, 'bp', 2200, 0.8), 0, 0.25, sr);
    return o;
  }
  const mallet = (sr, f, d = 0.35) => modes(sr, d * 5, [[f, 1, d], [f * 3.93, 0.22, d * 0.22], [f * 9.2, 0.05, d * 0.06]]);

  /* ── 효과음 목록 ── */
  const G = {
    signal(sr) { const o = buf(sr, 0.95); mix(o, round(sr, 640, 784, 0.35, 0.085), 0, 1, sr); mix(o, round(sr, 880, 1047, 0.5, 0.12), 0.26, 1, sr); return fade(o, sr); },
    signal3(sr) { const o = buf(sr, 1.1); [0, 0.24, 0.48].forEach(t => mix(o, round(sr, 640, 784, 0.35, 0.08), t, 1, sr)); return fade(o, sr); },
    tray(sr) {
      const o = buf(sr, 2.1); // 떨어진 식판이 튀며 간격이 점점 짧아진다
      let t = 0, gap = 0.31, g = 1;
      for (let k = 0; k < 9; k++) { mix(o, plate(sr, 0.9 - k * 0.05, 0.16 + 0.12 * g), t, g * rr(0.8, 1), sr); t += gap; gap *= 0.7; g *= 0.68; }
      mix(o, plate(sr, 1.2, 0.05), 0.09, 0.4, sr); mix(o, plate(sr, 1.3, 0.04), 0.17, 0.3, sr);
      return fade(o, sr, 0.0005, 0.3);
    },
    clink(sr) { const o = buf(sr, 0.7); mix(o, modes(sr, 0.6, [[2350, 1, 0.1], [3870, 0.6, 0.07], [5610, 0.4, 0.05], [7900, 0.2, 0.03]]), 0, 1, sr); mix(o, modes(sr, 0.4, [[2610, 0.6, 0.06], [4300, 0.4, 0.04]]), 0.085, 0.6, sr); return fade(o, sr); },
    paper(sr) { return paper(sr, 0.95, 620, t => Math.pow(Math.sin(Math.PI * t), 0.7) * (0.55 + 0.45 * Math.sin(t * 19)) ); },
    fold(sr) { const o = buf(sr, 1.1); mix(o, paper(sr, 0.45, 520, t => Math.sin(Math.PI * t)), 0, 0.8, sr); mix(o, paper(sr, 0.35, 1100, t => Math.exp(-t * 2) * Math.min(1, t * 20), 1.25), 0.55, 1.1, sr); return o; },
    page(sr) { return paper(sr, 0.5, 520, t => Math.pow(t, 1.6) * Math.min(1, (1 - t) * 9), 0.85); },
    envelope(sr) { const o = buf(sr, 0.9); mix(o, paper(sr, 0.4, 420, t => Math.sin(Math.PI * t), 0.8), 0, 0.7, sr); mix(o, card(sr), 0.42, 0.22, sr); mix(o, paper(sr, 0.38, 700, t => 1 - t, 1.1), 0.44, 0.8, sr); return o; },
    tape(sr) { // 접착면이 붙었다 떨어지기를 반복(stick-slip) → 거친 톱니 진폭
      const s = 1.05, n = biquad(noise(sr, s), sr, 'hp', 900), o = buf(sr, s); let p = 0, j = 1;
      for (let i = 0; i < o.length; i++) {
        const t = i / sr, k = t / s, f = 95 + 210 * k; p += f * j / sr; if (p >= 1) { p -= 1; j = rr(0.7, 1.35); }
        o[i] = n[i] * Math.pow(1 - p, 2.6) * Math.min(1, t / 0.03) * (k < 0.86 ? 0.55 + 0.45 * k : 0);
      }
      const y = biquad(o, sr, 'bp', 2900, 0.45); mix(y, burst(sr, 0.08, 0.012, 'hp', 1800), 0.9, 1.6, sr); return fade(y, sr);
    },
    stamp(sr) { // 스탬프 패드 '툭' → 책상 '쿵' + 손잡이 스프링
      const o = buf(sr, 1.0); mix(o, burst(sr, 0.12, 0.02, 'lp', 700), 0, 1.1, sr); mix(o, modes(sr, 0.2, [[150, 0.7, 0.025]]), 0, 0.6, sr);
      mix(o, modes(sr, 0.4, [[68, 1.4, 0.075], [118, 0.9, 0.05], [205, 0.5, 0.03]]), 0.42, 1.2, sr); mix(o, wood(sr, 320, 0.03), 0.42, 0.7, sr);
      mix(o, modes(sr, 0.2, [[1750, 0.2, 0.03], [2900, 0.12, 0.02]]), 0.5, 0.5, sr); return fade(o, sr);
    },
    box(sr) { const o = buf(sr, 1.0); mix(o, card(sr), 0.05, 1, sr); mix(o, paper(sr, 0.5, 260, t => 1 - t, 0.55), 0.08, 0.6, sr); mix(o, card(sr), 0.42, 0.55, sr); return o; },
    put(sr) { const o = buf(sr, 0.5); mix(o, wood(sr, 235, 0.04), 0, 1, sr); mix(o, wood(sr, 260, 0.03), 0.07, 0.35, sr); return o; },
    steps(sr) { const o = buf(sr, 2.6); [0, 0.56, 1.1, 1.68].forEach((t, i) => mix(o, step(sr), t, 0.65 + i * 0.11, sr)); return o; },
    wheels(sr) { // 고무바퀴 구름 + 타일 줄눈 + 작은 모터
      const s = 2.0, o = env(biquad(noise(sr, s), sr, 'bp', 260, 0.8), sr, () => 1.4), e = t => Math.min(1, t / 0.35, (s - t) / 0.5);
      for (let t = 0.15; t < s - 0.2; t += 0.2) { mix(o, modes(sr, 0.1, [[130, 1, 0.016], [310, 0.4, 0.01]]), t, 0.35, sr); mix(o, modes(sr, 0.1, [[125, 1, 0.014]]), t + 0.055, 0.24, sr); }
      let p = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; p += TAU * (178 + 22 * e(t)) / sr; o[i] = (o[i] + 0.07 * (Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.3 * Math.sin(5 * p))) * e(t); } return o;
    },
    door(sr) { const o = buf(sr, 0.7); mix(o, modes(sr, 0.5, [[62, 1.2, 0.09], [97, 0.8, 0.07], [170, 0.5, 0.04]]), 0, 1, sr); mix(o, burst(sr, 0.1, 0.012, 'bp', 1300, 1), 0.012, 0.8, sr); return o; },
    chair(sr) { const s = 0.6, o = biquad(noise(sr, s), sr, 'bp', 520, 3); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / sr; p += (62 + 30 * t) / sr; o[i] *= Math.pow(1 - p % 1, 3) * Math.sin(Math.PI * t / s); } return o; },
    escalator(sr) { const s = 2.2, o = fanNoise(sr, s, 92, 0.35); for (let t = 0.1; t < s; t += 0.31) mix(o, modes(sr, 0.15, [[240, 0.6, 0.02], [610, 0.3, 0.012], [1350, 0.12, 0.008]]), t, 0.32, sr); return fade(o, sr, 0.15, 0.4); },
    fan(sr) { return fade(fanNoise(sr, 2.0, 118, 1), sr, 0.1, 0.3); },
    // UI — 나무·종이·연필 계열
    click(sr) { return fade(wood(sr, 620, 0.016), sr); },
    hover(sr) { const o = burst(sr, 0.05, 0.007, 'bp', 1900, 0.9); return fade(o, sr); },
    zoom(sr) { const o = buf(sr, 0.3); mix(o, paper(sr, 0.18, 260, t => 1 - t, 0.8), 0, 0.6, sr); mix(o, wood(sr, 780, 0.014), 0.12, 0.5, sr); return o; },
    open(sr) { const o = buf(sr, 0.8); mix(o, card(sr), 0, 0.45, sr); mix(o, G.page(sr), 0.08, 0.9, sr); return o; },
    close(sr) { const o = buf(sr, 0.6); mix(o, paper(sr, 0.25, 380, t => t, 0.7), 0, 0.5, sr); mix(o, card(sr), 0.2, 0.9, sr); return o; },
    clue(sr) { const o = buf(sr, 1.4); mix(o, mallet(sr, 587, 0.2), 0, 0.6, sr); mix(o, mallet(sr, 880, 0.28), 0.11, 0.7, sr); return fade(o, sr); },
    link(sr) { const o = buf(sr, 0.7); mix(o, wood(sr, 540, 0.02), 0, 0.6, sr); mix(o, mallet(sr, 698, 0.12), 0.03, 0.4, sr); return fade(o, sr); },
    right(sr) { const o = buf(sr, 1.8); [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.34]].forEach(([f, t]) => mix(o, mallet(sr, f, 0.28), t, 0.55, sr)); return fade(o, sr); },
    wrong(sr) { const o = buf(sr, 0.6); mix(o, wood(sr, 175, 0.06), 0, 0.8, sr); mix(o, wood(sr, 148, 0.07), 0.13, 0.8, sr); return fade(o, sr); },
    stage(sr) { const o = buf(sr, 3); [[392, 0], [587, 0.14], [784, 0.28], [988, 0.42], [1175, 0.62]].forEach(([f, t]) => mix(o, mallet(sr, f, 0.45), t, 0.45, sr)); return fade(o, sr); },
    data(sr) { const o = buf(sr, 0.7); for (let k = 0; k < 9; k++) mix(o, round(sr, 520 + 60 * (k * 5 % 7), 560 + 60 * (k * 5 % 7), 0.06, 0.012), k * 0.052, 0.4, sr); return biquad(o, sr, 'lp', 2600); },
    power(sr) { const o = buf(sr, 1.3); mix(o, round(sr, 230, 392, 0.7, 0.2), 0, 0.6, sr); mix(o, round(sr, 392, 587, 0.6, 0.2), 0.24, 0.6, sr); mix(o, round(sr, 587, 784, 0.6, 0.2), 0.48, 0.7, sr); return fade(o, sr); },
    happy(sr) { const o = buf(sr, 0.8); mix(o, round(sr, 700, 880, 0.3, 0.07), 0, 0.7, sr); mix(o, round(sr, 900, 1175, 0.4, 0.1), 0.13, 0.8, sr); return fade(o, sr); },
    ask(sr) { const o = buf(sr, 0.6); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / sr, f = 520 + 330 * Math.pow(Math.min(1, t / 0.28), 2); p += TAU * f / sr; o[i] = Math.sin(p) * Math.min(1, t / 0.015) * Math.exp(-Math.max(0, t - 0.2) / 0.06); } return fade(o, sr); },
    // 대사 타건음
    keyWarm(sr) { const o = buf(sr, 0.09); mix(o, modes(sr, 0.09, [[196, 1, 0.013], [415, 0.5, 0.009], [905, 0.2, 0.005]]), 0, 1, sr); mix(o, burst(sr, 0.03, 0.0035, 'bp', 1700, 0.7), 0, 0.8, sr); mix(o, burst(sr, 0.02, 0.002, 'bp', 2300, 1), 0.034, 0.22, sr); return biquad(fade(o, sr, 0.001, 0.01), sr, 'lp', 2600); },
    keySoft(sr) { const o = buf(sr, 0.07); mix(o, modes(sr, 0.07, [[255, 0.8, 0.008], [640, 0.3, 0.005]]), 0, 1, sr); mix(o, burst(sr, 0.02, 0.003, 'bp', 1300, 0.7), 0, 0.7, sr); return biquad(fade(o, sr, 0.001, 0.01), sr, 'lp', 1900); },
    keyMomo(sr) { return biquad(fade(round(sr, 560, 659, 0.12, 0.026), sr, 0.001, 0.02), sr, 'lp', 3000); },
    keySys(sr) { const o = buf(sr, 0.06); mix(o, round(sr, 480, 440, 0.04, 0.007), 0, 0.6, sr); mix(o, burst(sr, 0.02, 0.003, 'bp', 2400, 1.5), 0.012, 0.5, sr); return biquad(fade(o, sr), sr, 'lp', 3200); },
    // 펠트 피아노 한 음(배경음악용, A3 기준)
    piano(sr) { const f = 220, o = modes(sr, 3.4, [[f, 1, 0.9], [f * 2.002, 0.42, 0.55], [f * 3.006, 0.16, 0.35], [f * 4.014, 0.07, 0.2], [f * 1.0015, 0.5, 1.1]]); for (let i = 0; i < sr * 0.012; i++) o[i] *= i / (sr * 0.012); mix(o, burst(sr, 0.05, 0.01, 'lp', 600), 0, 0.5, sr); return fade(o, sr, 0.004, 0.4); }
  };
  function fanNoise(sr, s, hz, rough) {
    const n = noise(sr, s), a = biquad(n, sr, 'lp', 420), b = biquad(n, sr, 'bp', 1250, 0.6), o = buf(sr, s);
    for (let i = 0; i < o.length; i++) { const t = i / sr, bl = 0.5 + 0.5 * Math.sin(TAU * hz / 12 * t); o[i] = a[i] * (1.3 + 0.5 * bl * rough) + b[i] * (0.18 + 0.35 * rough * bl) + 0.12 * Math.sin(TAU * hz * t) + 0.05 * Math.sin(TAU * hz * 2.01 * t); }
    return o;
  }
  // 끊김 없는 환경음 루프: 끝부분을 앞부분에 겹쳐 이어 붙인다
  function loop(sr, s, make) { const x = make(s + 1), n = Math.floor(s * sr), k = Math.floor(sr); const o = x.slice(0, n); for (let i = 0; i < k; i++) { const a = i / k; o[i] = o[i] * Math.sqrt(a) + x[n + i] * Math.sqrt(1 - a); } return o; }
  const A = {
    room: sr => loop(sr, 9, s => { const o = biquad(noise(sr, s), sr, 'lp', 190); const h = biquad(noise(sr, s), sr, 'bp', 700, 0.5); for (let i = 0; i < o.length; i++) o[i] = o[i] * 1.2 + h[i] * 0.05 + 0.012 * Math.sin(TAU * 60 * i / sr); mix(o, modes(sr, 0.4, [[1900, 0.02, 0.01]]), 4.1, 1, sr); return o; }),
    hall: sr => loop(sr, 11, s => { const o = biquad(noise(sr, s), sr, 'bp', 240, 0.45), m = biquad(noise(sr, s), sr, 'bp', 110, 2); for (let i = 0; i < o.length; i++) { const t = i / sr; o[i] = o[i] * (0.6 + 0.25 * Math.sin(TAU * t / 5.5)) + m[i] * 0.9; } mix(o, biquad(step(sr), sr, 'lp', 900), 3.2, 0.12, sr); mix(o, biquad(step(sr), sr, 'lp', 900), 3.8, 0.1, sr); mix(o, biquad(step(sr), sr, 'lp', 900), 4.4, 0.07, sr); return o; }),
    cafe: sr => loop(sr, 12, s => { const o = biquad(noise(sr, s), sr, 'bp', 300, 0.5); for (let i = 0; i < o.length; i++) o[i] *= 0.8; for (const [t, g] of [[1.3, 0.12], [3.9, 0.07], [4.15, 0.05], [7.4, 0.1], [9.8, 0.06]]) mix(o, biquad(G.clink(sr), sr, 'lp', 3600), t, g, sr); mix(o, biquad(G.chair(sr), sr, 'lp', 900), 6, 0.5, sr); return o; }),
    post: sr => loop(sr, 12, s => { const o = biquad(noise(sr, s), sr, 'bp', 200, 0.5); for (const [t, g] of [[2.1, 0.09], [6.6, 0.07], [9.2, 0.05]]) mix(o, biquad(G.paper(sr), sr, 'lp', 4200), t, g, sr); mix(o, biquad(G.put(sr), sr, 'lp', 1100), 4.7, 0.1, sr); return o; })
  };
  function ir(sr, s, dec, bright) { const a = [buf(sr, s), buf(sr, s)]; return a.map(ch => { for (let i = 0; i < ch.length; i++) { const t = i / sr; ch[i] = (rnd() * 2 - 1) * Math.exp(-t / dec) * Math.min(1, t / 0.008); } return norm(biquad(ch, sr, 'lp', bright), 0.5); }); }

  root.Synth = {
    names: Object.keys(G), ambients: Object.keys(A),
    render(n, sr) { seed = 7 + n.length * 131 + n.charCodeAt(0) * 17; return norm(G[n](sr), 0.8); },
    ambient(n, sr) { seed = 4242; return norm(A[n](sr), 0.5); }, ir
  };
})(typeof window === 'undefined' ? globalThis : window);
