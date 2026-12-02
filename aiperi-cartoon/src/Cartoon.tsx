import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

// ---------- timeline (30 fps, 600 frames = 20 s) ----------
const S1 = 0; // walk in + wave
const S2 = 120; // first try, falls
const S3 = 270; // practice
const S4 = 420; // success + message
const FIRST_SWING = 150;
const FAIL_HIT = 190;
const PRACTICE = 280;
const PERIOD = 20;
const STOP_JUMP = 500;

const GROUND = 1500;
const FONT = '"DejaVu Sans", sans-serif';

const C = {
  skin: "#f6c39f",
  skinShade: "#e9a882",
  dress: "#ff6fae",
  dressDark: "#e2559a",
  hair: "#3a2418",
  bow: "#ff3b3b",
  rope: "#7b4fe0",
  handle: "#ffcc33",
  ink: "#3b2416",
};

type Expr = "happy" | "surprised" | "dizzy" | "joy" | "determined";

// ---------- character ----------
const Aiperi: React.FC<{
  x: number;
  y: number;
  sx?: number;
  sy?: number;
  expr: Expr;
  leftHand: [number, number];
  rightHand: [number, number];
  legLift?: [number, number];
  sitting?: boolean;
  blink?: number;
  rope?: { theta: number; visible: boolean; tangled?: boolean };
}> = ({ x, y, sx = 1, sy = 1, expr, leftHand, rightHand, legLift = [0, 0], sitting, blink = 1, rope }) => {
  // rope
  let ropeBack: React.ReactNode = null;
  let ropeFront: React.ReactNode = null;
  if (rope?.visible) {
    const [lx, ly] = leftHand;
    const [rx, ry] = rightHand;
    let d: string;
    if (rope.tangled) {
      d = `M ${lx} ${ly} C ${lx - 40} 40, -60 60, 0 10 S ${rx + 40} 40, ${rx} ${ry}`;
    } else {
      const ctrlY = -380 + 660 * Math.cos(rope.theta);
      d = `M ${lx} ${ly} Q 0 ${ctrlY} ${rx} ${ry}`;
    }
    const el = <path d={d} stroke={C.rope} strokeWidth={11} fill="none" strokeLinecap="round" />;
    const front = rope.tangled || Math.sin(rope.theta) > 0;
    if (front) ropeFront = el;
    else ropeBack = el;
  }

  const eyeY = -425;
  const eyes = (() => {
    if (expr === "dizzy") {
      return [-42, 42].map((ex) => (
        <g key={ex} stroke={C.ink} strokeWidth={7} strokeLinecap="round">
          <line x1={ex - 14} y1={eyeY - 14} x2={ex + 14} y2={eyeY + 14} />
          <line x1={ex + 14} y1={eyeY - 14} x2={ex - 14} y2={eyeY + 14} />
        </g>
      ));
    }
    if (expr === "joy") {
      return [-42, 42].map((ex) => (
        <path key={ex} d={`M ${ex - 18} ${eyeY + 6} Q ${ex} ${eyeY - 20} ${ex + 18} ${eyeY + 6}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      ));
    }
    const ry = expr === "surprised" ? 24 : 20;
    return [-42, 42].map((ex) => (
      <g key={ex} transform={`translate(${ex} ${eyeY}) scale(1 ${blink})`}>
        <ellipse rx={16} ry={ry} fill={C.ink} />
        <circle cx={5} cy={-7} r={6} fill="#fff" />
      </g>
    ));
  })();

  const brows =
    expr === "determined" ? (
      <g stroke={C.ink} strokeWidth={8} strokeLinecap="round">
        <line x1={-64} y1={-468} x2={-24} y2={-452} />
        <line x1={64} y1={-468} x2={24} y2={-452} />
      </g>
    ) : expr === "surprised" ? (
      <g stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M -62 -470 Q -42 -486 -22 -470" />
        <path d="M 22 -470 Q 42 -486 62 -470" />
      </g>
    ) : (
      <g stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M -62 -458 Q -42 -470 -22 -458" />
        <path d="M 22 -458 Q 42 -470 62 -458" />
      </g>
    );

  const mouth =
    expr === "surprised" ? (
      <ellipse cx={0} cy={-368} rx={16} ry={20} fill="#8c2f39" />
    ) : expr === "dizzy" ? (
      <path d="M -24 -368 Q -12 -380 0 -368 T 24 -368" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
    ) : expr === "joy" ? (
      <path d="M -38 -385 Q 0 -320 38 -385 Z" fill="#8c2f39" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    ) : expr === "determined" ? (
      <path d="M -26 -376 Q 0 -356 26 -376" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : (
      <path d="M -32 -382 Q 0 -342 32 -382 Z" fill="#8c2f39" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    );

  const arm = (sh: [number, number], hand: [number, number], key: string) => (
    <g key={key}>
      <line x1={sh[0]} y1={sh[1]} x2={hand[0]} y2={hand[1]} stroke={C.dressDark} strokeWidth={50} strokeLinecap="round" />
      <circle cx={hand[0]} cy={hand[1]} r={27} fill={C.skin} />
      {rope?.visible && !rope.tangled ? <rect x={hand[0] - 12} y={hand[1] - 8} width={24} height={52} rx={10} fill={C.handle} /> : null}
    </g>
  );

  return (
    <svg
      width={800}
      height={900}
      viewBox="-400 -700 800 900"
      style={{ position: "absolute", left: x - 400, top: y - 700, overflow: "visible" }}
    >
      <g transform={`scale(${sx} ${sy})`}>
        {ropeBack}
        {/* shadow */}
        <ellipse cx={0} cy={4} rx={170} ry={26} fill="rgba(0,0,0,.18)" />
        {/* legs */}
        {sitting ? (
          <g>
            <rect x={-130} y={-70} width={120} height={56} rx={28} fill={C.skin} />
            <rect x={10} y={-70} width={120} height={56} rx={28} fill={C.skin} />
            <ellipse cx={-150} cy={-42} rx={34} ry={40} fill="#e63946" />
            <ellipse cx={150} cy={-42} rx={34} ry={40} fill="#e63946" />
          </g>
        ) : (
          [-48, 48].map((lx, i) => (
            <g key={lx} transform={`translate(0 ${-legLift[i]})`}>
              <rect x={lx - 26} y={-130} width={52} height={120} rx={24} fill={C.skin} />
              <ellipse cx={lx + (i ? 8 : -8)} cy={-8} rx={42} ry={22} fill="#e63946" />
            </g>
          ))
        )}
        {/* body */}
        <g transform={sitting ? "translate(0 70)" : undefined}>
          <ellipse cx={0} cy={-215} rx={158} ry={142} fill={C.dress} />
          <path d="M -150 -170 Q 0 -60 150 -170 L 150 -150 Q 0 -40 -150 -150 Z" fill={C.dressDark} opacity={0.5} />
          {[
            [-80, -260], [0, -290], [80, -255], [-110, -180], [-30, -200], [50, -190], [115, -170], [-60, -120], [20, -115], [90, -120],
          ].map(([dx, dy], i) => (
            <circle key={i} cx={dx} cy={dy} r={12} fill="#fff" opacity={0.85} />
          ))}
          {/* collar */}
          <path d="M -60 -335 Q 0 -290 60 -335 Q 0 -305 -60 -335 Z" fill="#fff" />
          {arm([-120, -300], leftHand, "l")}
          {arm([120, -300], rightHand, "r")}
          {/* head */}
          <g>
            {/* pigtails */}
            <circle cx={-128} cy={-455} r={56} fill={C.hair} />
            <circle cx={128} cy={-455} r={56} fill={C.hair} />
            <path d="M -110 -500 l -40 -30 l 6 50 z M -110 -500 l 30 -40 l 14 46 z" fill={C.bow} />
            <path d="M 110 -500 l 40 -30 l -6 50 z M 110 -500 l -30 -40 l -14 46 z" fill={C.bow} />
            <circle cx={0} cy={-420} r={118} fill={C.skin} />
            {/* hair cap + bangs */}
            <path d="M -118 -430 Q -120 -545 0 -545 Q 120 -545 118 -430 Q 90 -490 40 -478 Q 10 -505 -20 -478 Q -70 -500 -118 -430 Z" fill={C.hair} />
            {/* cheeks */}
            <circle cx={-72} cy={-385} r={26} fill="#ff8a9a" opacity={0.55} />
            <circle cx={72} cy={-385} r={26} fill="#ff8a9a" opacity={0.55} />
            {brows}
            {eyes}
            <path d="M -6 -400 Q 0 -394 6 -400" stroke={C.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
            {mouth}
          </g>
        </g>
        {ropeFront}
      </g>
    </svg>
  );
};

// ---------- background ----------
const Background: React.FC<{ frame: number; sunJoy: number }> = ({ frame, sunJoy }) => {
  const cloud = (x: number, y: number, s: number, speed: number, key: number) => {
    const cx = ((x + frame * speed) % 1500) - 200;
    return (
      <g key={key} transform={`translate(${cx} ${y}) scale(${s})`} fill="#fff">
        <ellipse cx={0} cy={0} rx={110} ry={50} />
        <circle cx={-50} cy={-25} r={50} />
        <circle cx={30} cy={-45} r={65} />
        <circle cx={90} cy={-10} r={45} />
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset="1" stopColor="#d8f3ff" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ed957" />
          <stop offset="1" stopColor="#4caf50" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      {/* sun */}
      <g transform={`translate(880 760) rotate(${frame * 0.6})`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-8} y={-150} width={16} height={40} rx={8} fill="#ffd23f" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle cx={880} cy={760} r={95} fill="#ffd23f" />
      <circle cx={850} cy={745} r={8} fill={C.ink} />
      <circle cx={910} cy={745} r={8} fill={C.ink} />
      <path d={`M 845 785 Q 880 ${800 + 20 * sunJoy} 915 785`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      {cloud(100, 650, 1, 0.8, 1)}
      {cloud(800, 900, 0.7, 0.5, 2)}
      {cloud(500, 560, 0.55, 0.3, 3)}
      {/* mountains (Ala-Too) */}
      <path d="M -50 1250 L 220 900 L 380 1080 L 560 840 L 780 1100 L 920 960 L 1130 1250 Z" fill="#8fb3d9" />
      <path d="M 220 900 L 260 952 L 235 945 L 210 968 L 185 945 Z M 560 840 L 610 905 L 580 895 L 555 920 L 530 896 L 505 905 Z" fill="#fff" />
      {/* hills */}
      <ellipse cx={200} cy={1330} rx={600} ry={160} fill="#9be27b" />
      <ellipse cx={950} cy={1350} rx={520} ry={150} fill="#8fd96f" />
      {/* tree */}
      <rect x={120} y={1120} width={44} height={260} rx={14} fill="#8a5a33" />
      <circle cx={142} cy={1090} r={110} fill="#43a047" />
      <circle cx={80} cy={1150} r={70} fill="#4caf50" />
      <circle cx={205} cy={1150} r={70} fill="#4caf50" />
      {[[100, 1060], [170, 1100], [130, 1170]].map(([ax, ay], i) => (
        <circle key={i} cx={ax} cy={ay} r={13} fill="#ff4d4d" />
      ))}
      {/* fence */}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${640 + i * 50} 1395 l 0 -110 l 18 -22 l 18 22 l 0 110 z`} fill="#fff3e0" stroke="#d7b899" strokeWidth={3} />
      ))}
      <rect x={630} y={1310} width={460} height={14} fill="#fff3e0" />
      <rect x={630} y={1360} width={460} height={14} fill="#fff3e0" />
      {/* ground */}
      <rect x={0} y={1380} width={1080} height={540} fill="url(#grass)" />
      {Array.from({ length: 26 }).map((_, i) => {
        const gx = random(`g${i}`) * 1080;
        const gy = 1420 + random(`h${i}`) * 460;
        const col = ["#ffffff", "#ffd23f", "#ff7eb6"][i % 3];
        return (
          <g key={i}>
            <circle cx={gx} cy={gy} r={9} fill={col} />
            <circle cx={gx} cy={gy} r={4} fill="#ffb300" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- captions ----------
const Caption: React.FC<{ from: number; to: number; title: string; sub?: string }> = ({ from, to, title, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame > to) return null;
  const inS = spring({ frame: frame - from, fps, config: { damping: 12 } });
  const out = interpolate(frame, [to - 8, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 200,
        left: 80,
        right: 80,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: out,
        transform: `scale(${0.6 + 0.4 * inS}) translateY(${(1 - inS) * -60}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,.92)",
          borderRadius: 48,
          padding: "28px 48px",
          boxShadow: "0 12px 0 rgba(123,79,224,.35)",
          border: "6px solid #7b4fe0",
          textAlign: "center",
          fontFamily: FONT,
        }}
      >
        <div style={{ fontSize: 84, fontWeight: 800, color: "#5b2bbf", lineHeight: 1.1 }}>{title}</div>
        {sub ? <div style={{ fontSize: 50, fontWeight: 700, color: "#e2559a", marginTop: 14 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

// ---------- main ----------
export const Cartoon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = 540;
  let x = cx;
  let y = GROUND;
  let sx = 1;
  let sy = 1;
  let expr: Expr = "happy";
  let leftHand: [number, number] = [-185, -195];
  let rightHand: [number, number] = [185, -195];
  let legLift: [number, number] = [0, 0];
  let sitting = false;
  let rope: { theta: number; visible: boolean; tangled?: boolean } = { theta: 0, visible: false };

  const blinkPhase = frame % 75;
  const blink = blinkPhase < 4 ? Math.max(0.1, Math.abs(blinkPhase - 2) / 2) : 1;

  if (frame < S2) {
    // walk in, then wave
    const walk = interpolate(frame, [0, 70], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    x = interpolate(walk, [0, 1], [-250, cx]);
    if (frame < 70) {
      const step = Math.sin(frame * 0.55);
      y = GROUND - Math.abs(step) * 22;
      legLift = [Math.max(0, step) * 30, Math.max(0, -step) * 30];
      leftHand = [-185, -200 + step * 25];
      rightHand = [185, -200 - step * 25];
    } else {
      const w = Math.sin((frame - 70) * 0.45);
      rightHand = [230 + w * 25, -520];
      leftHand = [-185, -200];
      expr = "joy";
    }
  } else if (frame < S3) {
    rope.visible = true;
    if (frame < FIRST_SWING) {
      rope.theta = 0;
      expr = "happy";
    } else if (frame < FAIL_HIT) {
      rope.theta = (2 * Math.PI * (frame - FIRST_SWING)) / 40;
      expr = frame > FAIL_HIT - 10 ? "surprised" : "happy";
    } else {
      // fall
      rope.tangled = true;
      const fall = interpolate(frame, [FAIL_HIT, FAIL_HIT + 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
      const getUp = interpolate(frame, [255, 268], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const down = fall * (1 - getUp);
      sitting = down > 0.5;
      const bounce = frame < FAIL_HIT + 22 ? Math.sin(((frame - FAIL_HIT - 12) / 10) * Math.PI) * 0.08 : 0;
      sx = 1 + 0.08 * down + Math.max(0, bounce);
      sy = 1 - 0.08 * down - Math.max(0, bounce);
      leftHand = [-200, sitting ? -110 : -195];
      rightHand = [200, sitting ? -110 : -195];
      expr = frame < 240 ? "dizzy" : "joy";
      if (getUp > 0) rope = { theta: 0, visible: true };
    }
  } else {
    rope.visible = frame < STOP_JUMP + 10;
    expr = frame < S4 ? "determined" : "joy";
    if (frame >= PRACTICE && frame < STOP_JUMP) {
      const t = frame - PRACTICE;
      rope.theta = (2 * Math.PI * t) / PERIOD;
      const jp = ((t / PERIOD + 0.5) % 1 + 1) % 1;
      const h = frame < S4 ? 110 : 150;
      y = GROUND - h * Math.sin(Math.PI * jp);
      const land = Math.pow(1 - Math.sin(Math.PI * jp), 6);
      sx = 1 + 0.07 * land;
      sy = 1 - 0.07 * land;
      legLift = [20 * Math.sin(Math.PI * jp), 20 * Math.sin(Math.PI * jp)];
    } else if (frame >= STOP_JUMP) {
      const up = spring({ frame: frame - STOP_JUMP, fps, config: { damping: 9 } });
      leftHand = [-185 - 60 * up, -195 - 360 * up];
      rightHand = [185 + 60 * up, -195 - 360 * up];
      const hop = Math.max(0, Math.sin(((frame - STOP_JUMP) / 18) * Math.PI));
      y = GROUND - hop * 40 * (frame < STOP_JUMP + 54 ? 1 : 0);
    }
  }

  // jump counter (practice)
  const count = frame >= PRACTICE && frame < STOP_JUMP ? Math.floor((frame - PRACTICE) / PERIOD) : 0;
  const sinceCount = (frame - PRACTICE) % PERIOD;
  const countPop = spring({ frame: sinceCount, fps, config: { damping: 8 } });

  // dizzy stars
  const stars =
    frame >= FAIL_HIT + 12 && frame < 245
      ? Array.from({ length: 4 }).map((_, i) => {
          const a = frame * 0.18 + (i * Math.PI) / 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x + Math.cos(a) * 150 - 30,
                top: y - 470 + 70 + Math.sin(a) * 40 - 30,
                fontSize: 60,
                color: "#ffd23f",
                textShadow: "0 0 6px #ff9f1c",
                fontFamily: FONT,
              }}
            >
              ★
            </div>
          );
        })
      : null;

  // sweat drops during practice
  const sweat =
    frame >= PRACTICE && frame < S4
      ? [0, 1].map((i) => {
          const p = ((frame + i * 17) % 34) / 34;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x + (i ? 130 : -150),
                top: y - 520 + p * 90,
                width: 22,
                height: 32,
                borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                background: "#6ecbff",
                opacity: 1 - p,
              }}
            />
          );
        })
      : null;

  // confetti + hearts finale
  const confetti =
    frame >= STOP_JUMP
      ? Array.from({ length: 70 }).map((_, i) => {
          const t = (frame - STOP_JUMP) / fps;
          const vx = (random(`vx${i}`) - 0.5) * 900;
          const vy = -700 - random(`vy${i}`) * 700;
          const px = cx + vx * t;
          const py = 1050 + vy * t + 900 * t * t;
          const col = ["#ff6fae", "#ffd23f", "#7b4fe0", "#4cc9f0", "#ff3b3b", "#80ed99"][i % 6];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: px,
                top: py,
                width: 18,
                height: 30,
                background: col,
                borderRadius: 4,
                transform: `rotate(${frame * 12 + i * 40}deg)`,
              }}
            />
          );
        })
      : null;
  const hearts =
    frame >= STOP_JUMP + 10
      ? Array.from({ length: 8 }).map((_, i) => {
          const lt = frame - STOP_JUMP - 10 - i * 6;
          if (lt < 0) return null;
          const p = lt / 70;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 220 + random(`hx${i}`) * 600 + Math.sin(lt * 0.15 + i) * 30,
                top: 1300 - lt * 9,
                fontSize: 70 + random(`hs${i}`) * 50,
                color: ["#ff4d6d", "#ff8fab", "#ff6fae"][i % 3],
                opacity: Math.max(0, 1 - p),
                fontFamily: FONT,
              }}
            >
              ♥
            </div>
          );
        })
      : null;

  const sunJoy = frame >= STOP_JUMP ? 1 : frame >= FAIL_HIT && frame < 240 ? -0.6 : 0.4;
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [585, 600], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
        <Background frame={frame} sunJoy={sunJoy} />
        <Aiperi
          x={x}
          y={y}
          sx={sx}
          sy={sy}
          expr={expr}
          blink={blink}
          leftHand={leftHand}
          rightHand={rightHand}
          legLift={legLift}
          sitting={sitting}
          rope={rope}
        />
        {stars}
        {sweat}
        {count > 0 ? (
          <div
            style={{
              position: "absolute",
              right: 90,
              top: 880,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 150,
              color: "#ffd23f",
              WebkitTextStroke: "8px #5b2bbf",
              transform: `scale(${0.6 + 0.4 * countPop})`,
            }}
          >
            {count}
          </div>
        ) : null}
        {confetti}
        {hearts}
        <Caption from={S1 + 8} to={S2 - 2} title="Бул — Айпери" sub="томпок, шайыр кыз" />
        <Caption from={S2 + 4} to={S3 - 2} title="Секирик аркан..." sub={frame < FAIL_HIT ? "оп-па!" : "оңой эмес экен!"} />
        <Caption from={S3 + 4} to={S4 - 2} title="Бирок Айпери" sub="эч качан моюн сунбайт!" />
        <Caption from={S4 + 4} to={STOP_JUMP - 2} title="Ура, болду!" sub="Айпери секирип кетти!" />
        <Caption from={STOP_JUMP + 6} to={600} title="Өзүңдү сүй —" sub="сен эң сулуусуң!" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
