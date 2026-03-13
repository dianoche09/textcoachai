"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { toPng } from "html-to-image";
import JSZip from "jszip";
import COPY_JSON from "./copy.json";

// ─── Constants ───────────────────────────────────────────────────────────────

const IPHONE_W = 1320;
const IPHONE_H = 2868;

// ─── Colors ──────────────────────────────────────────────────────────────────

const C = {
  purple: "#8B5CF6",
  purpleLight: "#A78BFA",
  purpleSoft: "#C4B5FD",
  indigo: "#6366F1",
  cyan: "#06B6D4",
  rose: "#F43F5E",
  amber: "#F59E0B",
  emerald: "#10B981",
  bg1: "#0F0A1A",
  bg2: "#1A1035",
  bg3: "#0D1B2A",
  text: "#F0EEFF",
  text2: "rgba(255,255,255,0.7)",
  text3: "rgba(255,255,255,0.4)",
  glass: "rgba(255,255,255,0.06)",
  glassBorder: "rgba(255,255,255,0.10)",
};

// ─── Types ────────────────────────────────────────────────────────────────────

type Locale = "en";

interface SlideCopy {
  label?: string;
  headline: string;
  sub?: string;
  pills?: string[];
  coming_soon?: string[];
}

const COPY = COPY_JSON as Record<Locale, Record<string, SlideCopy>>;

const LOCALES: { code: Locale; label: string; asc: string }[] = [
  { code: "en", label: "English", asc: "en-US" },
];

const ASC_DEVICE = { iphone: "APP_IPHONE_67" };

// ─── Device Component ─────────────────────────────────────────────────────────

function Device({ src, alt, style }: { src: string; alt: string; style?: React.CSSProperties }) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{ display: "block", ...style }}
      onError={(e) => {
        const img = e.currentTarget;
        const enSrc = img.src.replace(/\/(?!en\/)[a-z]{2}\//, "/en/");
        if (img.src !== enSrc) img.src = enSrc;
      }}
    />
  );
}

// ─── Caption Component ────────────────────────────────────────────────────────

function Caption({
  label,
  headline,
  sub,
  align = "left",
  dark = false,
  W = IPHONE_W,
}: {
  label?: string;
  headline: string;
  sub?: string;
  align?: "left" | "center";
  dark?: boolean;
  W?: number;
}) {
  return (
    <div style={{ textAlign: align }}>
      {label && (
        <div
          style={{
            fontSize: W * 0.028,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: C.purpleLight,
            marginBottom: W * 0.02,
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          fontSize: W * 0.095,
          fontWeight: 800,
          lineHeight: 1.0,
          color: dark ? C.bg1 : C.text,
          whiteSpace: "pre-line",
        }}
      >
        {headline}
      </div>
      {sub && (
        <div
          style={{
            fontSize: W * 0.032,
            fontWeight: 400,
            lineHeight: 1.5,
            color: dark ? "rgba(0,0,0,0.55)" : C.text2,
            marginTop: W * 0.025,
            whiteSpace: "pre-line",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

// ─── Blob decorations ─────────────────────────────────────────────────────────

function Blob({
  x, y, size, color, opacity = 0.18,
}: { x: string; y: string; size: number; color: string; opacity?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        opacity,
        filter: "blur(80px)",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    />
  );
}

// ─── Slide 1: Hero ────────────────────────────────────────────────────────────

function Screenshot1({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-hero"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(ellipse at 60% 30%, #2D1B69 0%, ${C.bg1} 65%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="70%" y="20%" size={700} color={C.purple} opacity={0.22} />
      <Blob x="20%" y="80%" size={500} color={C.indigo} opacity={0.15} />
      <Blob x="85%" y="75%" size={400} color={C.cyan} opacity={0.1} />

      {/* App icon */}
      <div
        style={{
          position: "absolute",
          top: W * 0.18,
          left: W * 0.09,
          width: W * 0.15,
          height: W * 0.15,
          borderRadius: W * 0.035,
          overflow: "hidden",
          boxShadow: `0 0 ${W * 0.04}px rgba(139,92,246,0.5)`,
        }}
      >
        <img src="/app-icon.png" alt="TextCoach" style={{ width: "100%", height: "100%" }} />
      </div>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          top: W * 0.22,
          left: W * 0.09,
          right: W * 0.09,
          paddingTop: W * 0.22,
        }}
      >
        <Caption label={copy.label} headline={copy.headline} sub={copy.sub} W={W} />
      </div>

      {/* Device */}
      <Device
        src={`/framed/iphone/${locale}/home_framed.png`}
        alt="TextCoach home screen"
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%) translateY(8%)",
          width: "84%",
        }}
      />
    </div>
  );
}

// ─── Slide 2: AI Coach ────────────────────────────────────────────────────────

function Screenshot2({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-coach"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `linear-gradient(160deg, #1A0A2E 0%, #0F0A1A 50%, #0A1628 100%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="30%" y="15%" size={600} color={C.purple} opacity={0.2} />
      <Blob x="80%" y="60%" size={500} color={C.indigo} opacity={0.15} />

      {/* Caption top */}
      <div
        style={{
          position: "absolute",
          top: W * 0.18,
          left: W * 0.09,
          right: W * 0.09,
        }}
      >
        <Caption label={copy.label} headline={copy.headline} sub={copy.sub} W={W} />
      </div>

      {/* Tone pills */}
      <div
        style={{
          position: "absolute",
          top: W * 0.72,
          left: W * 0.09,
          right: W * 0.09,
          display: "flex",
          flexWrap: "wrap",
          gap: W * 0.025,
        }}
      >
        {[
          { label: "Confident", color: C.purple },
          { label: "Warm", color: C.rose },
          { label: "Direct", color: C.cyan },
          { label: "Playful", color: C.amber },
        ].map((tone) => (
          <div
            key={tone.label}
            style={{
              padding: `${W * 0.018}px ${W * 0.045}px`,
              borderRadius: W * 0.04,
              background: tone.color + "22",
              border: `1.5px solid ${tone.color}55`,
              fontSize: W * 0.032,
              fontWeight: 600,
              color: tone.color,
            }}
          >
            {tone.label}
          </div>
        ))}
      </div>

      {/* Device */}
      <Device
        src={`/framed/iphone/${locale}/coach_framed.png`}
        alt="AI Coach screen"
        style={{
          position: "absolute",
          bottom: 0,
          right: "-4%",
          width: "80%",
          transform: "translateY(6%)",
        }}
      />
    </div>
  );
}

// ─── Slide 3: Analyzer ────────────────────────────────────────────────────────

function Screenshot3({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-analyze"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `linear-gradient(150deg, #0D0520 0%, ${C.bg1} 40%, #051525 100%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="70%" y="25%" size={550} color={C.cyan} opacity={0.18} />
      <Blob x="20%" y="65%" size={450} color={C.purple} opacity={0.15} />

      {/* Analysis tags */}
      <div
        style={{
          position: "absolute",
          top: W * 0.16,
          left: W * 0.09,
          display: "flex",
          flexDirection: "column",
          gap: W * 0.022,
        }}
      >
        {[
          { label: "Vibe", value: "Nervous energy", color: C.amber },
          { label: "Red flag", value: "Stonewalling", color: C.rose },
          { label: "Green flag", value: "Honest opener", color: C.emerald },
        ].map((tag) => (
          <div
            key={tag.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: W * 0.025,
              background: C.glass,
              border: `1px solid ${C.glassBorder}`,
              borderRadius: W * 0.025,
              padding: `${W * 0.02}px ${W * 0.035}px`,
              width: "fit-content",
            }}
          >
            <div
              style={{
                width: W * 0.018,
                height: W * 0.018,
                borderRadius: "50%",
                background: tag.color,
              }}
            />
            <span style={{ fontSize: W * 0.028, color: C.text3, fontWeight: 500 }}>{tag.label}:</span>
            <span style={{ fontSize: W * 0.028, color: C.text, fontWeight: 600 }}>{tag.value}</span>
          </div>
        ))}
      </div>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          bottom: H * 0.36,
          left: W * 0.09,
          right: W * 0.09,
        }}
      >
        <Caption label={copy.label} headline={copy.headline} sub={copy.sub} W={W} />
      </div>

      {/* Device */}
      <Device
        src={`/framed/iphone/${locale}/analyze_framed.png`}
        alt="Conversation analyzer screen"
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%) translateY(10%)",
          width: "82%",
        }}
      />
    </div>
  );
}

// ─── Slide 4: Practice (contrast slide) ──────────────────────────────────────

function Screenshot4({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-practice"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `linear-gradient(145deg, #3B0764 0%, #1E1B4B 50%, #0F172A 100%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="80%" y="20%" size={600} color={C.purpleSoft} opacity={0.15} />
      <Blob x="10%" y="70%" size={400} color={C.indigo} opacity={0.2} />

      {/* Scenario pills */}
      <div
        style={{
          position: "absolute",
          bottom: H * 0.34,
          left: W * 0.09,
          right: W * 0.09,
          display: "flex",
          flexWrap: "wrap",
          gap: W * 0.02,
        }}
      >
        {["Breakup", "Salary negotiation", "First date", "Confront", "Job interview"].map((s) => (
          <div
            key={s}
            style={{
              padding: `${W * 0.016}px ${W * 0.038}px`,
              borderRadius: W * 0.04,
              background: "rgba(139,92,246,0.12)",
              border: `1px solid rgba(167,139,250,0.3)`,
              fontSize: W * 0.028,
              fontWeight: 600,
              color: C.purpleLight,
            }}
          >
            {s}
          </div>
        ))}
      </div>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          top: W * 0.17,
          left: W * 0.09,
          right: W * 0.09,
        }}
      >
        <Caption label={copy.label} headline={copy.headline} sub={copy.sub} W={W} />
      </div>

      {/* Device */}
      <Device
        src={`/framed/iphone/${locale}/practice_framed.png`}
        alt="Practice mode screen"
        style={{
          position: "absolute",
          bottom: 0,
          right: "-6%",
          width: "82%",
          transform: "translateY(8%)",
        }}
      />
    </div>
  );
}

// ─── Slide 5: Gamification ────────────────────────────────────────────────────

function Screenshot5({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-gamification"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(ellipse at 30% 70%, #1A0A2E 0%, ${C.bg1} 60%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="20%" y="30%" size={500} color={C.amber} opacity={0.12} />
      <Blob x="75%" y="55%" size={500} color={C.purple} opacity={0.18} />

      {/* XP bar */}
      <div
        style={{
          position: "absolute",
          top: W * 0.17,
          left: W * 0.09,
          right: W * 0.09,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: W * 0.015 }}>
          <span style={{ fontSize: W * 0.028, color: C.text3, fontWeight: 500 }}>Level 7</span>
          <span style={{ fontSize: W * 0.028, color: C.purpleLight, fontWeight: 600 }}>2,450 XP</span>
        </div>
        <div
          style={{
            height: W * 0.022,
            borderRadius: W * 0.011,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "62%",
              height: "100%",
              borderRadius: W * 0.011,
              background: `linear-gradient(90deg, ${C.purple}, ${C.cyan})`,
            }}
          />
        </div>
      </div>

      {/* Caption */}
      <div
        style={{
          position: "absolute",
          top: W * 0.32,
          left: W * 0.09,
          right: W * 0.09,
        }}
      >
        <Caption label={copy.label} headline={copy.headline} sub={copy.sub} W={W} />
      </div>

      {/* Badges row */}
      <div
        style={{
          position: "absolute",
          bottom: H * 0.36,
          left: W * 0.09,
          right: W * 0.09,
          display: "flex",
          gap: W * 0.03,
        }}
      >
        {[
          { emoji: "🔥", label: "Streak\nMaster" },
          { emoji: "🧠", label: "Mind\nReader" },
          { emoji: "🎭", label: "Method\nActor" },
        ].map((b) => (
          <div
            key={b.label}
            style={{
              flex: 1,
              background: C.glass,
              border: `1px solid ${C.glassBorder}`,
              borderRadius: W * 0.03,
              padding: `${W * 0.03}px ${W * 0.02}px`,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: W * 0.06 }}>{b.emoji}</div>
            <div
              style={{
                fontSize: W * 0.026,
                fontWeight: 600,
                color: C.text2,
                marginTop: W * 0.01,
                whiteSpace: "pre-line",
                lineHeight: 1.3,
              }}
            >
              {b.label}
            </div>
          </div>
        ))}
      </div>

      {/* Device */}
      <Device
        src={`/framed/iphone/${locale}/profile_framed.png`}
        alt="Profile and gamification screen"
        style={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%) translateY(10%)",
          width: "82%",
        }}
      />
    </div>
  );
}

// ─── Slide 6: More Features ───────────────────────────────────────────────────

function Screenshot6({ locale }: { locale: Locale }) {
  const copy = COPY[locale]["iphone-more"];
  const W = IPHONE_W;
  const H = IPHONE_H;
  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: `linear-gradient(160deg, #1C0A3A 0%, #0F0A1A 45%, #071020 100%)`,
        fontFamily: "inherit",
      }}
    >
      <Blob x="50%" y="35%" size={800} color={C.purple} opacity={0.16} />
      <Blob x="80%" y="75%" size={400} color={C.cyan} opacity={0.12} />

      {/* App icon */}
      <div
        style={{
          position: "absolute",
          top: H * 0.12,
          left: "50%",
          transform: "translateX(-50%)",
          width: W * 0.2,
          height: W * 0.2,
          borderRadius: W * 0.045,
          overflow: "hidden",
          boxShadow: `0 0 ${W * 0.06}px rgba(139,92,246,0.45)`,
        }}
      >
        <img src="/app-icon.png" alt="TextCoach" style={{ width: "100%", height: "100%" }} />
      </div>

      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: H * 0.12 + W * 0.2 + W * 0.06,
          left: W * 0.09,
          right: W * 0.09,
          textAlign: "center",
        }}
      >
        <Caption headline={copy.headline} align="center" W={W} />
      </div>

      {/* Feature pills */}
      <div
        style={{
          position: "absolute",
          top: H * 0.46,
          left: W * 0.09,
          right: W * 0.09,
          display: "flex",
          flexWrap: "wrap",
          gap: W * 0.022,
          justifyContent: "center",
        }}
      >
        {copy.pills?.map((pill) => (
          <div
            key={pill}
            style={{
              padding: `${W * 0.018}px ${W * 0.045}px`,
              borderRadius: W * 0.04,
              background: "rgba(139,92,246,0.14)",
              border: `1.5px solid rgba(167,139,250,0.3)`,
              fontSize: W * 0.032,
              fontWeight: 600,
              color: C.purpleLight,
            }}
          >
            {pill}
          </div>
        ))}
      </div>

      {/* Coming soon */}
      {copy.coming_soon && (
        <div
          style={{
            position: "absolute",
            bottom: H * 0.1,
            left: W * 0.09,
            right: W * 0.09,
          }}
        >
          <div
            style={{
              fontSize: W * 0.025,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: C.text3,
              textAlign: "center",
              marginBottom: W * 0.025,
            }}
          >
            Coming Soon
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: W * 0.018, justifyContent: "center" }}>
            {copy.coming_soon.map((pill) => (
              <div
                key={pill}
                style={{
                  padding: `${W * 0.015}px ${W * 0.035}px`,
                  borderRadius: W * 0.035,
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid rgba(255,255,255,0.08)`,
                  fontSize: W * 0.027,
                  fontWeight: 500,
                  color: C.text3,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screenshots registry ─────────────────────────────────────────────────────

const SCREENSHOTS = [
  { id: "iphone-hero", name: "hero", device: "iphone" as const, Component: Screenshot1 },
  { id: "iphone-coach", name: "coach", device: "iphone" as const, Component: Screenshot2 },
  { id: "iphone-analyze", name: "analyze", device: "iphone" as const, Component: Screenshot3 },
  { id: "iphone-practice", name: "practice", device: "iphone" as const, Component: Screenshot4 },
  { id: "iphone-gamification", name: "gamification", device: "iphone" as const, Component: Screenshot5 },
  { id: "iphone-more", name: "more", device: "iphone" as const, Component: Screenshot6 },
];

// ─── ScreenshotPreview ────────────────────────────────────────────────────────

function ScreenshotPreview({
  index,
  name,
  device,
  locale,
  Component,
  exportRef,
}: {
  index: number;
  name: string;
  device: "iphone";
  locale: Locale;
  Component: React.ComponentType<{ locale: Locale }>;
  exportRef: (el: HTMLDivElement | null) => void;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  const W = IPHONE_W;
  const H = IPHONE_H;

  useEffect(() => {
    if (!previewRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      setScale(width / W);
    });
    ro.observe(previewRef.current);
    return () => ro.disconnect();
  }, [W]);

  const previewH = H * scale;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div
        ref={previewRef}
        style={{
          width: "100%",
          height: previewH,
          overflow: "hidden",
          borderRadius: 12,
          position: "relative",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          cursor: "default",
        }}
      >
        <div
          style={{
            width: W,
            height: H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        >
          <Component locale={locale} />
        </div>
      </div>
      <div style={{ fontSize: 11, color: "#888", textAlign: "center" }}>
        {String(index + 1).padStart(2, "0")} — {name} ({device})
      </div>

      {/* Offscreen export element */}
      <div
        ref={(el) => {
          if (el?.firstElementChild) exportRef(el.firstElementChild as HTMLDivElement);
        }}
        style={{
          position: "absolute",
          left: "-9999px",
          fontFamily: "inherit",
        }}
      >
        <Component locale={locale} />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ScreenshotsPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const [exporting, setExporting] = useState<string | null>(null);
  const exportRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const captureSlide = useCallback(async (index: number) => {
    const el = exportRefs.current.get(index);
    if (!el) return null;
    const W = IPHONE_W;
    const H = IPHONE_H;
    const wrapper = el.parentElement!;
    wrapper.style.left = "0px";
    wrapper.style.opacity = "1";
    wrapper.style.zIndex = "-1";
    const opts = { width: W, height: H, pixelRatio: 1, cacheBust: true };
    await toPng(el, opts);
    const dataUrl = await toPng(el, opts);
    wrapper.style.left = "-9999px";
    wrapper.style.opacity = "";
    wrapper.style.zIndex = "";
    return dataUrl;
  }, []);

  const exportOne = useCallback(async (index: number, name: string, device: "iphone") => {
    setExporting(`${index}`);
    const dataUrl = await captureSlide(index);
    if (!dataUrl) { setExporting(null); return; }
    const a = document.createElement("a");
    const W = IPHONE_W;
    const H = IPHONE_H;
    a.href = dataUrl;
    a.download = `${String(index + 1).padStart(2, "0")}-${device}-${name}-${locale}-${W}x${H}.png`;
    a.click();
    setExporting(null);
  }, [captureSlide, locale]);

  const exportAll = useCallback(async () => {
    setExporting("all");
    const zip = new JSZip();
    const localeEntry = LOCALES.find((l) => l.code === locale)!;
    for (let i = 0; i < SCREENSHOTS.length; i++) {
      const s = SCREENSHOTS[i];
      const dataUrl = await captureSlide(i);
      if (!dataUrl) continue;
      const base64 = dataUrl.split(",")[1];
      const folder = `${localeEntry.asc}/${ASC_DEVICE[s.device]}`;
      const filename = `${String(i + 1).padStart(2, "0")}_${s.name}.png`;
      zip.file(`${folder}/${filename}`, base64, { base64: true });
      await new Promise((r) => setTimeout(r, 300));
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `textcoach-screenshots-${locale}.zip`;
    a.click();
    setExporting(null);
  }, [captureSlide, locale]);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "inherit" }}>
      {/* Toolbar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(10,10,10,0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 16, color: "#A78BFA" }}>TextCoach Screenshots</div>
        <div style={{ flex: 1 }} />
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff",
            borderRadius: 8,
            padding: "6px 12px",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          {LOCALES.sort((a, b) => a.label.localeCompare(b.label)).map((l) => (
            <option key={l.code} value={l.code}>
              {l.label} ({l.code})
            </option>
          ))}
        </select>
        <button
          onClick={exportAll}
          disabled={!!exporting}
          style={{
            background: exporting ? "rgba(139,92,246,0.3)" : "#8B5CF6",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 20px",
            fontSize: 14,
            fontWeight: 600,
            cursor: exporting ? "wait" : "pointer",
          }}
        >
          {exporting === "all" ? "Exporting…" : `Export (${locale.toUpperCase()}) ZIP`}
        </button>
      </div>

      {/* Grid */}
      <div style={{ padding: "32px 24px" }}>
        <h2 style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#666", marginBottom: 20 }}>
          iPhone — {SCREENSHOTS.filter((s) => s.device === "iphone").length} slides
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 24,
          }}
        >
          {SCREENSHOTS.map((s, i) => (
            <div key={s.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <ScreenshotPreview
                index={i}
                name={s.name}
                device={s.device}
                locale={locale}
                Component={s.Component}
                exportRef={(el) => {
                  if (el) exportRefs.current.set(i, el);
                  else exportRefs.current.delete(i);
                }}
              />
              <button
                onClick={() => exportOne(i, s.name, s.device)}
                disabled={!!exporting}
                style={{
                  background: "rgba(139,92,246,0.12)",
                  border: "1px solid rgba(139,92,246,0.3)",
                  color: "#A78BFA",
                  borderRadius: 8,
                  padding: "6px 0",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: exporting ? "wait" : "pointer",
                  width: "100%",
                }}
              >
                {exporting === String(i) ? "Exporting…" : "Export PNG"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
