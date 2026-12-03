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
   ЭПИЗОД — для новой серии меняйте только этот блок
   ========================================================= */
type Lang = "ru" | "en";
const EPISODE = {
  number: 1,
  image: "scene.jpg", // скриншот 2400×1080 из public/
  ru: {
    hook1: "Мила снимает влог…",
    hook2: "…но кое-кто ЗАВИДУЕТ 👀",
    girlLine: "Привет, подписчики! Я ВЫИГРАЛА кубок! 🏆",
    boyLine: "Это должен был быть МОЙ кубок… 😤",
    plan: "У него есть ПЛАН… 🎆",
    boyLine2: "Сейчас будет СЮРПРИЗ! 😏",
    cliff: "ЧТО БУДЕТ ДАЛЬШЕ? 😱",
    episode: "СЕРИЯ",
    tomorrow: "ЗАВТРА",
    subscribe: "ПОДПИШИСЬ",
    coverLine: "КОМУ ДОСТАНЕТСЯ КУБОК? 🏆",
  },
  en: {
    hook1: "Mila is filming her vlog…",
    hook2: "…but someone is JEALOUS 👀",
    girlLine: "Hi followers! I WON the trophy! 🏆",
    boyLine: "That was supposed to be MY trophy… 😤",
    plan: "He has a PLAN… 🎆",
    boyLine2: "Time for a SURPRISE! 😏",
    cliff: "WHAT HAPPENS NEXT? 😱",
    episode: "EPISODE",
    tomorrow: "TOMORROW",
    subscribe: "SUBSCRIBE",
    coverLine: "WHO GETS THE TROPHY? 🏆",
  },
};
type Txt = typeof EPISODE.ru;

const FPS = 30;
const W = 1080;
const H = 1920;
const DURATION = 20 * FPS;
const IMG_W = 2400;
const IMG_H = 1080;
const BASE = H / IMG_H; // cover scale for vertical frame

const FONT = "'Inter', 'DejaVu Sans', sans-serif";
const EMOJI_FONT = "'Noto Color Emoji'";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- camera ---------- */
// [frame, focusX, focusY (pixels in screenshot), zoom]
type Key = [number, number, number, number];
const CAM: Key[] = [
  [0, 1350, 470, 1.75], // girl's face (wink)
  [60, 1340, 520, 1.3],
  [140, 1300, 580, 1.15], // girl + trophy
  [150, 1300, 580, 1.15],
  [165, 840, 560, 1.45], // whip → boy
  [215, 840, 560, 1.5],
  [228, 845, 545, 2.0], // punch-in on angry eyes
  [270, 845, 545, 2.0],
  [285, 1990, 560, 1.25], // whip → fireworks
  [360, 1990, 540, 1.4],
  [375, 900, 600, 1.15], // whip → boy
  [480, 880, 580, 1.35],
  [495, 1300, 560, 1.2], // → girl after the bang
  [600, 1300, 560, 1.35],
];

const camAt = (f: number) => {
  let i = 0;
  while (i < CAM.length - 2 && f > CAM[i + 1][0]) i++;
  const [f0, x0, y0, z0] = CAM[i];
  const [f1, x1, y1, z1] = CAM[i + 1];
  const k = interpolate(f, [f0, f1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z: z0 + (z1 - z0) * k };
};

const shakeAt = (f: number) => {
  let amp = 0;
  if (f >= 220 && f < 240) amp = 10; // anger punch
  if (f >= 390 && f < 480) amp = interpolate(f, [390, 480], [2, 14]); // countdown tension
  if (f >= 480 && f < 505) amp = interpolate(f, [480, 505], [40, 0]); // bang
  return {
    x: (random(`sx${f}`) - 0.5) * 2 * amp,
    y: (random(`sy${f}`) - 0.5) * 2 * amp,
  };
};

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const c = camAt(f);
  const p = camAt(Math.max(0, f - 1));
  const speed = Math.hypot(c.x - p.x, c.y - p.y);
  const blur = Math.min(18, speed / 6);
  const s = shakeAt(f);
  const scale = BASE * c.z;
  const left = W / 2 - c.x * scale + s.x;
  const top = H / 2 - c.y * scale + s.y;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img
        src={staticFile(EPISODE.image)}
        style={{
          position: "absolute",
          left,
          top,
          width: IMG_W * scale,
          height: IMG_H * scale,
          maxWidth: "none",
          filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- text helpers ---------- */
const outline = (px: number, color = "#000"): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${color}`,
  paintOrder: "stroke fill",
});

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; out?: number }> = ({
  at,
  out,
  children,
  style,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 180 } });
  const o = out !== undefined ? interpolate(f, [out - 6, out], [1, 0], clamp) : 1;
  if (f < at || (out !== undefined && f > out)) return null;
  return <div style={{ ...style, transform: `${style?.transform ?? ""} scale(${s})`, opacity: o }}>{children}</div>;
};

const Caption: React.FC<{ text: string; at: number; out: number; top?: number; color?: string; size?: number }> = ({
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
      fontFamily: `${FONT}, ${EMOJI_FONT}`,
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

const Bubble: React.FC<{ text: string; at: number; out: number; top: number; tail: "left" | "right" | "center"; color?: string }> = ({
  text,
  at,
  out,
  top,
  tail,
  color = "#ffffff",
}) => {
  const tailLeft = tail === "left" ? "22%" : tail === "right" ? "72%" : "47%";
  return (
    <Pop at={at} out={out} style={{ position: "absolute", top, left: 80, right: 80 }}>
      <div
        style={{
          position: "relative",
          background: color,
          border: "8px solid #1b1b1b",
          borderRadius: 60,
          padding: "34px 44px",
          fontFamily: `${FONT}, ${EMOJI_FONT}`,
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.15,
          color: "#1b1b1b",
          textAlign: "center",
          boxShadow: "0 14px 0 rgba(0,0,0,0.3)",
        }}
      >
        {text}
        <div
          style={{
            position: "absolute",
            bottom: -46,
            left: tailLeft,
            width: 0,
            height: 0,
            borderLeft: "30px solid transparent",
            borderRight: "30px solid transparent",
            borderTop: "46px solid #1b1b1b",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -30,
            left: `calc(${tailLeft} + 10px)`,
            width: 0,
            height: 0,
            borderLeft: "20px solid transparent",
            borderRight: "20px solid transparent",
            borderTop: `32px solid ${color}`,
          }}
        />
      </div>
    </Pop>
  );
};

/* ---------- overlays ---------- */
const Sparkles: React.FC<{ from: number; to: number; cx: number; cy: number; spread: number; seed: string }> = ({
  from,
  to,
  cx,
  cy,
  spread,
  seed,
}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const life = ((f - from + random(`${seed}d${i}`) * 30) % 30) / 30;
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const r = spread * (0.3 + life * 0.7);
        const size = 40 + random(`${seed}s${i}`) * 50;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx + Math.cos(a) * r - size / 2,
              top: cy + Math.sin(a) * r - size / 2,
              fontSize: size,
              fontFamily: EMOJI_FONT,
              opacity: Math.sin(life * Math.PI),
              transform: `rotate(${life * 180}deg)`,
            }}
          >
            ✨
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const AngerVignette: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [218, 230, 262, 272], [0, 0.55, 0.55, 0], clamp);
  return (
    <AbsoluteFill
      style={{ background: "radial-gradient(circle at 50% 45%, transparent 35%, rgba(220,0,0,0.9) 100%)", opacity: o }}
    />
  );
};

const Countdown: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nums = ["3", "2", "1"];
  return (
    <>
      {nums.map((n, i) => {
        const at = 390 + i * 30;
        if (f < at || f >= at + 30) return null;
        const s = spring({ frame: f - at, fps, config: { damping: 7, stiffness: 220 } });
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              top: 1180,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 380,
              color: i === 2 ? "#ff3b3b" : "#ffd23f",
              ...outline(22),
              transform: `scale(${s * 1.1})`,
              opacity: interpolate(f, [at + 22, at + 30], [1, 0], clamp),
            }}
          >
            {n}
          </div>
        );
      })}
    </>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [478, 482, 500], [0, 1, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

const Cliffhanger: React.FC<{ t: Txt }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < 495) return null;
  const dim = interpolate(f, [495, 510], [0, 0.6], clamp);
  const btn = spring({ frame: f - 540, fps, config: { damping: 9 } });
  const pulse = 1 + Math.sin(f / 5) * 0.05;
  const bell = Math.sin(f / 2.5) * 18;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#14002b", opacity: dim }} />
      <Caption text={t.cliff} at={500} out={9999} top={560} size={118} color="#ffd23f" />
      <Caption text={`${t.episode} ${EPISODE.number + 1} — ${t.tomorrow}`} at={515} out={9999} top={860} size={88} />
      <div
        style={{
          position: "absolute",
          top: 1180,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
          transform: `scale(${btn * pulse})`,
          opacity: btn,
        }}
      >
        <div
          style={{
            background: "#ff1f3d",
            color: "#fff",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 70,
            padding: "30px 60px",
            borderRadius: 30,
            border: "8px solid #1b1b1b",
            boxShadow: "0 12px 0 #1b1b1b",
          }}
        >
          {t.subscribe}
        </div>
        <div style={{ fontFamily: EMOJI_FONT, fontSize: 120, transform: `rotate(${bell}deg)` }}>🔔</div>
      </div>
    </AbsoluteFill>
  );
};

const Hud: React.FC<{ t: Txt }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 10 } });
  return (
    <>
      {/* progress bar keeps viewers to the end */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, background: "rgba(0,0,0,0.35)" }}>
        <div style={{ width: `${(f / DURATION) * 100}%`, height: "100%", background: "#ffd23f" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${s})`,
        }}
      >
        <div
          style={{
            background: "#ff4fa3",
            color: "#fff",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 58,
            padding: "14px 44px",
            borderRadius: 50,
            border: "7px solid #1b1b1b",
            boxShadow: "0 10px 0 #1b1b1b",
          }}
        >
          {t.episode} {EPISODE.number}
        </div>
      </div>
    </>
  );
};

/* ---------- sound ---------- */
const Sfx: React.FC<{ at: number; file: string; volume?: number }> = ({ at, file, volume = 1 }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

/* ---------- main ---------- */
export const AvatarSerial: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = EPISODE[lang];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Camera />
      <AngerVignette />
      <Sparkles from={90} to={150} cx={420} cy={1050} spread={260} seed="trophy" />
      <Sparkles from={290} to={360} cx={W / 2} cy={960} spread={420} seed="fw" />

      <Caption text={t.hook1} at={4} out={32} />
      <Caption text={t.hook2} at={32} out={62} color="#ffd23f" />
      <Bubble text={t.girlLine} at={66} out={150} top={330} tail="center" />
      <Bubble text={t.boyLine} at={170} out={270} top={330} tail="center" color="#ffe1e1" />
      <Pop at={226} out={270} style={{ position: "absolute", top: 1450, left: 0, right: 0, textAlign: "center", fontFamily: EMOJI_FONT, fontSize: 200 }}>
        😡
      </Pop>
      <Caption text={t.plan} at={292} out={362} top={1400} color="#7df9ff" />
      <Bubble text={t.boyLine2} at={378} out={480} top={330} tail="center" />
      <Countdown />
      <Flash />
      <Cliffhanger t={t} />
      <Hud t={t} />

      {/* audio */}
      <Audio src={staticFile("sfx/music.wav")} volume={0.45} />
      <Sfx at={0} file="whoosh.wav" />
      <Sfx at={32} file="pop.wav" />
      <Sfx at={66} file="pop.wav" />
      <Sfx at={90} file="sparkle.wav" volume={0.6} />
      <Sfx at={148} file="whoosh.wav" />
      <Sfx at={170} file="pop.wav" />
      <Sfx at={224} file="boom.wav" volume={0.35} />
      <Sfx at={268} file="whoosh.wav" />
      <Sfx at={292} file="sparkle.wav" volume={0.7} />
      <Sfx at={358} file="whoosh.wav" />
      <Sfx at={378} file="pop.wav" />
      <Sfx at={390} file="tick.wav" />
      <Sfx at={420} file="tick.wav" />
      <Sfx at={450} file="tick.wav" />
      <Sfx at={479} file="boom.wav" />
      <Sfx at={500} file="pop.wav" />
      <Sfx at={540} file="sparkle.wav" volume={0.7} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <>
    <Composition id="AvatarSerial" component={AvatarSerial} defaultProps={{ lang: "ru" as Lang }} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="AvatarSerialEN" component={AvatarSerial} defaultProps={{ lang: "en" as Lang }} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Still id="CoverEN" component={AvatarCover} defaultProps={{ lang: "en" as Lang }} width={W} height={H} />
    <Still id="CoverRU" component={AvatarCover} defaultProps={{ lang: "ru" as Lang }} width={W} height={H} />
  </>
);

/* ---------- cover / thumbnail ---------- */
const Shot: React.FC<{ fx: number; fy: number; z: number; cy: number; clip: string }> = ({ fx, fy, z, cy, clip }) => {
  const scale = BASE * z;
  return (
    <AbsoluteFill style={{ clipPath: clip, overflow: "hidden" }}>
      <Img
        src={staticFile(EPISODE.image)}
        style={{
          position: "absolute",
          left: W / 2 - fx * scale,
          top: cy - fy * scale,
          width: IMG_W * scale,
          height: IMG_H * scale,
          maxWidth: "none",
          filter: "saturate(1.35) contrast(1.08)",
        }}
      />
    </AbsoluteFill>
  );
};

export const AvatarCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = EPISODE[lang];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot fx={1330} fy={520} z={1.25} cy={620} clip="polygon(0 0, 100% 0, 100% 44%, 0 54%)" />
      <Shot fx={840} fy={560} z={1.2} cy={1290} clip="polygon(0 54%, 100% 44%, 100% 100%, 0 100%)" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={-20} y1={H * 0.54 + 4} x2={W + 20} y2={H * 0.44 - 4} stroke="#1b1b1b" strokeWidth={34} />
        <line x1={-20} y1={H * 0.54} x2={W + 20} y2={H * 0.44} stroke="#ffd23f" strokeWidth={18} />
      </svg>
      {/* VS badge */}
      <div
        style={{
          position: "absolute",
          left: W / 2 - 120,
          top: H * 0.49 - 120,
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #ff6b6b, #d1001f)",
          border: "12px solid #1b1b1b",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 110,
          color: "#fff",
          ...outline(10),
          transform: "rotate(-8deg)",
          boxShadow: "0 0 60px rgba(255,40,40,0.9)",
        }}
      >
        VS
      </div>
      <div style={{ position: "absolute", top: 1180, right: 60, fontFamily: EMOJI_FONT, fontSize: 190, transform: "rotate(12deg)" }}>😡</div>
      <div style={{ position: "absolute", top: 640, left: 50, fontFamily: EMOJI_FONT, fontSize: 170, transform: "rotate(-12deg)" }}>🏆</div>
      {/* episode pill */}
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            background: "#ff4fa3",
            color: "#fff",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 76,
            padding: "16px 54px",
            borderRadius: 60,
            border: "9px solid #1b1b1b",
            boxShadow: "0 12px 0 #1b1b1b",
            transform: "rotate(-3deg)",
          }}
        >
          {t.episode} {EPISODE.number}
        </div>
      </div>
      {/* headline */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          left: 50,
          right: 50,
          textAlign: "center",
          fontFamily: `${FONT}, ${EMOJI_FONT}`,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.02,
          color: "#ffd23f",
          ...outline(20),
          textShadow: "0 12px 0 rgba(0,0,0,0.5)",
        }}
      >
        {t.coverLine}
      </div>
    </AbsoluteFill>
  );
};
