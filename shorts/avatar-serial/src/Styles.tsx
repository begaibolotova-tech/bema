import React from "react";
import { AbsoluteFill, Img, staticFile, Still } from "remotion";

/* Style samples: same screenshot, same characters, different packaging. */
const W = 1080;
const H = 1920;
const IMG_W = 2400;
const IMG_H = 1080;
const FONT = "'Inter', 'DejaVu Sans', sans-serif";
const EMOJI = "'Noto Color Emoji'";
const INK = "#1b1b1b";
const stroke = (px: number, c = "#000"): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" });

// crop of the screenshot: focus (fx,fy) placed at center of a box w×h, zoom relative to "box height = image height"
const Crop: React.FC<{ fx: number; fy: number; z: number; w: number; h: number; filter?: string; style?: React.CSSProperties }> = ({ fx, fy, z, w, h, filter, style }) => {
  const scale = (h / IMG_H) * z;
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", ...style }}>
      <Img
        src={staticFile("scene.jpg")}
        style={{ position: "absolute", left: w / 2 - fx * scale, top: h / 2 - fy * scale, width: IMG_W * scale, height: IMG_H * scale, maxWidth: "none", filter }}
      />
    </div>
  );
};

/* 1. Comic book */
const Halftone: React.CSSProperties = { backgroundImage: "radial-gradient(rgba(0,0,0,0.25) 22%, transparent 24%)", backgroundSize: "14px 14px" };
const Comic: React.FC = () => {
  const panel = (fx: number, fy: number, z: number, h: number, cap: string, sfx?: string, rot = 0) => (
    <div style={{ position: "relative", border: `12px solid ${INK}`, background: "#fff", transform: `rotate(${rot}deg)` }}>
      <Crop fx={fx} fy={fy} z={z} w={W - 104} h={h} filter="saturate(1.6) contrast(1.15)" />
      <AbsoluteFill style={Halftone} />
      <div style={{ position: "absolute", top: 14, left: 14, background: "#fff27a", border: `6px solid ${INK}`, padding: "8px 18px", fontFamily: "'Comic Sans MS', " + FONT, fontWeight: 900, fontSize: 42, color: INK }}>{cap}</div>
      {sfx ? (
        <div style={{ position: "absolute", right: 30, bottom: 20, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: "#ff3b3b", ...stroke(12), transform: "rotate(-10deg)" }}>{sfx}</div>
      ) : null}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#ffd23f", padding: 40, gap: 26, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      {panel(1350, 500, 1.6, 560, "Meanwhile, Mila...")}
      {panel(840, 560, 1.7, 560, "He was NOT happy.", "GRRR!", 1)}
      {panel(1650, 560, 1.6, 480, "Then...", "BOOM!", -1)}
    </AbsoluteFill>
  );
};

/* 2. Text-message story */
const Chat: React.FC = () => {
  const msg = (who: "a" | "b", text: string) => (
    <div style={{ alignSelf: who === "a" ? "flex-start" : "flex-end", maxWidth: 760, background: who === "a" ? "#e9e9eb" : "#2f80ff", color: who === "a" ? INK : "#fff", fontFamily: `${FONT}, ${EMOJI}`, fontSize: 48, fontWeight: 600, padding: "22px 32px", borderRadius: 44 }}>
      {text}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Crop fx={1095} fy={560} z={1.0} w={W} h={760} />
      <div style={{ height: 130, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, borderBottom: "2px solid #ddd", fontFamily: FONT, fontWeight: 800, fontSize: 46 }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden" }}>
          <Crop fx={1350} fy={470} z={4} w={80} h={80} />
        </div>
        Mila 🏆
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, padding: "36px 44px" }}>
        {msg("a", "did u see my vlog?? 🤩")}
        {msg("b", "yeah… nice trophy 🙂")}
        {msg("a", "why r u acting weird")}
        {msg("b", "no reason 😏🎆")}
        <div style={{ alignSelf: "flex-end", fontFamily: FONT, fontSize: 30, color: "#888" }}>Read 9:41 PM</div>
      </div>
    </AbsoluteFill>
  );
};

/* 3. Breaking news */
const News: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Crop fx={1250} fy={560} z={1.2} w={W} h={H} />
    <div style={{ position: "absolute", top: 120, left: 60, display: "flex", gap: 14, fontFamily: FONT, fontWeight: 900, fontSize: 44 }}>
      <div style={{ background: "#e10600", color: "#fff", padding: "8px 22px" }}>● LIVE</div>
      <div style={{ background: "rgba(0,0,0,0.7)", color: "#fff", padding: "8px 22px" }}>AVATAR NEWS</div>
    </div>
    <div style={{ position: "absolute", bottom: 300, left: 0, right: 0 }}>
      <div style={{ display: "inline-block", background: "#e10600", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "12px 40px", transform: "skewX(-10deg)", marginLeft: 40 }}>BREAKING NEWS</div>
      <div style={{ background: "#fff", color: INK, fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 900, fontSize: 68, padding: "26px 50px", lineHeight: 1.1 }}>TROPHY STOLEN IN BROAD DAYLIGHT 😱</div>
      <div style={{ background: "#0c2a6b", color: "#fff", fontFamily: FONT, fontWeight: 600, fontSize: 40, padding: "16px 50px", whiteSpace: "nowrap", overflow: "hidden" }}>
        Witnesses say a bunny was seen nearby • Fireworks reported in the park • Mila's vlog hits 1M views •
      </div>
    </div>
  </AbsoluteFill>
);

/* 4. POV meme */
const Pov: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", display: "flex", flexDirection: "column" }}>
    <div style={{ background: "#fff", padding: "180px 60px 50px", fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: INK }}>
      POV: your best friend wins the trophy and you're pretending to be happy 🙂😭
    </div>
    <Crop fx={840} fy={560} z={1.25} w={W} h={1500} />
  </AbsoluteFill>
);

/* 5. Detective / case file */
const Detective: React.FC = () => (
  <AbsoluteFill style={{ background: "#d9c7a3", ...{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0 2px, transparent 2px 6px)" } }}>
    <div style={{ position: "absolute", top: 110, left: 60, fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 64, color: "#3a2a12" }}>CASE #004</div>
    <div style={{ position: "absolute", top: 105, right: 60, border: "8px solid #b3001b", color: "#b3001b", fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: "6px 22px", transform: "rotate(8deg)" }}>TOP SECRET</div>
    {[
      { fx: 845, fy: 405, z: 3, x: 70, y: 300, r: -4, label: "SUSPECT #1: BUNNY" },
      { fx: 840, fy: 560, z: 2, x: 560, y: 620, r: 3, label: "SUSPECT #2" },
      { fx: 1350, fy: 480, z: 2, x: 90, y: 1050, r: 2, label: "VICTIM: MILA" },
    ].map((p, i) => (
      <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: `rotate(${p.r}deg)`, background: "#fff", padding: 18, paddingBottom: 80, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
        <Crop fx={p.fx} fy={p.fy} z={p.z} w={430} h={430} filter="grayscale(1) contrast(1.2)" />
        <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, textAlign: "center", fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 34 }}>{p.label}</div>
        <div style={{ position: "absolute", top: -26, left: "45%", width: 40, height: 40, borderRadius: "50%", background: "#c81d25", boxShadow: "0 4px 6px rgba(0,0,0,0.4)" }} />
      </div>
    ))}
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <path d="M300 300 L780 620 M780 620 L320 1050 M300 300 L320 1050" stroke="#c81d25" strokeWidth={6} fill="none" />
      <ellipse cx={290} cy={520} rx={230} ry={190} stroke="#e10600" strokeWidth={12} fill="none" />
    </svg>
    <div style={{ position: "absolute", bottom: 170, left: 0, right: 0, textAlign: "center", fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 900, fontSize: 84, color: "#fff", ...stroke(14) }}>WHO DID IT? 🕵️</div>
  </AbsoluteFill>
);

/* 6. Anime drama */
const Anime: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Crop fx={845} fy={545} z={2.3} w={W} h={H} filter="contrast(1.25) saturate(1.3)" />
    <AbsoluteFill style={{ background: "repeating-conic-gradient(from 0deg at 50% 45%, rgba(255,255,255,0.85) 0deg 1.2deg, transparent 1.2deg 7deg)", WebkitMaskImage: "radial-gradient(circle at 50% 45%, transparent 32%, black 60%)", maskImage: "radial-gradient(circle at 50% 45%, transparent 32%, black 60%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 40%, rgba(60,0,90,0.8) 100%)" }} />
    <div style={{ position: "absolute", top: 160, right: 70, fontFamily: FONT, fontWeight: 900, fontSize: 260, color: "#fff", ...stroke(18), transform: "rotate(12deg)" }}>!?</div>
    <div style={{ position: "absolute", bottom: 230, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#ffd23f", ...stroke(16), fontStyle: "italic" }}>
      IT WAS… HIM?!
    </div>
  </AbsoluteFill>
);

/* 7. Poll / choose a side */
const Poll: React.FC = () => (
  <AbsoluteFill style={{ background: "#1d1036", fontFamily: FONT }}>
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontWeight: 900, fontSize: 86, color: "#fff", ...stroke(12), lineHeight: 1.1 }}>
      WHO DESERVES
      <br />
      THE TROPHY? 🏆
    </div>
    {[
      { fx: 1350, fy: 500, x: 50, c: "#ff4fa3", name: "MILA", pct: 64 },
      { fx: 840, fy: 560, x: 555, c: "#2f80ff", name: "HIM", pct: 36 },
    ].map((p) => (
      <div key={p.name} style={{ position: "absolute", left: p.x, top: 480, width: 475 }}>
        <div style={{ border: `10px solid ${p.c}`, borderRadius: 40, overflow: "hidden" }}>
          <Crop fx={p.fx} fy={p.fy} z={1.6} w={455} h={760} />
        </div>
        <div style={{ textAlign: "center", fontWeight: 900, fontSize: 80, color: p.c, ...stroke(8, "#fff"), marginTop: 20 }}>{p.name}</div>
        <div style={{ height: 70, background: "rgba(255,255,255,0.15)", borderRadius: 35, marginTop: 20, overflow: "hidden" }}>
          <div style={{ width: `${p.pct}%`, height: "100%", background: p.c, display: "flex", alignItems: "center", paddingLeft: 24, fontWeight: 900, fontSize: 44, color: "#fff" }}>{p.pct}%</div>
        </div>
      </div>
    ))}
    <div style={{ position: "absolute", top: 760, left: W / 2 - 90, width: 180, height: 180, borderRadius: "50%", background: "#ffd23f", border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 80, color: INK }}>VS</div>
    <div style={{ position: "absolute", bottom: 170, left: 0, right: 0, textAlign: "center", fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 900, fontSize: 64, color: "#fff" }}>Comment 1 or 2 👇</div>
  </AbsoluteFill>
);

/* 8. Cozy vlog / soft aesthetic */
const Cozy: React.FC = () => (
  <AbsoluteFill style={{ background: "#fde8ef" }}>
    <div style={{ position: "absolute", top: 230, left: 90, right: 90, borderRadius: 60, overflow: "hidden", border: "14px solid #fff", boxShadow: "0 30px 60px rgba(200,80,130,0.35)" }}>
      <Crop fx={1340} fy={540} z={1.3} w={W - 208} h={1150} filter="saturate(1.1) brightness(1.05)" />
    </div>
    <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: `${FONT}, ${EMOJI}`, fontWeight: 700, fontSize: 56, color: "#c2477f" }}>a day in my life ☁️🎀</div>
    <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", fontFamily: `${FONT}, ${EMOJI}` }}>
      <div style={{ fontWeight: 800, fontSize: 78, color: "#c2477f" }}>won my first trophy 🏆</div>
      <div style={{ fontWeight: 500, fontSize: 46, color: "#d77aa3", marginTop: 16 }}>✨ 10:42 am · forest park ✨</div>
    </div>
    {[["🎀", 70, 1300], ["💗", 930, 210], ["✨", 960, 1350], ["☁️", 60, 160]].map(([e, x, y], i) => (
      <div key={i} style={{ position: "absolute", left: x as number, top: y as number, fontFamily: EMOJI, fontSize: 90 }}>{e}</div>
    ))}
  </AbsoluteFill>
);

export const StyleStills: React.FC = () => (
  <>
    <Still id="StyleComic" component={Comic} width={W} height={H} />
    <Still id="StyleChat" component={Chat} width={W} height={H} />
    <Still id="StyleNews" component={News} width={W} height={H} />
    <Still id="StylePov" component={Pov} width={W} height={H} />
    <Still id="StyleDetective" component={Detective} width={W} height={H} />
    <Still id="StyleAnime" component={Anime} width={W} height={H} />
    <Still id="StylePoll" component={Poll} width={W} height={H} />
    <Still id="StyleCozy" component={Cozy} width={W} height={H} />
  </>
);
