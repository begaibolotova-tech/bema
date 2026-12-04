import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  Still,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Bubble, Caption, Cliff, Firework, Hud, Music, Sfx } from "./Series";

/* =========================================================
   EPISODE 5 — 3D. Characters cut out of the screenshot and
   placed at different depths; a real perspective camera flies
   through the scene.
   ========================================================= */

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 20 * FPS;
const IMG_W = 2400;
const IMG_H = 1080;
const S = (H / IMG_H) * 1.12; // world pixels per image pixel
const PERSP = 1600;
const FONT = "'Inter', 'DejaVu Sans', sans-serif";
const EMOJI = "'Noto Color Emoji'";
const INK = "#1b1b1b";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

const BOY = { x: 660, y: 300, w: 350, h: 610 };
const GIRL = { x: 1130, y: 320, w: 430, h: 700 };
const BG_Z = -160;
const BG_ORIGIN = [1095, 640];

/* ---------- camera rig ---------- */
// [frame, focusX, focusY, dolly, yaw, pitch]
type CamKey = [number, number, number, number, number, number];
const CAM: CamKey[] = [
  [0, 1095, 520, -1500, 40, 18],
  [80, 1095, 600, 0, -6, 4],
  [95, 1330, 600, 330, -14, 3],
  [210, 1330, 600, 420, -8, 2],
  [228, 850, 600, 360, 16, 3],
  [325, 850, 600, 440, 10, 2],
  [345, 990, 640, -220, -14, 6],
  [445, 990, 640, -120, 14, 6],
  [465, 1095, 600, 260, 0, 2],
  [505, 1095, 600, 330, -4, 0],
  [600, 1095, 620, 180, 6, 4],
];
const camAt = (f: number) => {
  let i = 0;
  while (i < CAM.length - 2 && f > CAM[i + 1][0]) i++;
  const a = CAM[i];
  const b = CAM[i + 1];
  const t = interpolate(f, [a[0], b[0]], [0, 1], { ...clamp, easing: ease });
  const m = (j: number) => a[j] + (b[j] - a[j]) * t;
  return { fx: m(1), fy: m(2), dolly: m(3), yaw: m(4), pitch: m(5) };
};

/* ---------- character acting ---------- */
const hop = (f: number, from: number, to: number, period: number, height: number) =>
  f < from || f > to ? 0 : -Math.abs(Math.sin(((f - from) / period) * Math.PI)) * height;

const girlPose = (f: number) => {
  let y = hop(f, 100, 200, 14, 70); // angry hops
  y += hop(f, 465, 520, 16, 120); // joy jumps
  const squash = y === 0 && ((f >= 100 && f <= 200) || (f >= 465 && f <= 520)) ? 0.92 : 1;
  const lean = f >= 100 && f <= 200 ? Math.sin(f / 5) * 4 : 0;
  return { x: 0, y, rot: lean, sx: 1, squash };
};

const boyPose = (f: number) => {
  let x = 0;
  let y = 0;
  let sx = 1;
  let rot = 0;
  if (f >= 232 && f < 330) {
    x = (random(`bx${f}`) - 0.5) * 14; // shaking in panic
    y = hop(f, 290, 330, 10, 40);
  }
  if (f >= 345 && f < 450) {
    // runs left and right in panic
    const p = (f - 345) / 105;
    x = Math.sin(p * Math.PI * 3) * 120;
    const dir = Math.cos(p * Math.PI * 3);
    sx = dir >= 0 ? 1 : -1;
    y = hop(f, 345, 450, 6, 30);
    rot = dir * 6;
  }
  if (f >= 465 && f <= 520) y = hop(f, 470, 520, 16, 110);
  return { x, y, rot, sx, squash: 1 };
};

/* ---------- pieces ---------- */
const Cutout: React.FC<{ src: string; box: typeof BOY; z: number; pose: ReturnType<typeof boyPose> }> = ({ src, box, z, pose }) => {
  const w = box.w * S;
  const h = box.h * S;
  const shadowScale = 1 + pose.y / 300;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: box.x * S + w * 0.15 + pose.x,
          top: (box.y + box.h) * S - 50,
          width: w * 0.7,
          height: 70,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.35)",
          filter: "blur(10px)",
          transform: `translateZ(${z - 1}px) scale(${shadowScale})`,
        }}
      />
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          left: box.x * S,
          top: box.y * S,
          width: w,
          height: h,
          transformOrigin: "50% 100%",
          transform: `translate3d(${pose.x}px, ${pose.y}px, ${z}px) rotate(${pose.rot}deg) scale(${pose.sx}, ${pose.squash})`,
          filter: "drop-shadow(0 0 2px rgba(0,0,0,0.4))",
        }}
      />
    </>
  );
};

const Dust: React.FC<{ boyX: number; from: number; to: number }> = ({ boyX, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => {
        const born = from + i * 17 + (f - from - ((f - from) % 17));
        const t = ((f - from + i * 5) % 17) / 17;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (BOY.x + BOY.w / 2) * S + boyX - 40 + (random(`d${born}${i}`) - 0.5) * 140,
              top: (BOY.y + BOY.h) * S - 90 - t * 60,
              fontFamily: EMOJI,
              fontSize: 70 + t * 50,
              opacity: 1 - t,
              transform: "translateZ(20px)",
            }}
          >
            💨
          </div>
        );
      })}
    </>
  );
};

const Floaters: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 40 }).map((_, i) => {
        const z = -120 + random(`z${i}`) * 700;
        const x = random(`x${i}`) * IMG_W * S;
        const y = ((random(`y${i}`) * IMG_H * S - f * (1 + random(`s${i}`) * 2)) % (IMG_H * S) + IMG_H * S) % (IMG_H * S);
        const size = 6 + random(`r${i}`) * 14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: i % 3 === 0 ? "#ffd23f" : "#fff",
              opacity: 0.75,
              boxShadow: "0 0 14px rgba(255,240,180,0.9)",
              transform: `translateZ(${z}px)`,
            }}
          />
        );
      })}
    </>
  );
};

// extruded 3D object: stacked copies give real thickness when rotated
const Extrude: React.FC<{ children: React.ReactNode; depth: number; layers?: number; style?: React.CSSProperties }> = ({ children, depth, layers = 14, style }) => (
  <div style={{ position: "relative", transformStyle: "preserve-3d", ...style }}>
    {Array.from({ length: layers }).map((_, i) => {
      const last = i === layers - 1;
      return (
        <div
          key={i}
          style={{
            position: i === 0 ? "relative" : "absolute",
            inset: 0,
            transform: `translateZ(${(i / (layers - 1)) * depth - depth / 2}px)`,
            filter: last ? undefined : `brightness(${0.45 + (i / layers) * 0.35})`,
          }}
        >
          {children}
        </div>
      );
    })}
  </div>
);

const Title3D: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 30, fps, config: { damping: 12 } });
  const out = Math.min(interpolate(f, [80, 92], [1, 0], clamp), interpolate(f, [26, 34], [0, 1], clamp));
  if (f > 92) return null;
  return (
    <AbsoluteFill style={{ perspective: 1200, alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `rotateX(${(1 - s) * -90 + Math.sin(f / 12) * 8}deg) rotateY(${Math.sin(f / 15) * 18}deg) scale(${0.6 + s * 0.4})`, transformStyle: "preserve-3d" }}>
        <Extrude depth={60}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: "#ff4fa3", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", textAlign: "center", lineHeight: 1 }}>
            EPISODE
            <br />
            <span style={{ fontSize: 300, color: "#ffd23f" }}>5</span>
          </div>
        </Extrude>
        <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill", marginTop: 20, transform: "translateZ(40px)" }}>
          ✦ 3D ✦
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Trophy3D: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < 455 || f > 512) return null;
  const s = spring({ frame: f - 455, fps, config: { damping: 9 } });
  const spin = (f - 455) * 14;
  return (
    <AbsoluteFill style={{ perspective: 1000, alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: "repeating-conic-gradient(from 0deg, rgba(255,226,120,0.55) 0deg 8deg, transparent 8deg 22deg)",
          transform: `rotate(${f * 2}deg) scale(${s * 1.4})`,
          WebkitMaskImage: "radial-gradient(circle, black 30%, transparent 70%)",
        }}
      />
      <div style={{ transform: `translateY(-80px) rotateY(${spin}deg) scale(${s})`, transformStyle: "preserve-3d" }}>
        <Extrude depth={70} layers={18}>
          <div style={{ fontFamily: EMOJI, fontSize: 420, lineHeight: 1 }}>🏆</div>
        </Extrude>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- main ---------- */
const World: React.FC = () => {
  const f = useCurrentFrame();
  const c = camAt(f);
  const g = girlPose(f);
  const b = boyPose(f);
  const bgK = (PERSP - BG_Z) / PERSP;
  const blur = interpolate(c.dolly, [-1500, 0, 450], [0, 2, 5], clamp);
  return (
    <AbsoluteFill style={{ perspective: PERSP, overflow: "hidden", background: "linear-gradient(#f6a39b 0%, #f6b3a5 45%, #8fd16a 60%, #6fbf4f 100%)" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${c.dolly}px) rotateX(${-c.pitch}deg) rotateY(${c.yaw}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: W / 2 - c.fx * S,
            top: H / 2 - c.fy * S,
            width: IMG_W * S,
            height: IMG_H * S,
            transformStyle: "preserve-3d",
          }}
        >
          {/* far backdrop to hide edges */}
          <Img
            src={staticFile("bg.jpg")}
            style={{ position: "absolute", left: -IMG_W * S * 0.5, top: -IMG_H * S * 0.5, width: IMG_W * S * 2, height: IMG_H * S * 2, transform: "translateZ(-900px)", filter: "blur(18px)" }}
          />
          {/* background plate */}
          <Img
            src={staticFile("bg.jpg")}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: IMG_W * S,
              height: IMG_H * S,
              transformOrigin: `${BG_ORIGIN[0] * S}px ${BG_ORIGIN[1] * S}px`,
              transform: `translateZ(${BG_Z}px) scale(${bgK})`,
              filter: `blur(${blur}px)`,
            }}
          />
          {/* fireworks deep in the scene */}
          <div style={{ position: "absolute", left: 0, top: 0, transform: "translateZ(-120px)" }}>
            {[[470, 900, 60, 0], [486, 1700, 0, 1], [500, 1250, -40, 2], [514, 2100, 80, 3]].map(([at, x, y, ci]) => (
              <Firework key={at} at={at} x={x} y={y + 200} color={["#ff4fa3", "#ffd23f", "#7df9ff", "#9bff6a"][ci]} seed={`w${at}`} />
            ))}
          </div>
          <Cutout src="boy.png" box={BOY} z={0} pose={b} />
          <Dust boyX={b.x} from={345} to={450} />
          <Cutout src="girl.png" box={GIRL} z={70} pose={g} />
          <Floaters />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Ep5: React.FC = () => (
  <AbsoluteFill>
    <World />
    <Title3D />
    <Bubble text="Bunny! Give it BACK! 😤" at={100} out={205} />
    <Bubble text="Wait… the bunny is on MY head?! 😳" at={234} out={325} color="#e1ecff" />
    <Caption text="AAAAH! 🏃💨" at={348} out={448} top={1400} size={120} color="#ffd23f" />
    <Trophy3D />
    <Caption text="FOUND IT! 🎉" at={462} out={512} top={1380} size={130} color="#ffd23f" />
    <Cliff at={515} line="BUT WHO HID IT THERE? 👀" ep={5} />
    <Hud ep={5} />
    <Music />
    <Sfx at={0} f="whoosh" />
    <Sfx at={30} f="boom" v={0.5} />
    <Sfx at={60} f="sparkle" v={0.6} />
    <Sfx at={88} f="whoosh" />
    <Sfx at={100} f="pop" />
    {[114, 128, 142, 156, 170, 184].map((a) => (
      <Sfx key={a} at={a} f="tick" v={0.5} />
    ))}
    <Sfx at={222} f="whoosh" />
    <Sfx at={234} f="pop" />
    <Sfx at={290} f="sting" v={0.7} />
    <Sfx at={340} f="whoosh" />
    {[350, 370, 390, 410, 430].map((a) => (
      <Sfx key={a} at={a} f="whoosh" v={0.45} />
    ))}
    <Sfx at={455} f="ding" />
    <Sfx at={458} f="sparkle" />
    {[470, 486, 500, 514].map((a) => (
      <React.Fragment key={a}>
        <Sfx at={a} f="whistle" v={0.4} />
        <Sfx at={a + 14} f="crackle" v={0.5} />
      </React.Fragment>
    ))}
    <Sfx at={520} f="pop" />
    <Sfx at={560} f="sparkle" v={0.7} />
  </AbsoluteFill>
);

/* ---------- cover ---------- */
const Cover5: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #6a2bd1 0%, #1d0b3d 70%)", perspective: 1400 }}>
    <AbsoluteFill style={{ background: "repeating-conic-gradient(from 0deg at 50% 42%, rgba(255,255,255,0.10) 0deg 6deg, transparent 6deg 18deg)" }} />
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: "rotateY(-14deg) rotateX(6deg)" }}>
      <Img src={staticFile("boy.png")} style={{ position: "absolute", left: -40, top: 470, width: 350 * 1.75, height: 610 * 1.75, transform: "translateZ(-60px) rotate(-6deg)" }} />
      <Img src={staticFile("girl.png")} style={{ position: "absolute", left: 420, top: 560, width: 430 * 1.75, height: 700 * 1.75, transform: "translateZ(120px) rotate(5deg)" }} />
    </div>
    <div style={{ position: "absolute", left: 300, top: 360, transform: "rotateY(25deg) rotateZ(-10deg)", transformStyle: "preserve-3d" }}>
      <Extrude depth={60} layers={16}>
        <div style={{ fontFamily: EMOJI, fontSize: 300, lineHeight: 1 }}>🏆</div>
      </Extrude>
    </div>
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#ff4fa3", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: "16px 54px", borderRadius: 60, border: `9px solid ${INK}`, boxShadow: `0 12px 0 ${INK}`, transform: "rotate(-3deg)" }}>EPISODE 5 · 3D</div>
    </div>
    <div style={{ position: "absolute", bottom: 80, left: 40, right: 40, textAlign: "center", fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: "#ffd23f", WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>
      WE FOUND THE TROPHY! 🎉
    </div>
  </AbsoluteFill>
);

export const Ep3DCompositions: React.FC = () => (
  <>
    <Composition id="Ep5EN3D" component={Ep5} durationInFrames={DUR} fps={FPS} width={W} height={H} />
    <Still id="Cover5EN" component={Cover5} width={W} height={H} />
  </>
);
