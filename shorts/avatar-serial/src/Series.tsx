import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  Still,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* =========================================================
   Episodes 2+ — shared engine. One screenshot, same two characters.
   Image coordinates are pixels in public/scene.jpg (2400×1080).
   ========================================================= */

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 20 * FPS;
const IMG = "scene.jpg";
const IMG_W = 2400;
const IMG_H = 1080;
const BASE = H / IMG_H;
const FONT = "'Inter', 'DejaVu Sans', sans-serif";
const EMOJI = "'Noto Color Emoji'";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#1b1b1b";

// handy focus points
const P = {
  two: [1095, 560, 1.06],
  girlFace: [1350, 480, 1.6],
  girl: [1320, 540, 1.3],
  trophy: [1224, 624, 2.2],
  boyFace: [840, 560, 1.5],
  boyClose: [845, 545, 2.0],
  bunny: [845, 405, 2.4],
  camScreen: [1385, 772, 2.3],
  sky: [1150, 540, 1.06],
  fireworks: [1990, 560, 1.25],
  leftBoxes: [520, 620, 1.2],
} as const;

type Key = [number, number, number, number];
const k = (f: number, p: readonly [number, number, number]): Key => [f, p[0], p[1], p[2]];

/* ---------------- camera ---------------- */
const camAt = (keys: Key[], f: number) => {
  let i = 0;
  while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
  const [f0, x0, y0, z0] = keys[i];
  const [f1, x1, y1, z1] = keys[i + 1];
  const t = interpolate(f, [f0, f1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, z: z0 + (z1 - z0) * t };
};

type Shake = [number, number, number, number]; // from, to, ampFrom, ampTo
const Camera: React.FC<{ keys: Key[]; shakes?: Shake[]; sepiaUntil?: number }> = ({ keys, shakes = [], sepiaUntil = 0 }) => {
  const f = useCurrentFrame();
  const c = camAt(keys, f);
  const p = camAt(keys, Math.max(0, f - 1));
  const blur = Math.min(18, Math.hypot(c.x - p.x, c.y - p.y) / 6);
  let amp = 0;
  for (const [a, b, s0, s1] of shakes) if (f >= a && f < b) amp = interpolate(f, [a, b], [s0, s1]);
  const sx = (random(`sx${f}`) - 0.5) * 2 * amp;
  const sy = (random(`sy${f}`) - 0.5) * 2 * amp;
  const scale = BASE * c.z;
  const sep = f < sepiaUntil ? 0.85 : 0;
  const filters = [blur > 0.5 ? `blur(${blur}px)` : "", sep ? `sepia(${sep}) brightness(0.9)` : ""].join(" ").trim();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img
        src={staticFile(IMG)}
        style={{
          position: "absolute",
          left: W / 2 - c.x * scale + sx,
          top: H / 2 - c.y * scale + sy,
          width: IMG_W * scale,
          height: IMG_H * scale,
          maxWidth: "none",
          filter: filters || undefined,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- text ---------------- */
const outline = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" });

const Pop: React.FC<{ at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || (out !== undefined && f > out)) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 180 } });
  const o = out !== undefined ? interpolate(f, [out - 6, out], [1, 0], clamp) : 1;
  return <div style={{ ...style, transform: `${style?.transform ?? ""} scale(${s})`, opacity: o }}>{children}</div>;
};

export const Caption: React.FC<{ text: string; at: number; out: number; top?: number; color?: string; size?: number }> = ({
  text,
  at,
  out,
  top = 1380,
  color = "#fff",
  size = 92,
}) => (
  <Pop
    at={at}
    out={out}
    style={{
      position: "absolute",
      top,
      left: 70,
      right: 70,
      textAlign: "center",
      fontFamily: `${FONT}, ${EMOJI}`,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.12,
      color,
      ...outline(14),
      textShadow: "0 10px 0 rgba(0,0,0,0.35)",
    }}
  >
    {text}
  </Pop>
);

export const Bubble: React.FC<{ text: string; at: number; out: number; top?: number; color?: string }> = ({ text, at, out, top = 330, color = "#fff" }) => (
  <Pop at={at} out={out} style={{ position: "absolute", top, left: 80, right: 80 }}>
    <div
      style={{
        position: "relative",
        background: color,
        border: `8px solid ${INK}`,
        borderRadius: 60,
        padding: "34px 44px",
        fontFamily: `${FONT}, ${EMOJI}`,
        fontWeight: 900,
        fontSize: 66,
        lineHeight: 1.15,
        color: INK,
        textAlign: "center",
        boxShadow: "0 14px 0 rgba(0,0,0,0.3)",
      }}
    >
      {text}
      <div style={{ position: "absolute", bottom: -46, left: "47%", borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `46px solid ${INK}` }} />
      <div style={{ position: "absolute", bottom: -30, left: "calc(47% + 10px)", borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `32px solid ${color}` }} />
    </div>
  </Pop>
);

const Emoji: React.FC<{ e: string; at: number; out: number; x: number; y: number; size?: number; wobble?: boolean }> = ({ e, at, out, x, y, size = 180, wobble }) => {
  const f = useCurrentFrame();
  return (
    <Pop at={at} out={out} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, fontFamily: EMOJI, fontSize: size, lineHeight: 1 }}>
      <div style={{ transform: wobble ? `rotate(${Math.sin(f / 3) * 12}deg)` : undefined }}>{e}</div>
    </Pop>
  );
};

/* ---------------- effects ---------------- */
const COLORS = ["#ff4fa3", "#ffd23f", "#7df9ff", "#9bff6a", "#ff7b3b", "#c77dff"];

export const Firework: React.FC<{ at: number; x: number; y: number; color: string; seed: string }> = ({ at, x, y, color, seed }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 60) return null;
  const rise = 14;
  if (f < rise) {
    const ry = interpolate(f, [0, rise], [H + 50, y], { easing: Easing.out(Easing.quad) });
    return <div style={{ position: "absolute", left: x - 6, top: ry, width: 12, height: 60, borderRadius: 6, background: `linear-gradient(${color}, transparent)` }} />;
  }
  const t = (f - rise) / 46;
  return (
    <>
      {Array.from({ length: 36 }).map((_, i) => {
        const a = (i / 36) * Math.PI * 2 + random(`${seed}${i}`) * 0.2;
        const sp = 300 + random(`${seed}v${i}`) * 160;
        const r = sp * Easing.out(Easing.cubic)(t);
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r + t * t * 160;
        const s = 16 * (1 - t) + 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px - s / 2,
              top: py - s / 2,
              width: s,
              height: s,
              borderRadius: "50%",
              background: i % 3 === 0 ? "#fff" : color,
              opacity: 1 - t,
              boxShadow: `0 0 ${s * 2}px ${color}`,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: x - 160,
          top: y - 160,
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}aa, transparent 70%)`,
          opacity: interpolate(t, [0, 0.3], [1, 0], clamp),
        }}
      />
    </>
  );
};

const Hearts: React.FC<{ from: number; to: number; seed: string }> = ({ from, to, seed }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  return (
    <>
      {Array.from({ length: 12 }).map((_, i) => {
        const start = from + random(`${seed}h${i}`) * (to - from - 30);
        const t = (f - start) / 40;
        if (t < 0 || t > 1) return null;
        const x = 120 + random(`${seed}x${i}`) * (W - 240) + Math.sin(t * 6 + i) * 30;
        const y = 1700 - t * 900;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: EMOJI, fontSize: 70 + random(`${seed}s${i}`) * 40, opacity: Math.sin(t * Math.PI) }}>
            {["💖", "💕", "😍", "✨"][i % 4]}
          </div>
        );
      })}
    </>
  );
};

const Sparkles: React.FC<{ from: number; to: number; cx: number; cy: number; spread: number; seed: string }> = ({ from, to, cx, cy, spread, seed }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  return (
    <>
      {Array.from({ length: 14 }).map((_, i) => {
        const life = ((f - from + random(`${seed}d${i}`) * 30) % 30) / 30;
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const r = spread * (0.3 + life * 0.7);
        const size = 40 + random(`${seed}s${i}`) * 50;
        return (
          <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * r - size / 2, top: cy + Math.sin(a) * r - size / 2, fontSize: size, fontFamily: EMOJI, opacity: Math.sin(life * Math.PI) }}>
            ✨
          </div>
        );
      })}
    </>
  );
};

const Vignette: React.FC<{ from: number; to: number; color?: string }> = ({ from, to, color = "rgba(220,0,0,0.9)" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 10, to - 10, to], [0, 0.6, 0.6, 0], clamp);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, transparent 35%, ${color} 100%)`, opacity: o }} />;
};

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [at - 2, at + 2, at + 18], [0, 1, 0], clamp) }} />;
};

const Comments: React.FC<{ at: number; out: number; items: string[] }> = ({ at, out, items }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || f > out) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((c, i) => {
        const s = spring({ frame: f - at - i * 16, fps, config: { damping: 14 } });
        if (f - at - i * 16 < 0) return null;
        const [user, msg] = c.split("|");
        return (
          <div
            key={i}
            style={{
              transform: `translateX(${(1 - s) * 700}px)`,
              background: "rgba(255,255,255,0.95)",
              border: `6px solid ${INK}`,
              borderRadius: 34,
              padding: "18px 28px",
              fontFamily: `${FONT}, ${EMOJI}`,
              fontSize: 46,
              color: INK,
              display: "flex",
              gap: 18,
              alignItems: "center",
              boxShadow: "0 10px 0 rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS[i % COLORS.length], border: `4px solid ${INK}`, flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 34, color: "#666" }}>{user}</div>
              <div style={{ fontWeight: 800 }}>{msg}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{ at: number; out: number; to: number; label: string; top?: number }> = ({ at, out, to, label, top = 760 }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [at, at + 45], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Pop at={at} out={out} style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900 }}>
      <div style={{ fontSize: 150, color: "#ffd23f", ...outline(18) }}>{v.toLocaleString("en-US")}</div>
      <div style={{ fontSize: 70, color: "#fff", ...outline(12) }}>{label}</div>
    </Pop>
  );
};

const Rec: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const on = Math.floor(f / 10) % 2 === 0;
  return (
    <>
      <div style={{ position: "absolute", top: 260, left: 80, display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", ...outline(10) }}>
        <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#ff1f3d", opacity: on ? 1 : 0.2, border: `5px solid ${INK}` }} />
        REC
      </div>
      {[
        [60, 220, "borderTop", "borderLeft"],
        [W - 160, 220, "borderTop", "borderRight"],
        [60, H - 320, "borderBottom", "borderLeft"],
        [W - 160, H - 320, "borderBottom", "borderRight"],
      ].map(([x, y, a, b], i) => (
        <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: 100, height: 100, [a as string]: "10px solid #fff", [b as string]: "10px solid #fff" }} />
      ))}
    </>
  );
};

const FlyEmoji: React.FC<{ e: string; at: number; from: [number, number]; to: [number, number]; dur?: number; size?: number }> = ({ e, at, from, to, dur = 25, size = 260 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const t = Easing.in(Easing.cubic)((f - at) / dur);
  return (
    <div
      style={{
        position: "absolute",
        left: from[0] + (to[0] - from[0]) * t - size / 2,
        top: from[1] + (to[1] - from[1]) * t - size / 2,
        fontFamily: EMOJI,
        fontSize: size,
        transform: `rotate(${t * 540}deg) scale(${1 - t * 0.5})`,
      }}
    >
      {e}
    </div>
  );
};

// "missing" sticker that covers an object in the screenshot
const Missing: React.FC<{ at: number; out: number; x: number; y: number; w: number; h: number }> = ({ at, out, x, y, w, h }) => (
  <Pop at={at} out={out} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h }}>
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 40,
        background: "#ffe7f3",
        border: `10px dashed ${INK}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 260,
        color: "#ff1f3d",
        ...outline(10),
      }}
    >
      ?
    </div>
  </Pop>
);

const Recap: React.FC<{ text: string; out: number }> = ({ text, out }) => (
  <>
    <Pop at={2} out={out} style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: INK, color: "#ffd23f", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "12px 36px", borderRadius: 16, letterSpacing: 4 }}>PREVIOUSLY…</div>
    </Pop>
    <Caption text={text} at={8} out={out} />
  </>
);

export const Hud: React.FC<{ ep: number }> = ({ ep }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 10 } });
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, background: "rgba(0,0,0,0.35)" }}>
        <div style={{ width: `${(f / DUR) * 100}%`, height: "100%", background: "#ffd23f" }} />
      </div>
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
        <div style={{ background: "#ff4fa3", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 58, padding: "14px 44px", borderRadius: 50, border: `7px solid ${INK}`, boxShadow: `0 10px 0 ${INK}` }}>
          EPISODE {ep}
        </div>
      </div>
    </>
  );
};

export const Cliff: React.FC<{ at: number; line: string; ep: number }> = ({ at, line, ep }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const dim = interpolate(f, [at, at + 15], [0, 0.6], clamp);
  const btn = spring({ frame: f - at - 45, fps, config: { damping: 9 } });
  const pulse = 1 + Math.sin(f / 5) * 0.05;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#14002b", opacity: dim }} />
      <Caption text={line} at={at + 5} out={9999} top={540} size={112} color="#ffd23f" />
      <Caption text={`EPISODE ${ep + 1} — TOMORROW`} at={at + 20} out={9999} top={900} size={80} />
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `scale(${btn * pulse})`, opacity: btn }}>
        <div style={{ background: "#ff1f3d", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 70, padding: "30px 60px", borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `0 12px 0 ${INK}` }}>SUBSCRIBE</div>
        <div style={{ fontFamily: EMOJI, fontSize: 120, transform: `rotate(${Math.sin(f / 2.5) * 18}deg)` }}>🔔</div>
      </div>
    </AbsoluteFill>
  );
};

export const Sfx: React.FC<{ at: number; f: string; v?: number }> = ({ at, f, v = 1 }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`sfx/${f}.wav`)} volume={v} />
  </Sequence>
);
export const Music: React.FC = () => <Audio src={staticFile("sfx/music.wav")} volume={0.42} />;

/* =========================================================
   EPISODE 2 — The Surprise
   ========================================================= */
const Ep2: React.FC = () => (
  <AbsoluteFill>
    <Camera
      sepiaUntil={58}
      keys={[k(0, P.two), k(55, [1095, 560, 1.08]), k(70, P.sky), k(150, [1150, 540, 1.12]), k(165, P.girlFace), k(240, [1350, 480, 1.7]), k(255, P.boyFace), k(330, [840, 560, 1.6]), k(345, P.camScreen), k(450, [1385, 772, 2.0]), k(462, P.boyClose), k(500, [845, 545, 2.3]), k(515, P.two), k(600, [1095, 560, 1.12])]}
      shakes={[[60, 80, 20, 0], [85, 140, 8, 2], [462, 500, 12, 4]]}
    />
    <Recap text="He lit the fireworks… 🎆" out={56} />
    <Flash at={60} />
    {[[62, 300, 560, 0], [78, 760, 420, 1], [94, 520, 760, 2], [110, 220, 400, 3], [124, 820, 700, 4], [136, 540, 480, 5]].map(([at, x, y, c]) => (
      <Firework key={at} at={at} x={x} y={y} color={COLORS[c]} seed={`f${at}`} />
    ))}
    <Caption text="BOOM! 🎆🎆🎆" at={80} out={150} top={1400} size={130} color="#ffd23f" />
    <Bubble text="WOW! Is this… for ME? 🥹" at={170} out={240} />
    <Hearts from={180} to={240} seed="g" />
    <Bubble text="Uh… it was supposed to SCARE you 😳" at={260} out={330} color="#ffe1e1" />
    <Emoji e="💦" at={275} out={330} x={800} y={760} size={140} wobble />
    <Rec from={345} to={450} />
    <Caption text="But her camera was RECORDING 📹" at={350} out={400} top={430} size={80} />
    <Comments at={395} out={450} items={["@luna_star|he LIKES her 😍", "@kiki22|NOT the fireworks 💀", "@tomtom|this is so cute 🥺"]} />
    <Caption text="EVERYONE saw it 😱" at={464} out={500} top={1400} color="#ff6b6b" />
    <Vignette from={462} to={505} />
    <Cliff at={505} line="WILL HE TELL THE TRUTH? 😳" ep={2} />
    <Hud ep={2} />
    <Music />
    <Sfx at={0} f="whoosh" />
    <Sfx at={58} f="boom" />
    {[62, 78, 94, 110, 124, 136].map((a) => (
      <React.Fragment key={a}>
        <Sfx at={a} f="whistle" v={0.5} />
        <Sfx at={a + 14} f="crackle" v={0.6} />
      </React.Fragment>
    ))}
    <Sfx at={163} f="whoosh" />
    <Sfx at={170} f="pop" />
    <Sfx at={182} f="sparkle" v={0.6} />
    <Sfx at={253} f="whoosh" />
    <Sfx at={260} f="pop" />
    <Sfx at={343} f="whoosh" />
    <Sfx at={395} f="pop" />
    <Sfx at={411} f="pop" />
    <Sfx at={427} f="pop" />
    <Sfx at={462} f="sting" />
    <Sfx at={510} f="pop" />
    <Sfx at={550} f="sparkle" v={0.7} />
  </AbsoluteFill>
);

/* =========================================================
   EPISODE 3 — The Truth
   ========================================================= */
const Ep3: React.FC = () => (
  <AbsoluteFill>
    <Camera
      sepiaUntil={52}
      keys={[k(0, P.two), k(50, [1095, 560, 1.08]), k(62, P.girl), k(140, [1320, 540, 1.4]), k(152, P.boyFace), k(230, [840, 560, 1.65]), k(242, P.girlFace), k(320, [1350, 480, 1.7]), k(332, P.two), k(380, [1095, 560, 1.1]), k(392, P.trophy), k(460, [1224, 624, 2.4]), k(472, P.two), k(500, [1095, 560, 1.2]), k(600, [1095, 560, 1.28])]}
      shakes={[[392, 420, 18, 4], [472, 500, 10, 2]]}
    />
    <Recap text="Her followers saw EVERYTHING 📹" out={50} />
    <Bubble text="My vlog went VIRAL! 🤩" at={66} out={140} />
    <Counter at={76} out={140} to={1000000} label="VIEWS 👀" />
    <Bubble text="Mila… I was jealous. I'm SORRY 😔" at={156} out={230} color="#e1ecff" />
    <Emoji e="💧" at={175} out={230} x={940} y={1000} size={110} />
    <Bubble text="You know what? Let's SHARE the trophy! 🏆🤝" at={246} out={320} />
    <Sparkles from={250} to={320} cx={W / 2} cy={1150} spread={380} seed="s3" />
    <Caption text="BEST FRIENDS? 💖" at={336} out={382} top={1380} size={110} color="#ff9ad5" />
    <Hearts from={334} to={384} seed="h3" />
    <FlyEmoji e="🏆" at={404} from={[W / 2, H / 2]} to={[W + 300, -300]} />
    <Missing at={410} out={470} x={W / 2} y={H / 2} w={330} h={470} />
    <Caption text="WAIT… 😳" at={396} out={430} top={420} size={120} />
    <Caption text="THE TROPHY IS GONE!" at={430} out={470} top={1400} color="#ff6b6b" size={100} />
    <Vignette from={392} to={470} />
    <Caption text="WHO TOOK IT? 🕵️" at={474} out={505} top={1400} />
    <Cliff at={505} line="WHO STOLE THE TROPHY? 🕵️" ep={3} />
    <Hud ep={3} />
    <Music />
    <Sfx at={0} f="whoosh" />
    <Sfx at={60} f="whoosh" />
    <Sfx at={66} f="pop" />
    <Sfx at={120} f="ding" />
    <Sfx at={150} f="whoosh" />
    <Sfx at={156} f="pop" />
    <Sfx at={240} f="whoosh" />
    <Sfx at={246} f="pop" />
    <Sfx at={252} f="sparkle" v={0.6} />
    <Sfx at={336} f="sparkle" v={0.7} />
    <Sfx at={392} f="sting" />
    <Sfx at={404} f="whoosh" />
    <Sfx at={430} f="boom" v={0.5} />
    <Sfx at={474} f="pop" />
    <Sfx at={510} f="pop" />
    <Sfx at={550} f="sparkle" v={0.7} />
  </AbsoluteFill>
);

/* =========================================================
   EPISODE 4 — The Thief
   ========================================================= */
const Ep4: React.FC = () => (
  <AbsoluteFill>
    <Camera
      sepiaUntil={52}
      keys={[k(0, P.trophy), k(50, [1224, 624, 2.0]), k(62, P.girlFace), k(130, [1350, 480, 1.7]), k(142, P.boyFace), k(215, [840, 560, 1.6]), k(228, [600, 600, 1.15]), k(300, [1900, 560, 1.15]), k(312, P.bunny), k(380, [845, 405, 2.7]), k(450, [845, 405, 2.9]), k(462, P.girlFace), k(500, [1350, 480, 1.85]), k(515, P.two), k(600, [1095, 560, 1.12])]}
      shakes={[[312, 340, 14, 2], [462, 500, 10, 2]]}
    />
    <Recap text="The trophy DISAPPEARED 😱" out={50} />
    <Missing at={4} out={50} x={W / 2} y={H / 2} w={300} h={430} />
    <Bubble text="Who took my trophy?! 😭" at={66} out={130} />
    <Bubble text="It wasn't me! I promise! 🙅" at={146} out={215} color="#e1ecff" />
    <Caption text="Let's find the thief 🕵️" at={230} out={300} top={420} size={88} />
    <Emoji e="🔍" at={232} out={300} x={W / 2} y={980} size={300} wobble />
    <Caption text="WAIT… 👀" at={316} out={380} top={1420} size={140} color="#ffd23f" />
    <Vignette from={312} to={450} color="rgba(40,0,80,0.95)" />
    <Caption text="THE BUNNY?! 🐰" at={384} out={450} top={1420} size={120} color="#ff9ad5" />
    <Emoji e="❓" at={392} out={450} x={260} y={700} size={170} wobble />
    <Emoji e="❓" at={400} out={450} x={830} y={640} size={140} wobble />
    <Caption text="A BUNNY THIEF?! 😱" at={466} out={505} top={1400} />
    <Cliff at={505} line="IS THE BUNNY THE THIEF? 🐰" ep={4} />
    <Hud ep={4} />
    <Music />
    <Sfx at={0} f="sting" v={0.6} />
    <Sfx at={60} f="whoosh" />
    <Sfx at={66} f="pop" />
    <Sfx at={140} f="whoosh" />
    <Sfx at={146} f="pop" />
    <Sfx at={226} f="whoosh" />
    <Sfx at={232} f="sparkle" v={0.6} />
    <Sfx at={310} f="sting" />
    <Sfx at={384} f="boom" v={0.4} />
    <Sfx at={392} f="pop" />
    <Sfx at={400} f="pop" />
    <Sfx at={460} f="whoosh" />
    <Sfx at={466} f="pop" />
    <Sfx at={510} f="pop" />
    <Sfx at={550} f="sparkle" v={0.7} />
  </AbsoluteFill>
);

/* =========================================================
   Covers
   ========================================================= */
type Shot = { fx: number; fy: number; z: number; cy: number };
const ShotImg: React.FC<Shot & { clip: string }> = ({ fx, fy, z, cy, clip }) => {
  const scale = BASE * z;
  return (
    <AbsoluteFill style={{ clipPath: clip, overflow: "hidden" }}>
      <Img
        src={staticFile(IMG)}
        style={{ position: "absolute", left: W / 2 - fx * scale, top: cy - fy * scale, width: IMG_W * scale, height: IMG_H * scale, maxWidth: "none", filter: "saturate(1.35) contrast(1.08)" }}
      />
    </AbsoluteFill>
  );
};

const Cover: React.FC<{ ep: number; top: Shot; bottom: Shot; headline: string; badge: string; extras?: React.ReactNode }> = ({ ep, top, bottom, headline, badge, extras }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ShotImg {...top} clip="polygon(0 0, 100% 0, 100% 44%, 0 54%)" />
    <ShotImg {...bottom} clip="polygon(0 54%, 100% 44%, 100% 100%, 0 100%)" />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
    {extras}
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <line x1={-20} y1={H * 0.54 + 4} x2={W + 20} y2={H * 0.44 - 4} stroke={INK} strokeWidth={34} />
      <line x1={-20} y1={H * 0.54} x2={W + 20} y2={H * 0.44} stroke="#ffd23f" strokeWidth={18} />
    </svg>
    <div
      style={{
        position: "absolute",
        left: W / 2 - 130,
        top: H * 0.49 - 130,
        width: 260,
        height: 260,
        borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, #ff6b6b, #d1001f)",
        border: `12px solid ${INK}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: EMOJI,
        fontSize: 140,
        transform: "rotate(-8deg)",
        boxShadow: "0 0 60px rgba(255,40,40,0.9)",
      }}
    >
      {badge}
    </div>
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#ff4fa3", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: "16px 54px", borderRadius: 60, border: `9px solid ${INK}`, boxShadow: `0 12px 0 ${INK}`, transform: "rotate(-3deg)" }}>
        EPISODE {ep}
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        bottom: 70,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: `${FONT}, ${EMOJI}`,
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 1.02,
        color: "#ffd23f",
        ...outline(20),
        textShadow: "0 12px 0 rgba(0,0,0,0.5)",
      }}
    >
      {headline}
    </div>
  </AbsoluteFill>
);

const StaticBurst: React.FC<{ x: number; y: number; color: string; r: number; seed: string }> = ({ x, y, color, r, seed }) => (
  <>
    {Array.from({ length: 30 }).map((_, i) => {
      const a = (i / 30) * Math.PI * 2;
      const rr = r * (0.75 + random(`${seed}${i}`) * 0.35);
      return (
        <div
          key={i}
          style={{ position: "absolute", left: x + Math.cos(a) * rr - 9, top: y + Math.sin(a) * rr - 9, width: 18, height: 18, borderRadius: "50%", background: i % 3 ? color : "#fff", boxShadow: `0 0 24px ${color}` }}
        />
      );
    })}
  </>
);

const Cover2: React.FC = () => (
  <Cover
    ep={2}
    top={{ fx: 1330, fy: 520, z: 1.25, cy: 620 }}
    bottom={{ fx: 840, fy: 560, z: 1.2, cy: 1290 }}
    badge="📹"
    headline="HE GOT CAUGHT ON CAMERA 😳"
    extras={
      <>
        <StaticBurst x={170} y={420} color="#ffd23f" r={150} seed="a" />
        <StaticBurst x={930} y={600} color="#ff4fa3" r={130} seed="b" />
        <StaticBurst x={160} y={1150} color="#7df9ff" r={110} seed="c" />
      </>
    }
  />
);

const Cover3: React.FC = () => (
  <Cover
    ep={3}
    top={{ fx: 1330, fy: 520, z: 1.25, cy: 620 }}
    bottom={{ fx: 840, fy: 560, z: 1.2, cy: 1290 }}
    badge="❓"
    headline="THE TROPHY IS GONE! 😱"
    extras={
      <div style={{ position: "absolute", left: 40, top: 560, width: 220, height: 300, borderRadius: 30, background: "#ffe7f3", border: `9px dashed ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 200, color: "#ff1f3d", transform: "rotate(-8deg)" }}>
        ?
      </div>
    }
  />
);

const Cover4: React.FC = () => (
  <Cover
    ep={4}
    top={{ fx: 845, fy: 405, z: 2.2, cy: 520 }}
    bottom={{ fx: 1350, fy: 480, z: 1.5, cy: 1330 }}
    badge="🕵️"
    headline="THE BUNNY DID IT?! 🐰"
    extras={<div style={{ position: "absolute", left: 60, top: 300, fontFamily: EMOJI, fontSize: 170, transform: "rotate(-12deg)" }}>🔍</div>}
  />
);

/* ---------------- registration ---------------- */
export const SeriesCompositions: React.FC = () => (
  <>
    <Composition id="Ep2EN" component={Ep2} durationInFrames={DUR} fps={FPS} width={W} height={H} />
    <Composition id="Ep3EN" component={Ep3} durationInFrames={DUR} fps={FPS} width={W} height={H} />
    <Composition id="Ep4EN" component={Ep4} durationInFrames={DUR} fps={FPS} width={W} height={H} />
    <Still id="Cover2EN" component={Cover2} width={W} height={H} />
    <Still id="Cover3EN" component={Cover3} width={W} height={H} />
    <Still id="Cover4EN" component={Cover4} width={W} height={H} />
  </>
);
