// «ЖИ деген эмне?» — a 60-second vertical reel (1080×1920) in the Pictogram Motion style, narrated in Kyrgyz (ElevenLabs, voice "Жусуп Кыргыз").
// An explainer told card by card: what AI is → how it learns → how it answers (next-word bars) → what it can do → its limits → you + AI.
// 120 BPM (beat 0.5 s, bar 2 s); every card starts on a beat. Card times come from voice/lines.json (re-timed to the real narration).
(function () {
  const { W, H, PAL, E, inv, clamp, lerp, CREAM } = G;
  const BEAT = 0.5;
  const ctx = document.getElementById('c').getContext('2d');

  // ───────── content: one card per narration line ─────────
  const CARDS = [
    { t0: 0,    t1: 5,    kind: 'hook',    pk: 'ink' },
    { t0: 5,    t1: 13,   kind: 'define',  pk: 'teal',   n: 0 },
    { t0: 13,   t1: 21.5, kind: 'learn',   pk: 'coral',  n: 1 },
    { t0: 21.5, t1: 31,   kind: 'predict', pk: 'sky',    n: 2 },
    { t0: 31,   t1: 39.5, kind: 'cando',   pk: 'yellow', n: 3 },
    { t0: 39.5, t1: 48,   kind: 'limits',  pk: 'ink',    n: 4 },
    { t0: 48,   t1: 54.5, kind: 'helper',  pk: 'navy',   n: 5 },
    { t0: 54.5, t1: 61,   kind: 'end',     pk: 'yellow' },
  ];
  const NT = 6;   // HUD ticks: the six lesson cards
  const DUR = 61;
  const TRANS = ['rows', 'cols', 'rows', 'cols', 'rows', 'cols', 'rows', 'cols'];
  const TW = 0.2;

  // ───────── layout (IG safe area: keep text between y 230 and 1560, x 70–930) ─────────
  const X0 = 70, TXTW = 860, HUD_Y = 252, ST = { x: 540, y: 770, r: 330 };
  const TITLE_Y = 1300, SUB_Y = 1385, LABEL_Y = 1452, CHIP_Y = 1474;

  // ───────── colours per hue ─────────
  function colors(pk) {
    const P = PAL[pk], light = pk === 'yellow' || pk === 'sky';
    return {
      P, light, bg: P.t[2], disc: light ? P.t[4] : P.t[3], fg: P.fg, main: light ? P.fg : CREAM, ink: light ? P.fg : P.t[0],
      far: G.mix(light ? P.fg : CREAM, light ? P.t[4] : P.t[3], 0.6),
      acc: light ? PAL.coral.t[1] : PAL.yellow.t[2], acc2: light ? PAL.coral.t[0] : PAL.yellow.t[0],
      chip: light ? P.fg : P.t[0], chipText: light ? P.t[4] : CREAM,
    };
  }

  // ───────── text record for readcheck ─────────
  let TX = [], REC = true;
  function T(c, id, text, x, y, font, col, p, o = {}) {
    G.maskText(c, text, x, y, font, col, p, o);
    if (REC && p >= 1) {
      c.save(); c.font = font; const m = c.measureText(text); c.restore();
      const x0 = o.align === 'center' ? x - m.width / 2 : o.align === 'right' ? x - m.width : x;
      TX.push({ id, text, x0, y0: y - m.actualBoundingBoxAscent, x1: x0 + m.width, y1: y + m.actualBoundingBoxDescent });
    }
  }
  function fit(c, text, maxW, px, fontF) { c.save(); c.font = fontF(px); const w = c.measureText(text).width; c.restore(); return w > maxW ? Math.floor(px * maxW / w) : px; }
  const fTitle = (px) => G.F.en(900, px), fSub = (px) => G.F.en(700, px);

  // ───────── background: pattern with drifting rows, a quarter-cell jump on each beat of the first bar ─────────
  function background(c, pk, lt, seed, spread = 0.32, stop = null) {
    const P = PAL[pk];
    c.fillStyle = P.t[2]; c.fillRect(0, 0, W, H);
    const pat = G.pattern(pk, seed, { spread, density: 0.5, set: 'ai' });
    G.drawPattern(c, pat, (j) => {
      const dir = j % 2 ? 1 : -1;
      let tt = lt; if (stop) tt = Math.min(lt, stop(j));
      return dir * (tt * 16 + 45 * Math.floor(clamp(tt, 0, 1.99) / BEAT)) + j * 37;
    });
  }

  // ───────── HUD: mono corners + a 5-tick progress bar ─────────
  function hud(c, lt, idx, C, label) {
    const p = inv(0.1, 0.5, lt);
    c.save(); c.globalAlpha = clamp(p * 1.4);
    G.typeText(c, 'ЖИ САБАГЫ · KG', X0, HUD_Y - 22, G.F.mono(26, 700), C.fg, inv(0.1, 0.5, lt), { ls: '2px' });
    G.typeText(c, label, 1010, HUD_Y - 22, G.F.mono(26, 700), C.fg, inv(0.15, 0.55, lt), { align: 'right', ls: '2px' });
    const n = NT, gap = 12, w = (940 - gap * (n - 1)) / n;
    for (let k = 0; k < n; k++) {
      const cur = k === idx, done = k < idx;
      c.fillStyle = G.rgba(C.fg, cur ? 1 : done ? 0.55 : 0.2);
      const h = cur ? 12 : 5, ww = cur ? w * E.oExp(inv(0.2, 0.7, lt)) : w;
      c.fillRect(X0 + k * (w + gap), HUD_Y + 4 + (12 - h) / 2, ww, h);
    }
    c.restore();
  }

  // ───────── stage: a sun disc + the pictogram, assembled from horizontal bands sliding into register ─────────
  const stg = G.canvas(2 * ST.r + 120, 2 * ST.r + 120), sc = stg.getContext('2d');
  function stage(c, lt, C, draw, o = {}) {
    const S = stg.width, cx = S / 2, cy = S / 2, r = o.r || ST.r;
    sc.clearRect(0, 0, S, S);
    G.disc(sc, cx, cy, r, C.disc);
    // one faint light sweep across the disc
    sc.save(); sc.beginPath(); sc.arc(cx, cy, r, 0, Math.PI * 2); sc.clip();
    const sx = lerp(-r * 1.6, r * 1.6, ((lt * 0.12) % 1 + 1) % 1);
    const g = sc.createLinearGradient(cx + sx - 160, 0, cx + sx + 160, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    sc.fillStyle = g; sc.fillRect(0, 0, S, S); sc.restore();
    draw(sc, cx, cy, lt);
    const N = 7, bh = S / N, x = (o.x ?? ST.x) - S / 2, y = (o.y ?? ST.y) - S / 2;
    for (let k = 0; k < N; k++) {
      const p = E.oExp(inv(k * 0.035, 0.42 + k * 0.035, lt)), dx = (k % 2 ? 1 : -1) * (1 - p) * 1100;
      if (p <= 0) continue;
      c.drawImage(stg, 0, k * bh, S, bh + 1, x + dx, y + k * bh, S, bh + 1);
    }
  }

  // ───────── the typed prompt chip ─────────
  function wrap(c, text, font, maxW) {
    c.save(); c.font = font; const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); c.restore(); return lines;
  }
  const CPS = 32;
  function chip(c, lt, id, label, text, C, tLabel, tType) {
    const font = G.F.mono(34, 500), lines = wrap(c, '«' + text + '»', font, TXTW - 70), lh = 48;
    const h = 40 + lines.length * lh, open = E.oExp(inv(tLabel + 0.1, tLabel + 0.5, lt));
    if (open <= 0) return;
    G.maskText(c, label, X0, LABEL_Y, G.F.mono(24, 700), C.fg, inv(tLabel, tLabel + 0.35, lt), { ls: '3px' });
    G.rrect(c, X0, CHIP_Y, TXTW * open, h, 22, C.chip);
    const total = lines.join(' ').length, n = Math.floor((lt - tType) * CPS);
    let left = clamp(n, 0, total), y = CHIP_Y + 20 + 36;
    c.save(); c.font = font; c.fillStyle = C.chipText; let cx = X0 + 34, cy = y;
    for (const L of lines) {
      const s = L.slice(0, clamp(left, 0, L.length)); c.fillText(s, X0 + 34, y);
      if (left > 0) { cx = X0 + 34 + c.measureText(s).width; cy = y; }
      left -= L.length + 1; y += lh;
    }
    if (lt > tType - 0.3 && (n < total || Math.floor(lt / BEAT) % 2 === 0)) { c.fillStyle = C.acc; c.fillRect(cx + 4, cy - 30, 16, 38); }   // caret
    c.restore();
    if (REC && lt >= tType && open >= 1) TX.push({ id, text, x0: X0, y0: CHIP_Y, x1: X0 + TXTW, y1: CHIP_Y + h });
  }

  // ───────── title block ─────────
  function titleBlock(c, lt, id, title, sub, C, t0 = 0.5) {
    const px = fit(c, title, TXTW, 190, fTitle);
    T(c, id + 't', title, X0 - 6, TITLE_Y, fTitle(px), C.fg, inv(t0, t0 + 0.45, lt), { ls: '-2px' });
    const spx = fit(c, sub, TXTW, 50, fSub);
    T(c, id + 's', sub, X0, SUB_Y, fSub(spx), C.fg, inv(t0 + 0.08, t0 + 0.53, lt));
  }


  // ───────── multi-line title block ─────────
  function titleBlock2(c, lt, id, title, sub, C, t0 = 0.5, o = {}) {
    const lines = title.split('\n'); let px = o.px || (lines.length > 1 ? 150 : 190);
    for (const L of lines) px = Math.min(px, fit(c, L, TXTW, px, fTitle));
    const lh = px * 0.93;
    lines.forEach((L, k) => T(c, id + 't' + k, L, X0 - 6, TITLE_Y - (lines.length - 1 - k) * lh, fTitle(px), o.col || C.fg,
      inv(t0 + k * 0.08, t0 + 0.45 + k * 0.08, lt), { ls: '-2px' }));
    if (sub) { const spx = fit(c, sub, TXTW, 50, fSub); T(c, id + 's', sub, X0, SUB_Y, fSub(spx), C.fg, inv(t0 + 0.12, t0 + 0.57, lt)); }
  }
  // a wide panel (not a disc) assembled from sliding bands, like the stage
  const pnl = G.canvas(960, 760), pc = pnl.getContext('2d');
  function panel(c, lt, x, y, draw) {
    pc.clearRect(0, 0, pnl.width, pnl.height); draw(pc, lt);
    const N = 7, bh = pnl.height / N;
    for (let k = 0; k < N; k++) {
      const p = E.oExp(inv(k * 0.035, 0.42 + k * 0.035, lt)), dx = (k % 2 ? 1 : -1) * (1 - p) * 1100; if (p <= 0) continue;
      c.drawImage(pnl, 0, k * bh, pnl.width, bh + 1, x - pnl.width / 2 + dx, y + k * bh, pnl.width, bh + 1);
    }
  }
  const idxNum = (c, lt, n, C) => G.maskText(c, String(n + 1).padStart(2, '0'), 1010, 520, G.F.mono(120, 700), G.rgba(C.fg, 0.9), inv(0.25, 0.65, lt), { align: 'right' });
  const qmark = (c, x, y, k, col) => {   // geometric question mark, k = size
    c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = 0.16 * k; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -0.2 * k, 0.375 * k, Math.PI * 1.05, Math.PI * 2.35); c.lineTo(0, 0.18 * k); c.stroke();
    G.disc(c, 0, 0.48 * k, 0.1 * k, col); c.restore();
  };

  // ───────── pictograms ─────────
  const s = 200;
  function hookPicto(c, x, y, lt) {
    const p = E.oBack(inv(0.0, 0.5, lt)), tw = 1 + 0.08 * Math.max(0, Math.cos(Math.PI * 2 * lt));
    G.bubble(c, x - 0.15 * s, y + 0.1 * s, 2.0 * s * p, 1.5 * s * p, CREAM);
    const q = E.oBack(inv(0.5, 0.8, lt)); if (q > 0) qmark(c, x - 0.15 * s, y - 0.02 * s, 1.0 * s * q, PAL.ink.t[2]);
    G.spark(c, x + 0.9 * s, y - 0.8 * s, 0.55 * s * p * tw, PAL.yellow.t[2]);
    G.spark(c, x + 1.3 * s, y - 0.2 * s, 0.2 * s * p, PAL.yellow.t[3]);
    G.spark(c, x + 0.4 * s, y - 1.2 * s, 0.16 * s * p, PAL.yellow.t[3]);
  }
  // a computer whose screen holds a small neural network: nodes pop, edges draw, then signals run through it on the beat
  function defineP(c, x, y, lt, C) {
    const mw = 2.35 * s, mh = 1.6 * s, mx = x - mw / 2, my = y - mh / 2 - 0.3 * s;
    G.rrect(c, mx, my, mw, mh, 26, C.ink); G.rrect(c, mx + 0.1 * s, my + 0.1 * s, mw - 0.2 * s, mh - 0.2 * s, 16, C.P.t[1]);
    G.seg(c, [x, my + mh], [x, my + mh + 0.32 * s], 0.18 * s, C.ink); G.seg(c, [x - 0.5 * s, my + mh + 0.36 * s], [x + 0.5 * s, my + mh + 0.36 * s], 0.15 * s, C.ink);
    const cy = my + mh / 2, L = [[-0.72, [-0.42, 0, 0.42]], [0, [-0.54, -0.18, 0.18, 0.54]], [0.72, [-0.24, 0.24]]];
    const P = L.map(([lx, ys]) => ys.map((ly) => [x + lx * s, cy + ly * s]));
    for (let l = 0; l < 2; l++) P[l].forEach((a, i) => P[l + 1].forEach((b, j) => {
      const e = E.o3(inv(1.0 + l * 0.75 + (i + j) * 0.05, 1.5 + l * 0.75 + (i + j) * 0.05, lt)); if (e <= 0) return;
      G.seg(c, a, [lerp(a[0], b[0], e), lerp(a[1], b[1], e)], 0.03 * s, G.rgba(CREAM, 0.45));
      if (lt > 3.5) {                                              // a signal per beat along every edge
        const ph = ((lt - 3.5) / BEAT + l * 0.5) % 1, sx = lerp(a[0], b[0], ph), sy = lerp(a[1], b[1], ph);
        if ((i + j + Math.floor((lt - 3.5) / BEAT)) % 3 === 0) G.disc(c, sx, sy, 0.05 * s, C.acc);
      }
    }));
    P.forEach((layer, l) => layer.forEach((pt, i) => {
      const p = E.oBack(inv(0.5 + l * 0.25 + i * 0.06, 0.8 + l * 0.25 + i * 0.06, lt));
      const lit = lt > 3.5 && Math.floor((lt - 3.5) / BEAT) % 3 === l;
      G.disc(c, pt[0], pt[1], 0.13 * s * p, lit ? C.acc : CREAM);
    }));
    const sp = E.oBack(inv(4.0, 4.3, lt)); G.spark(c, mx + mw - 0.05 * s, my + 0.05 * s, 0.42 * s * sp, C.acc);
  }
  // pages stream into a mind; a counter rolls to a billion
  function learnP(c, x, y, lt, C) {
    const bx = x + 0.55 * s, by = y - 0.25 * s;
    let pulse = 0;
    for (let k = 0; k < 26; k++) {
      const t0 = 0.8 + k * 0.125, tt = (lt - t0) / 0.7; if (tt < 0) continue; if (tt >= 1) { pulse = Math.max(pulse, 1 - (lt - t0 - 0.7) / 0.15); continue; }
      const r = G.hash(k + 3), q = E.i3(tt), px = lerp(x - 1.55 * s, bx, q), py = lerp(by + (r - 0.5) * 1.4 * s, by, q), sc2 = lerp(1, 0.25, q);
      c.save(); c.translate(px, py); c.rotate((r - 0.5) * 0.6 * (1 - q)); c.scale(sc2, sc2);
      G.rrect(c, -0.2 * s, -0.27 * s, 0.4 * s, 0.54 * s, 8, CREAM);
      for (let i = 0; i < 4; i++) G.seg(c, [-0.12 * s, -0.15 * s + i * 0.1 * s], [(i === 3 ? 0.02 : 0.12) * s, -0.15 * s + i * 0.1 * s], 0.035 * s, C.P.t[0]);
      c.restore();
    }
    const R = 0.72 * s * (1 + 0.06 * clamp(pulse)) * E.oBack(inv(0.3, 0.7, lt));
    G.disc(c, bx, by, R, C.ink);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + lt * 0.4; G.seg(c, [bx, by], [bx + Math.cos(a) * R * 0.55, by + Math.sin(a) * R * 0.55], 0.03 * s, G.rgba(CREAM, 0.5)); G.disc(c, bx + Math.cos(a) * R * 0.55, by + Math.sin(a) * R * 0.55, 0.07 * s * (R / (0.72 * s) || 0), CREAM); }
    G.disc(c, bx, by, 0.11 * s * (R / (0.72 * s) || 0), C.acc);
    const v = Math.floor(1e9 * E.o3(inv(0.8, 4.0, lt)));
    const str = v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (lt >= 4.0 ? '+' : '');
    c.save(); c.font = G.F.mono(Math.round(0.3 * s * (1 + 0.12 * Math.sin(Math.PI * inv(4.0, 4.25, lt)))), 700); c.textAlign = 'center'; c.fillStyle = C.ink;
    if (lt > 0.8) c.fillText(str, x, y + 1.22 * s); c.restore();
  }
  // next-word prediction: a sentence, three candidate words with probability bars, the winner flies into the gap
  function predictP(c, lt, C) {
    const Wd = pnl.width, x0 = 40;
    G.rrect(c, 20, 20, Wd - 40, 250, 36, CREAM);
    c.save(); c.font = G.F.mono(44, 700); c.fillStyle = C.fg; c.fillText('Кыргызстандын', x0 + 30, 115); c.fillText('борбору —', x0 + 30, 190);
    const gx = x0 + 30 + c.measureText('борбору — ').width; c.restore();
    const fly = E.io3(inv(3.5, 4.0, lt));
    if (fly < 1) { const blink = Math.floor(lt / BEAT) % 2 === 0; c.save(); c.strokeStyle = G.rgba(C.fg, blink ? 0.9 : 0.4); c.lineWidth = 5; c.setLineDash([14, 10]); c.strokeRect(gx, 145, 230, 62); c.restore(); }
    const rows = [['Бишкек', 0.92], ['Ош', 0.05], ['Талас', 0.03]];
    rows.forEach(([w, pr], k) => {
      const y = 330 + k * 130, g = E.o3(inv(1.2 + k * 0.15, 2.4 + k * 0.15, lt)), win = k === 0 && lt > 3.0;
      c.save(); c.font = G.F.mono(40, 700); c.fillStyle = C.fg; c.globalAlpha = E.o3(inv(0.9 + k * 0.12, 1.2 + k * 0.12, lt));
      c.fillText(w, x0, y + 52);
      c.textAlign = 'right'; c.fillText(`${Math.round(pr * 100 * g)}%`, Wd - 30, y + 52); c.restore();
      G.rrect(c, x0 + 230, y + 14, 520, 52, 26, G.rgba(C.fg, 0.15));
      G.rrect(c, x0 + 230, y + 14, Math.max(52, 520 * pr * g), 52, 26, win ? C.acc : C.fg);
    });
    if (fly > 0) {
      const fx = lerp(x0, gx + 10, fly), fy = lerp(330 + 52, 190, fly);
      c.save(); c.font = G.F.mono(44, 700); c.fillStyle = fly >= 1 ? C.acc : C.fg; c.fillText('Бишкек', fx, fy); c.restore();
    }
  }
  // five things AI does: one icon pops per beat, each with its verb
  const DO = ['ЖАЗАТ', 'КОТОРОТ', 'СҮРӨТ ТАРТАТ', 'КОД ЖАЗАТ', 'ТҮШҮНДҮРӨТ'];
  function doIcon(c, k, x, y, u, C) {
    const ink = C.fg, acc = C.acc;
    if (k === 0) { c.save(); c.translate(x, y); c.rotate(-0.7); G.rrect(c, -0.16 * u, -1.0 * u, 0.32 * u, 1.3 * u, 0.16 * u, ink); G.poly(c, [[-0.16 * u, 0.3 * u], [0.16 * u, 0.3 * u], [0, 0.62 * u]], acc); c.restore(); G.seg(c, [x - 0.9 * u, y + 0.75 * u], [x + 0.3 * u, y + 0.75 * u], 0.12 * u, ink); }
    if (k === 1) { G.bubble(c, x - 0.35 * u, y - 0.3 * u, 1.1 * u, 0.8 * u, ink, 1); G.bubble(c, x + 0.4 * u, y + 0.45 * u, 1.1 * u, 0.8 * u, acc, -1);
      c.save(); c.font = `${0.45 * u}px "Inter Display Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.disc; c.fillText('Кы', x - 0.35 * u, y - 0.27 * u); c.fillStyle = CREAM; c.fillText('En', x + 0.4 * u, y + 0.48 * u); c.restore(); }
    if (k === 2) { G.rrect(c, x - 0.95 * u, y - 0.75 * u, 1.9 * u, 1.5 * u, 0.18 * u, ink); c.save(); c.beginPath(); c.roundRect(x - 0.82 * u, y - 0.62 * u, 1.64 * u, 1.24 * u, 0.1 * u); c.clip();
      c.fillStyle = C.disc; c.fillRect(x - u, y - u, 2 * u, 2 * u); G.disc(c, x + 0.4 * u, y - 0.25 * u, 0.2 * u, acc);
      G.poly(c, [[x - 0.9 * u, y + 0.7 * u], [x - 0.25 * u, y - 0.15 * u], [x + 0.3 * u, y + 0.7 * u]], ink); G.poly(c, [[x, y + 0.7 * u], [x + 0.4 * u, y + 0.2 * u], [x + 0.9 * u, y + 0.7 * u]], G.mix(ink, C.disc, 0.4)); c.restore(); }
    if (k === 3) { c.save(); c.strokeStyle = ink; c.lineWidth = 0.2 * u; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
      c.moveTo(x - 0.45 * u, y - 0.5 * u); c.lineTo(x - 0.95 * u, y); c.lineTo(x - 0.45 * u, y + 0.5 * u); c.moveTo(x + 0.45 * u, y - 0.5 * u); c.lineTo(x + 0.95 * u, y); c.lineTo(x + 0.45 * u, y + 0.5 * u); c.stroke();
      c.strokeStyle = acc; c.beginPath(); c.moveTo(x + 0.2 * u, y - 0.7 * u); c.lineTo(x - 0.2 * u, y + 0.7 * u); c.stroke(); c.restore(); }
    if (k === 4) { G.bubble(c, x, y - 0.1 * u, 1.7 * u, 1.25 * u, ink); G.seg(c, [x, y - 0.45 * u], [x, y + 0.05 * u], 0.2 * u, acc); G.disc(c, x, y + 0.33 * u, 0.12 * u, acc); }
  }
  function cando(c, lt, C) {
    const pos = [[210, 470], [540, 470], [870, 470], [375, 840], [705, 840]];
    pos.forEach(([x, y], k) => {
      const t0 = 1.0 + k * BEAT, p = E.oBack(inv(t0, t0 + 0.35, lt)); if (p <= 0) return;
      const bob = lt > t0 + 0.4 && Math.floor((lt - 1.0) / BEAT) % 5 === k ? -10 : 0;
      G.disc(c, x, y + bob, 125 * p, C.disc);
      c.save(); c.translate(x, y + bob); c.scale(p, p); doIcon(c, k, 0, 0, 62, C); c.restore();
      T(c, 'do' + k, DO[k], x, y + 190, fSub(fit(c, DO[k], 300, 40, fSub)), C.fg, inv(t0 + 0.1, t0 + 0.45, lt), { align: 'center' });
    });
  }
  // limits: a heart crossed out (no feelings), then a warning sign (it can be wrong)
  function limitsP(c, x, y, lt, C) {
    const shift = E.io3(inv(2.4, 2.9, lt)), hx = x - shift * 0.7 * s, hs = (1 - 0.3 * shift) * s, hy = y - 0.05 * s;
    const p = E.oBack(inv(0.3, 0.7, lt));
    c.save(); c.translate(hx, hy); c.scale(p * hs / s, p * hs / s);
    G.disc(c, -0.34 * s, -0.2 * s, 0.42 * s, PAL.coral.t[2]); G.disc(c, 0.34 * s, -0.2 * s, 0.42 * s, PAL.coral.t[2]);
    G.poly(c, [[-0.73 * s, -0.05 * s], [0.73 * s, -0.05 * s], [0, 0.8 * s]], PAL.coral.t[2]);
    const sl = E.o3(inv(1.0, 1.3, lt)); if (sl > 0) G.seg(c, [-0.85 * s, -0.75 * s], [lerp(-0.85, 0.85, sl) * s, lerp(-0.75, 0.95, sl) * s], 0.16 * s, CREAM);
    c.restore();
    const q = E.oBack(inv(2.6, 3.0, lt));
    if (q > 0) { c.save(); c.translate(x + 0.75 * s, y + 0.05 * s); c.scale(q, q); c.lineJoin = 'round';
      c.fillStyle = PAL.yellow.t[2]; c.strokeStyle = PAL.yellow.t[2]; c.lineWidth = 0.22 * s; c.beginPath(); c.moveTo(0, -0.75 * s); c.lineTo(0.78 * s, 0.6 * s); c.lineTo(-0.78 * s, 0.6 * s); c.closePath(); c.fill(); c.stroke();
      G.seg(c, [0, -0.28 * s], [0, 0.18 * s], 0.16 * s, PAL.ink.t[1]); G.disc(c, 0, 0.42 * s, 0.09 * s, PAL.ink.t[1]); c.restore(); }
  }
  // you + AI = faster: a faceless figure, a plus, the sparkle, then a bolt
  function helperP(c, x, y, lt, C) {
    const f = E.oExp(inv(0.3, 0.8, lt)), fx = x - 0.95 * s - (1 - f) * 600, fy = y - 0.2 * s;
    G.disc(c, fx, fy - 0.72 * s, 0.26 * s, CREAM);
    G.seg(c, [fx, fy - 0.3 * s], [fx, fy + 0.35 * s], 0.34 * s, CREAM);
    G.seg(c, [fx - 0.1 * s, fy + 0.45 * s], [fx - 0.18 * s, fy + 0.95 * s], 0.2 * s, CREAM); G.seg(c, [fx + 0.1 * s, fy + 0.45 * s], [fx + 0.18 * s, fy + 0.95 * s], 0.2 * s, CREAM);
    const wave = lt > 1.0 ? Math.sin(lt * Math.PI * 2) * 0.25 : 0;
    G.seg(c, [fx + 0.17 * s, fy - 0.22 * s], [fx + 0.45 * s, fy - 0.5 * s + wave * s * 0.3], 0.15 * s, CREAM); G.seg(c, [fx - 0.17 * s, fy - 0.22 * s], [fx - 0.38 * s, fy + 0.18 * s], 0.15 * s, CREAM);
    const pl = E.oBack(inv(1.0, 1.3, lt)); if (pl > 0) { G.seg(c, [x - 0.22 * s * pl, fy], [x + 0.22 * s * pl, fy], 0.12 * s, C.acc); G.seg(c, [x, fy - 0.22 * s * pl], [x, fy + 0.22 * s * pl], 0.12 * s, C.acc); }
    const sp = E.oBack(inv(1.5, 1.85, lt)), tw = 1 + 0.08 * Math.max(0, Math.cos(Math.PI * 2 * lt));
    if (sp > 0) { G.spark(c, x + 0.95 * s, fy, 0.6 * s * sp * tw, PAL.yellow.t[2]); G.spark(c, x + 1.4 * s, fy - 0.55 * s, 0.18 * s * sp, PAL.yellow.t[3]); }
    const bo = E.oBack(inv(3.0, 3.35, lt)); if (bo > 0) { const pu = 1 + 0.07 * Math.max(0, Math.cos(Math.PI * 2 * (lt - 3.0)));
      G.disc(c, x, y + 0.95 * s, 0.42 * s * bo * pu, C.acc); G.bolt(c, x - 0.02 * s, y + 0.62 * s, 0.66 * s * bo, C.P.t[0]); }
  }
  // the end: a bell rings on the beat (subscribe)
  function bellP(c, x, y, lt, C) {
    const p = E.oBack(inv(0.2, 0.6, lt)), sw = lt > 0.8 ? Math.sin((lt - 0.8) * Math.PI * 4) * 0.28 * Math.exp(-((lt - 0.8) % 2) * 0.9) : 0;
    c.save(); c.translate(x, y - 0.75 * s); c.rotate(sw); c.scale(p, p);
    G.disc(c, 0, -0.08 * s, 0.13 * s, C.fg);
    c.fillStyle = C.fg; c.beginPath(); c.moveTo(-0.95 * s, 1.2 * s); c.quadraticCurveTo(-0.7 * s, 1.0 * s, -0.68 * s, 0.6 * s);
    c.bezierCurveTo(-0.68 * s, 0.0, 0.68 * s, 0.0, 0.68 * s, 0.6 * s); c.quadraticCurveTo(0.7 * s, 1.0 * s, 0.95 * s, 1.2 * s); c.closePath(); c.fill();
    G.disc(c, 0, 1.38 * s, 0.2 * s, PAL.coral.t[1]); c.restore();
    if (lt > 0.8) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) {
      const a = inv(0, 0.4, ((lt - 0.8) % BEAT)) ; c.save(); c.strokeStyle = G.rgba(C.fg, 0.8 * (1 - a)); c.lineWidth = 0.08 * s; c.lineCap = 'round';
      c.beginPath(); c.arc(x, y - 0.1 * s, (1.15 + i * 0.3 + a * 0.15) * s, d > 0 ? -0.5 : Math.PI - 0.4, d > 0 ? 0.4 : Math.PI + 0.5); c.stroke(); c.restore(); }
  }

  // ───────── scenes ─────────
  function hook(c, lt) {
    const C = colors('ink'); C.disc = PAL.ink.t[3];
    c.fillStyle = PAL.ink.t[2]; c.fillRect(0, 0, W, H);
    const g = E.ioExp(inv(0.0, 0.9, lt)), half = lerp(90, 1100, g);
    c.save(); c.beginPath(); c.rect(540 - half, 760 - half, half * 2, half * 2); c.clip(); background(c, 'ink', lt, 3, 0.55); c.restore();
    stage(c, lt - 0.15, C, (cc, x, y, l) => hookPicto(cc, x, y, l), { r: 300 });
    hud(c, lt, -1, C, 'КИРИШ');
    T(c, 'h1', 'ЖИ ДЕГЕН', X0 - 4, 1190, fTitle(150), CREAM, inv(0.5, 0.95, lt), { ls: '-2px' });
    T(c, 'h2', 'ЭМНЕ?', X0 - 8, 1430, fTitle(fit(c, 'ЭМНЕ?', TXTW, 270, fTitle)), PAL.yellow.t[2], inv(1.0, 1.45, lt), { ls: '-4px' });
    T(c, 'h3', '1 мүнөттө түшүндүрөм →', X0, 1530, G.F.mono(36, 700), CREAM, inv(1.5, 1.9, lt));
  }
  function card(c, lt, cd, picto, label, title, sub, o = {}) {
    const C = colors(cd.pk); if (o.disc) C.disc = o.disc;
    background(c, cd.pk, lt, 11 + cd.n * 7);
    if (picto) stage(c, lt, C, (cc, x, y, l) => picto(cc, x, y, l, C), o.stage || {});
    if (o.panel) panel(c, lt, 540, 330, (pc2, l) => o.panel(pc2, l, C));
    if (o.free) o.free(c, lt, C);
    hud(c, lt, cd.n, C, label);
    if (!o.noIdx) idxNum(c, lt, cd.n, C);
    titleBlock2(c, lt, cd.kind, title, sub, C, 0.5, { col: o.tcol });
    if (o.chip) chip(c, lt, cd.kind + 'c', o.chip[0], o.chip[1], C, o.chip[2], o.chip[3]);
    return C;
  }
  const KIND = {
    hook: (c, lt) => hook(c, lt),
    define: (c, lt, cd) => card(c, lt, cd, defineP, '01 / 06', 'ЖАСАЛМА\nИНТЕЛЛЕКТ', 'Адамдай ойлонууну үйрөнгөн программа', { stage: { y: 660, r: 300 } }),
    learn: (c, lt, cd) => card(c, lt, cd, learnP, '02 / 06', 'ОКУП\nҮЙРӨНӨТ', 'Китептер, сайттар — миллиарддаган текст', { stage: { y: 660, r: 300 } }),
    predict: (c, lt, cd) => card(c, lt, cd, null, '03 / 06', 'КИЙИНКИ\nСӨЗДҮ ТАБАТ', 'Жоопту сөз-сөз менен болжоп түзөт', { panel: predictP, noIdx: true }),
    cando: (c, lt, cd) => card(c, lt, cd, null, '04 / 06', 'ЭМНЕ КЫЛАТ?', 'Окууда, жумушта, бизнесте жардам берет', { free: cando, noIdx: true }),
    limits: (c, lt, cd) => card(c, lt, cd, limitsP, '05 / 06', 'АДАМ ЭМЕС', 'Сезими жок · кээде жаңылат', { disc: PAL.ink.t[3], tcol: PAL.yellow.t[2], chip: ['ЭСТЕ ›', 'Маанилүү фактыны дайыма текшер', 1.8, 2.3] }),
    helper: (c, lt, cd) => card(c, lt, cd, helperP, '06 / 06', 'АДАМ + ЖИ', 'ЖИ сенин ордуңа ойлобойт — жардам берет'),
    end: (c, lt, cd) => {
      const C = colors('yellow');
      background(c, 'yellow', lt, 53, 0.4, (j) => 3.6 + j * 0.125);
      stage(c, lt, C, (cc, x, y, l) => bellP(cc, x, y, l, C));
      titleBlock2(c, lt, 'end', 'ЖАЗЫЛЫП АЛ', 'Ар күнү бир сабак — кыргызча', C);
      chip(c, lt, 'endc', 'КИЙИНКИ САБАК ›', 'ЖИ менен 5 пайдалуу иш', C, 1.0, 1.4);
    },
  };
  const scene = (c, i, t) => { const cd = CARDS[i]; KIND[cd.kind](c, t - cd.t0, cd); };

  // ───────── grid transitions ─────────
  const bufA = G.canvas(W, H), bufB = G.canvas(W, H), ca = bufA.getContext('2d'), cb = bufB.getContext('2d');
  function transition(c, i, t) {          // between card i-1 and card i, cut at CARDS[i].t0
    const cut = CARDS[i].t0, kind = TRANS[(i - 1) % TRANS.length];
    REC = false; scene(ca, i - 1, t); scene(cb, i, t); REC = true;
    c.drawImage(bufA, 0, 0);
    if (kind === 'rows') {
      const rh = 160;
      for (let j = 0; j < H / rh; j++) {
        const p = E.ioExp(inv(cut - TW + j * 0.012, cut + TW * 0.6 + j * 0.012, t)), dir = j % 2 ? 1 : -1; if (p <= 0) continue;
        c.drawImage(bufB, 0, j * rh, W, rh, dir * (1 - p) * W, j * rh, W, rh);
      }
    } else {
      const cw = 180;
      for (let k = 0; k < W / cw; k++) {
        const p = E.ioExp(inv(cut - TW + k * 0.02, cut + TW * 0.6 + k * 0.02, t)); if (p <= 0) continue;
        c.drawImage(bufB, k * cw, 0, cw, H, k * cw, -(1 - p) * H, cw, H);
      }
    }
  }
  function frame(t) {
    TX = [];
    let i = CARDS.findIndex((cd) => t >= cd.t0 && t < cd.t1); if (i < 0) i = CARDS.length - 1;
    if (i > 0 && t - CARDS[i].t0 < TW * 0.6 + 0.2) return transition(ctx, i, t);
    if (i < CARDS.length - 1 && CARDS[i].t1 - t < TW) return transition(ctx, i + 1, t);
    scene(ctx, i, t);
  }


  // ───────── sound events (film seconds) ─────────
  const EV = [];
  CARDS.forEach((cd, i) => { if (i > 0) EV.push({ t: cd.t0 - 0.12, type: 'whoosh' }); EV.push({ t: cd.t0, type: 'cut', kind: cd.kind === 'hook' || cd.kind === 'end' ? cd.kind : 'item' }); if (i > 0) EV.push({ t: cd.t0 + 0.5, type: 'slam' }); });
  const at = (kind) => CARDS.find((c) => c.kind === kind).t0;
  const typeEv = (t0, n) => { for (let k = 0; k < n; k += 2) EV.push({ t: t0 + k / CPS, type: 'key', k }); EV.push({ t: t0 + n / CPS + 0.05, type: 'enter' }); };
  EV.push({ t: 0.0, type: 'open' }, { t: 0.5, type: 'slam' }, { t: 0.55, type: 'pop' }, { t: 1.0, type: 'boom' });
  { const t = at('define'); for (let k = 0; k < 9; k++) EV.push({ t: t + 0.5 + Math.floor(k / 3) * 0.25 + (k % 3) * 0.06, type: 'pop', k: k % 5 }); EV.push({ t: t + 1.0, type: 'sweep' }, { t: t + 4.0, type: 'ding' }); }
  { const t = at('learn'); for (let k = 0; k < 26; k += 2) EV.push({ t: t + 0.8 + k * 0.125 + 0.7, type: 'tick', k }); EV.push({ t: t + 4.0, type: 'boom' }); }
  { const t = at('predict'); for (let k = 0; k < 3; k++) EV.push({ t: t + 1.2 + k * 0.15, type: 'tick', k }); EV.push({ t: t + 3.0, type: 'ding' }, { t: t + 3.45, type: 'whoosh' }, { t: t + 4.0, type: 'stamp' }); }
  { const t = at('cando'); for (let k = 0; k < 5; k++) EV.push({ t: t + 1.0 + k * 0.5, type: 'pop', k }); }
  { const t = at('limits'); EV.push({ t: t + 1.0, type: 'flap' }, { t: t + 2.6, type: 'alert' }); typeEv(t + 2.3, 'Маанилүү фактыны дайыма текшер'.length + 2); }
  { const t = at('helper'); EV.push({ t: t + 0.3, type: 'whoosh' }, { t: t + 1.0, type: 'pop', k: 1 }, { t: t + 1.5, type: 'ding' }, { t: t + 3.0, type: 'boom' }); }
  { const t = at('end'); for (let k = 0; k < 4; k++) EV.push({ t: t + 0.8 + k * 0.5, type: 'bell', k }); typeEv(t + 1.4, 'ЖИ менен 5 пайдалуу иш'.length + 2); }
  EV.push({ t: at('limits') - 0.25, type: 'silence', d: 0.25 }, { t: at('end') - 0.25, type: 'silence', d: 0.25 });
  EV.sort((a, b) => a.t - b.t);

  window.DUR = DUR; window.EV = EV; window.CARDS = CARDS.map((c) => ({ t0: c.t0, t1: c.t1, kind: c.kind, pk: c.pk }));
  window.render = (t) => frame(clamp(t, 0, DUR - 1e-4));
  window.TEXTS = () => TX;
})();
