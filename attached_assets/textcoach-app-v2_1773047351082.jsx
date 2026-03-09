import { useState, useEffect, useRef, useCallback } from "react";
import {
  Heart, DollarSign, Shield, Coffee, AlertTriangle, Mail,
  PenLine, ClipboardList, MessageCircle, User, ArrowRight,
  Zap, Flame, Star, Sparkles, Copy, Check, BookOpen,
  Target, ThumbsUp, Send, X, ChevronLeft, Trophy
} from "lucide-react";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
:root { --font: 'Plus Jakarta Sans', -apple-system, sans-serif; }
* { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
body { background:#0F0A1A; overflow:hidden; }
::selection { background:rgba(120,119,198,0.3); }
textarea, input { font-family:var(--font); }
textarea:focus, input:focus { outline:none; }
textarea::placeholder, input::placeholder { color:rgba(255,255,255,0.25); }
::-webkit-scrollbar { width:0; }
@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
@keyframes breathe { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:0.8;transform:scale(1.05)} }
@keyframes glassReveal { from{opacity:0;transform:translateY(20px) scale(0.95)} to{opacity:1;transform:translateY(0) scale(1)} }
@keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
@keyframes specularHighlight { 0%,100%{opacity:0.3;transform:translateX(-100%) rotate(35deg)} 50%{opacity:0.6;transform:translateX(100%) rotate(35deg)} }
@keyframes dotPulse { 0%,100%{opacity:0.4;transform:scale(0.8)} 50%{opacity:1;transform:scale(1.2)} }
@keyframes shimmerPro { 0%{background-position:-200% center} 100%{background-position:200% center} }
`;

function injectCSS() {
  if (typeof document !== "undefined" && !document.getElementById("tc9")) {
    const s = document.createElement("style"); s.id = "tc9"; s.textContent = CSS;
    document.head.appendChild(s);
  }
}

async function callAI(sys, usr) {
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1024, system: sys, messages: [{ role: "user", content: usr }] }),
    });
    const d = await r.json();
    return d.content?.map((b) => (b.type === "text" ? b.text : "")).join("") || null;
  } catch { return null; }
}

// ── Shared Components ──

function GlassCard({ children, style, onClick, glow, delay = 0 }) {
  const [h, setH] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        background: "rgba(255,255,255,0.06)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.10)", borderRadius: 24, padding: 20,
        position: "relative", overflow: "hidden",
        transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
        transform: h && onClick ? "translateY(-3px) scale(1.01)" : "none",
        boxShadow: h && onClick
          ? `0 16px 48px rgba(0,0,0,0.3), ${glow || "0 0 30px rgba(139,92,246,0.15)"}, inset 0 1px 0 rgba(255,255,255,0.1)`
          : "0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.08)",
        cursor: onClick ? "pointer" : "default",
        animation: `glassReveal 0.6s ${delay}s cubic-bezier(0.22,1,0.36,1) both`,
        ...style,
      }}>
      <div style={{ position: "absolute", top: 0, left: "-50%", width: "200%", height: "100%", background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 55%, transparent 60%)", animation: "specularHighlight 6s ease-in-out infinite", pointerEvents: "none" }} />
      {children}
    </div>
  );
}

function Anim({ children, delay = 0, style }) {
  return <div style={{ animation: `fadeUp 0.5s ${delay}s cubic-bezier(0.22,1,0.36,1) both`, ...style }}>{children}</div>;
}

function GlassButton({ children, onClick, disabled, color = "rgba(139,92,246,0.8)", style }) {
  const [p, setP] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onPointerDown={() => !disabled && setP(true)} onPointerUp={() => setP(false)} onPointerLeave={() => setP(false)}
      style={{
        width: "100%", padding: "16px 0", border: "none", borderRadius: 16,
        background: disabled ? "rgba(255,255,255,0.05)" : color, backdropFilter: "blur(20px)",
        color: disabled ? "rgba(255,255,255,0.2)" : "#fff",
        fontSize: 15, fontWeight: 700, fontFamily: "var(--font)", cursor: disabled ? "default" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        boxShadow: disabled ? "none" : `0 4px 24px ${color}60, inset 0 1px 0 rgba(255,255,255,0.15)`,
        transform: p && !disabled ? "scale(0.97)" : "scale(1)", transition: "all 0.15s ease",
        position: "relative", overflow: "hidden", ...style,
      }}>
      {!disabled && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "50%", background: "linear-gradient(to bottom, rgba(255,255,255,0.15), transparent)", borderRadius: "16px 16px 0 0", pointerEvents: "none" }} />}
      {children}
    </button>
  );
}

function IconGlass({ icon: Ic, color = "#8B5CF6", size = 42, glow }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.32, background: `${color}18`, backdropFilter: "blur(12px)", border: `1px solid ${color}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: glow ? `0 0 20px ${color}20` : "none" }}>
      <Ic size={size * 0.45} color={color} strokeWidth={2} />
    </div>
  );
}

function LoadDots() {
  return <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(255,255,255,0.6)", animation: `dotPulse 1s ${i * 0.2}s ease-in-out infinite` }} />)}</div>;
}

// ── Pro Banner ──
function ProBanner({ compact }) {
  return (
    <div onClick={() => alert("Pro subscription would open here")} style={{
      padding: compact ? "10px 14px" : "14px 18px", borderRadius: 18, cursor: "pointer",
      background: "linear-gradient(135deg, rgba(139,92,246,0.25), rgba(99,102,241,0.15), rgba(6,182,212,0.1))",
      border: "1px solid rgba(139,92,246,0.25)",
      display: "flex", alignItems: "center", gap: 12,
      position: "relative", overflow: "hidden",
      animation: "glassReveal 0.5s 0.2s cubic-bezier(0.22,1,0.36,1) both",
    }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)", backgroundSize: "200% 100%", animation: "shimmerPro 3s infinite", pointerEvents: "none" }} />
      <div style={{ width: compact ? 32 : 38, height: compact ? 32 : 38, borderRadius: 12, background: "linear-gradient(135deg, #A78BFA, #6366F1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(139,92,246,0.3)" }}>
        <Star size={compact ? 16 : 18} color="#fff" strokeWidth={2} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: compact ? 13 : 14, fontWeight: 700, color: "#E0DDFF" }}>Upgrade to Pro</div>
        <div style={{ fontSize: compact ? 10 : 11, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>
          {compact ? "Unlimited coaching" : "Unlimited coaching, analysis & practice"}
        </div>
      </div>
      <div style={{ padding: "6px 14px", borderRadius: 10, background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, fontWeight: 700, color: "#C4B5FD", flexShrink: 0 }}>
        $6.99/wk
      </div>
    </div>
  );
}

// ── Logo ──
function Logo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="44" y2="44"><stop offset="0" stopColor="#A78BFA" /><stop offset="0.5" stopColor="#7C3AED" /><stop offset="1" stopColor="#4F46E5" /></linearGradient>
        <linearGradient id="lg2" x1="10" y1="8" x2="34" y2="32"><stop offset="0" stopColor="rgba(255,255,255,0.95)" /><stop offset="1" stopColor="rgba(255,255,255,0.75)" /></linearGradient>
        <filter id="logoGlow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect x="2" y="2" width="40" height="40" rx="14" fill="url(#lg1)" filter="url(#logoGlow)" />
      <rect x="3" y="3" width="38" height="38" rx="13" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" />
      <rect x="3" y="3" width="38" height="19" rx="13" fill="rgba(255,255,255,0.08)" />
      <path d="M11 15C11 12.79 12.79 11 15 11H29C31.21 11 33 12.79 33 15V23C33 25.21 31.21 27 29 27H23L18 32V27H15C12.79 27 11 25.21 11 23V15Z" fill="url(#lg2)" />
      <path d="M16 17H28" stroke="#6D28D9" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 21H24" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      <circle cx="35" cy="9" r="2.5" fill="rgba(255,255,255,0.7)" /><circle cx="35" cy="9" r="1" fill="#fff" />
    </svg>
  );
}

// ── Data ──
const SITUATIONS = [
  { id: "ex", icon: Heart, label: "My Ex", sub: "Navigate the minefield", color: "#F43F5E",
    examples: ["I want to text my ex after 3 months of no contact", "My ex texted me 'I miss you' at 2am", "I need closure but don't want to seem desperate", "My ex is dating someone new and I want to reach out"] },
  { id: "raise", icon: DollarSign, label: "Get a Raise", sub: "Know your worth", color: "#F59E0B",
    examples: ["I've been at my job 2 years with no raise", "My coworker doing the same job makes more than me", "I got a competing offer and want to leverage it", "My boss said 'not in the budget' — what now?"] },
  { id: "boundary", icon: Shield, label: "Boundaries", sub: "Protect your peace", color: "#8B5CF6",
    examples: ["My friend keeps borrowing money and not paying back", "My parents are too involved in my personal life", "A coworker keeps dumping their work on me", "Someone keeps crossing a line I've already set"] },
  { id: "date", icon: Coffee, label: "Ask Out", sub: "Shoot your shot", color: "#10B981",
    examples: ["I like someone at work but don't want to make it weird", "We've been texting for weeks but nobody makes a move", "I want to ask out the barista who's always nice to me", "They said 'we should hang out' — how do I pin it down?"] },
  { id: "confront", icon: AlertTriangle, label: "Confront", sub: "Say what's needed", color: "#EF4444",
    examples: ["My friend has been talking behind my back", "My roommate keeps eating my food", "Someone owes me money and keeps avoiding it", "A friend cancelled on me for the 5th time"] },
  { id: "reply", icon: Mail, label: "Tough Reply", sub: "Handle with care", color: "#0EA5E9",
    examples: ["My boss sent me a passive-aggressive email", "A client is being unreasonable and rude", "Someone criticized me publicly and I need to respond", "I got bad feedback and need to reply professionally"] },
];

const TONES = [
  { label: "Confident", icon: Zap, color: "#10B981" },
  { label: "Empathetic", icon: Heart, color: "#0EA5E9" },
  { label: "Witty", icon: Sparkles, color: "#F59E0B" },
  { label: "Assertive", icon: Flame, color: "#F43F5E" },
];

const SCENES = [
  { icon: DollarSign, label: "Salary Talk", prompt: "my boss during a salary negotiation.", color: "#F59E0B" },
  { icon: Heart, label: "Breakup", prompt: "my partner. I need to end things kindly.", color: "#F43F5E" },
  { icon: Shield, label: "Roommate", prompt: "my roommate about messy habits.", color: "#8B5CF6" },
  { icon: Coffee, label: "First Date", prompt: "someone on a first date.", color: "#10B981" },
  { icon: BookOpen, label: "Interview", prompt: "a hiring manager for my dream job.", color: "#0EA5E9" },
];

const CHALLS = [
  { id: 1, title: "Compliment a stranger", xp: 50, icon: Star, color: "#F59E0B" },
  { id: 2, title: "Say no without apologizing", xp: 75, icon: Shield, color: "#8B5CF6" },
  { id: 3, title: "Start a new conversation", xp: 100, icon: MessageCircle, color: "#10B981" },
  { id: 4, title: "Send that avoided text", xp: 80, icon: Send, color: "#0EA5E9" },
];

const BADGES_D = [
  { id: "first", icon: PenLine, name: "First Script", color: "#8B5CF6" },
  { id: "analyze", icon: ClipboardList, name: "Mind Reader", color: "#0EA5E9" },
  { id: "actor", icon: Trophy, name: "Method Actor", color: "#F59E0B" },
  { id: "fire", icon: Flame, name: "Streak Master", color: "#F43F5E" },
  { id: "fly", icon: Sparkles, name: "Butterfly", color: "#A78BFA" },
  { id: "star", icon: Star, name: "Rising Star", color: "#10B981" },
];

const TAB_ITEMS = [
  { id: "home", icon: Sparkles, label: "Home" },
  { id: "analyze", icon: ClipboardList, label: "Analyze" },
  { id: "practice", icon: MessageCircle, label: "Practice" },
  { id: "profile", icon: User, label: "Profile" },
];

// ════════════════════════
//  MAIN APP
// ════════════════════════
export default function TextCoach() {
  useEffect(() => { injectCSS(); }, []);
  const [screen, setScreen] = useState("intro");
  const [subScreen, setSubScreen] = useState(null); // for coach detail
  const [xp, setXp] = useState(120);
  const [level, setLevel] = useState(2);
  const [streak] = useState(3);
  const [badges, setBadges] = useState(BADGES_D.map((b) => ({ ...b, unlocked: false })));
  const [challs, setChalls] = useState(CHALLS.map((c) => ({ ...c, done: false })));
  const [selSit, setSelSit] = useState(null);
  const [cUsed, setCUsed] = useState(0);
  const [aUsed, setAUsed] = useState(0);

  const addXp = useCallback((n) => setXp((p) => { const x = p + n; setLevel(Math.floor(x / 200) + 1); return x; }), []);
  const unlock = useCallback((id) => setBadges((p) => p.map((b) => (b.id === id ? { ...b, unlocked: true } : b))), []);

  const activeTab = screen === "coach" ? "home" : screen === "intro" ? null : screen;

  if (screen === "intro") return <IntroScreen onDone={() => setScreen("home")} />;

  const pct = ((xp % 200) / 200) * 100;

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", height: "100vh", background: "linear-gradient(145deg, #0F0A1A 0%, #1A1035 40%, #0D1B2A 100%)", display: "flex", flexDirection: "column", fontFamily: "var(--font)", color: "#fff", position: "relative", overflow: "hidden" }}>
      {/* Orbs */}
      <div style={{ position: "absolute", top: -100, left: -80, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.12), transparent 70%)", animation: "breathe 8s ease-in-out infinite", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: 60, right: -100, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(14,165,233,0.08), transparent 70%)", animation: "breathe 10s 3s ease-in-out infinite", pointerEvents: "none" }} />
      {/* Noise */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1, opacity: 0.015, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Header */}
      <div style={{ padding: "14px 20px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }} onClick={() => { setScreen("home"); setSelSit(null); }}>
          <Logo size={38} />
          <div style={{ lineHeight: 1.1 }}>
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.03em", display: "block", background: "linear-gradient(135deg, #C4B5FD, #818CF8, #06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>TextCoach</span>
            <span style={{ fontSize: 8.5, fontWeight: 600, color: "rgba(255,255,255,0.2)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginTop: 1 }}>AI Texting Coach</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 12px", borderRadius: 20, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", backdropFilter: "blur(12px)", fontSize: 12, fontWeight: 700, color: "#F59E0B" }}>
            <Flame size={13} /> {streak}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 12px", borderRadius: 20, background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", backdropFilter: "blur(12px)", fontSize: 12, fontWeight: 700, color: "#A78BFA" }}>
            <Zap size={13} /> {xp}
          </div>
        </div>
      </div>

      {/* XP Bar */}
      <div style={{ margin: "0 20px 4px", height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden", flexShrink: 0 }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 2, background: "linear-gradient(90deg, #8B5CF6, #06B6D4)", boxShadow: "0 0 12px rgba(139,92,246,0.4)", transition: "width 0.6s cubic-bezier(0.22,1,0.36,1)" }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: screen === "home" ? "hidden" : "auto", zIndex: 5, paddingBottom: 72 }}>
        {screen === "home" && <HomeScreen onSelect={(s) => { setSelSit(s); setScreen("coach"); }} />}
        {screen === "coach" && <CoachScreen sit={selSit} addXp={addXp} unlock={unlock} usage={cUsed} onUse={() => setCUsed((p) => p + 1)} goBack={() => setScreen("home")} />}
        {screen === "analyze" && <AnalyzeScreen addXp={addXp} unlock={unlock} usage={aUsed} onUse={() => setAUsed((p) => p + 1)} />}
        {screen === "practice" && <PracticeScreen addXp={addXp} unlock={unlock} />}
        {screen === "profile" && <ProfileScreen xp={xp} level={level} streak={streak} badges={badges} challs={challs} setChalls={setChalls} addXp={addXp} />}
      </div>

      {/* ── TAB BAR ── */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20, padding: "0 16px 16px", background: "linear-gradient(to top, rgba(15,10,26,0.95) 40%, transparent)" }}>
        <div style={{
          display: "flex", justifyContent: "space-around", alignItems: "center",
          background: "rgba(20,16,36,0.85)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)",
          border: "1px solid rgba(255,255,255,0.08)", borderRadius: 22, padding: "6px 4px",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}>
          {TAB_ITEMS.map((t) => {
            const active = activeTab === t.id;
            const Ic = t.icon;
            return (
              <button key={t.id} onClick={() => { setScreen(t.id); setSelSit(null); }} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                background: active ? "rgba(139,92,246,0.15)" : "transparent",
                border: "none", borderRadius: 16, padding: "8px 18px", cursor: "pointer",
                transition: "all 0.25s cubic-bezier(0.22,1,0.36,1)", minWidth: 64,
              }}>
                <Ic size={20} color={active ? "#A78BFA" : "rgba(255,255,255,0.25)"} strokeWidth={active ? 2.2 : 1.5} />
                <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? "#A78BFA" : "rgba(255,255,255,0.25)", letterSpacing: "0.02em" }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════
//  INTRO
// ════════════════════════
function IntroScreen({ onDone }) {
  const [s, setS] = useState(0);
  const slides = [
    { icon: MessageCircle, title: "Meet TextCoach", sub: "Your AI coach for every text, conversation, and awkward situation.", color: "#8B5CF6" },
    { icon: Target, title: "Pick a Situation", sub: "Choose from real scenarios or describe your own. Get coached instantly.", color: "#10B981" },
    { icon: BookOpen, title: "Learn Why", sub: "Every script explains the psychology. You understand, not just copy.", color: "#0EA5E9" },
    { icon: Zap, title: "Level Up", sub: "Daily challenges, XP, streaks. Become a better communicator every day.", color: "#F59E0B" },
  ];
  const c = slides[s]; const Ic = c.icon;

  return (
    <div style={{ height: "100vh", maxWidth: 430, margin: "0 auto", background: "linear-gradient(145deg, #0F0A1A 0%, #1A1035 50%, #0D1B2A 100%)", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 32, position: "relative", overflow: "hidden", fontFamily: "var(--font)", color: "#fff" }}>
      <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle, ${c.color}15, transparent 70%)`, pointerEvents: "none", transition: "all 1s ease" }} />
      <div key={s} style={{ textAlign: "center", position: "relative", zIndex: 1, animation: "fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both" }}>
        <div style={{ width: 100, height: 100, borderRadius: 32, margin: "0 auto 32px", background: "rgba(255,255,255,0.06)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 32px rgba(0,0,0,0.3), 0 0 40px ${c.color}15, inset 0 1px 0 rgba(255,255,255,0.1)`, animation: "float 4s ease-in-out infinite" }}>
          <Ic size={44} color={c.color} strokeWidth={1.5} />
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 12, color: "#F0EEFF" }}>{c.title}</h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: "rgba(255,255,255,0.5)", fontWeight: 400, maxWidth: 280, margin: "0 auto" }}>{c.sub}</p>
      </div>
      <div style={{ position: "absolute", bottom: 50, left: 0, right: 0, padding: "0 32px", zIndex: 2 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24 }}>
          {slides.map((_, i) => <div key={i} style={{ width: i === s ? 28 : 8, height: 8, borderRadius: 4, background: i === s ? c.color : "rgba(255,255,255,0.12)", boxShadow: i === s ? `0 0 12px ${c.color}50` : "none", transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)" }} />)}
        </div>
        <GlassButton onClick={() => (s < slides.length - 1 ? setS(s + 1) : onDone())}>{s < slides.length - 1 ? "Continue" : "Get Started"} <ArrowRight size={16} /></GlassButton>
      </div>
    </div>
  );
}

// ════════════════════════
//  HOME — With Examples
// ════════════════════════
function HomeScreen({ onSelect }) {
  const [expanded, setExpanded] = useState(null);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "10px 18px 8px" }}>
      <Anim>
        <div style={{ marginBottom: 10 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em", color: "#F0EEFF", lineHeight: 1.15 }}>
            What's the <span style={{ background: "linear-gradient(135deg, #A78BFA, #06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>situation?</span>
          </h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", fontWeight: 400, marginTop: 3 }}>Pick a scenario or describe your own</p>
        </div>
      </Anim>

      {/* Scrollable situation list */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", gap: 8, paddingBottom: 8 }}>
        {SITUATIONS.map((sit, i) => {
          const Ic = sit.icon;
          const isOpen = expanded === sit.id;

          return (
            <Anim key={sit.id} delay={0.04 + i * 0.05}>
              <GlassCard delay={0} style={{
                padding: 0, overflow: "hidden",
                background: `linear-gradient(160deg, rgba(255,255,255,0.07), ${sit.color}06)`,
                borderBottom: `2px solid ${sit.color}25`,
              }}>
                {/* Main row — tap to expand */}
                <div onClick={() => setExpanded(isOpen ? null : sit.id)} style={{
                  display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", cursor: "pointer",
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 16,
                    background: `linear-gradient(135deg, ${sit.color}18, ${sit.color}08)`,
                    border: `1.5px solid ${sit.color}25`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: `0 4px 16px ${sit.color}10`,
                    position: "relative", flexShrink: 0,
                  }}>
                    <Ic size={24} color={sit.color} strokeWidth={1.8} />
                    <div style={{ position: "absolute", top: -2, right: -2, width: 8, height: 8, borderRadius: "50%", background: sit.color, opacity: 0.4, boxShadow: `0 0 6px ${sit.color}` }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>{sit.label}</div>
                    <div style={{ fontSize: 11, fontWeight: 500, color: `${sit.color}80`, marginTop: 1 }}>{sit.sub}</div>
                  </div>
                  <div style={{
                    transition: "transform 0.3s ease",
                    transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
                  }}>
                    <ArrowRight size={16} color="rgba(255,255,255,0.2)" />
                  </div>
                </div>

                {/* Expanded examples */}
                {isOpen && (
                  <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6, animation: "fadeUp 0.3s ease both" }}>
                    <div style={{ height: 1, background: "rgba(255,255,255,0.05)", marginBottom: 4 }} />
                    {sit.examples.map((ex, j) => (
                      <div key={j} onClick={() => onSelect({ ...sit, prefill: ex })} style={{
                        padding: "10px 12px", borderRadius: 12, cursor: "pointer",
                        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)",
                        fontSize: 12.5, fontWeight: 500, color: "rgba(255,255,255,0.6)", lineHeight: 1.4,
                        transition: "all 0.2s ease",
                      }}>
                        "{ex}"
                      </div>
                    ))}
                    <div onClick={() => onSelect(sit)} style={{
                      padding: "10px 12px", borderRadius: 12, cursor: "pointer",
                      background: `${sit.color}10`, border: `1px solid ${sit.color}20`,
                      fontSize: 12.5, fontWeight: 600, color: sit.color,
                      display: "flex", alignItems: "center", gap: 6,
                    }}>
                      <PenLine size={13} /> Write my own...
                    </div>
                  </div>
                )}
              </GlassCard>
            </Anim>
          );
        })}

        {/* Custom */}
        <Anim delay={0.35}>
          <GlassCard onClick={() => onSelect({ id: "custom", icon: PenLine, label: "Custom", color: "#8B5CF6" })}
            style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, background: "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(139,92,246,0.05))", borderBottom: "2px solid rgba(139,92,246,0.15)" }}>
            <div style={{ width: 40, height: 40, borderRadius: 14, background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PenLine size={18} color="#A78BFA" strokeWidth={2} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>Something else entirely</span>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 1 }}>Describe any situation</div>
            </div>
            <ArrowRight size={16} color="rgba(255,255,255,0.15)" />
          </GlassCard>
        </Anim>

        {/* Pro banner on home */}
        <Anim delay={0.4}>
          <ProBanner />
        </Anim>
      </div>
    </div>
  );
}

// ════════════════════════
//  COACH
// ════════════════════════
function CoachScreen({ sit, addXp, unlock, usage, onUse, goBack }) {
  const [detail, setDetail] = useState(sit?.prefill || (sit?.id === "custom" ? "" : ""));
  const [ctx, setCtx] = useState("");
  const [scripts, setScripts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(-1);
  const atLimit = usage >= 3;
  const SitIc = sit?.icon || PenLine;

  const gen = async () => {
    if (!detail.trim() || atLimit) return;
    setLoading(true); setScripts(null);
    const r = await callAI(
      `You are TextCoach. Generate 4 scripts. Return ONLY JSON: {"scripts":[{"tone":"confident","text":"message","why":"psychology"},{"tone":"empathetic","text":"...","why":"..."},{"tone":"witty","text":"...","why":"..."},{"tone":"assertive","text":"...","why":"..."}]}`,
      `Situation: ${detail}${ctx ? `\nContext: ${ctx}` : ""}`
    );
    if (r) { try { setScripts(JSON.parse(r.replace(/```json|```/g, "").trim()).scripts); } catch {
      setScripts([
        { tone: "confident", text: "Hey, I want to be upfront with you about something.", why: "Directness signals confidence and earns respect." },
        { tone: "empathetic", text: "I know this is sensitive — I value us, which is why I'm bringing it up.", why: "Leading with care creates psychological safety." },
        { tone: "witty", text: "So I practiced this in the mirror twice… here goes 😅", why: "Self-aware humor makes vulnerability lighter." },
        { tone: "assertive", text: "We need to talk about something important. Let's figure it out together.", why: "Collaborative framing transforms confrontation into teamwork." },
      ]);
    }}
    onUse(); addXp(25); unlock("first"); setLoading(false);
  };

  return (
    <div style={{ padding: "14px 20px 24px" }}>
      <Anim>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div onClick={goBack} style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.06)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <ChevronLeft size={18} color="rgba(255,255,255,0.5)" />
          </div>
          <IconGlass icon={SitIc} color={sit?.color} size={40} glow />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#F0EEFF" }}>{sit?.label || "Custom"}</h2>
            <p style={{ fontSize: 11, color: atLimit ? "#F43F5E" : "rgba(255,255,255,0.3)", fontWeight: 500 }}>
              {atLimit ? "Daily limit reached" : `${usage}/3 free today`}
            </p>
          </div>
        </div>
      </Anim>

      {/* Pro nudge when near limit */}
      {usage >= 2 && !atLimit && (
        <Anim delay={0.03}><ProBanner compact /></Anim>
      )}

      <Anim delay={0.05} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: usage >= 2 ? 10 : 0 }}>
        <textarea value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Describe what's happening..." rows={3}
          style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, color: "#fff", fontSize: 14, fontWeight: 400, lineHeight: 1.55, resize: "none" }} />
        <textarea value={ctx} onChange={(e) => setCtx(e.target.value)} placeholder="Extra context (optional)" rows={2}
          style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, color: "#fff", fontSize: 14, fontWeight: 400, lineHeight: 1.55, resize: "none" }} />
        <GlassButton onClick={gen} disabled={loading || !detail.trim() || atLimit} color={atLimit ? "rgba(244,63,94,0.6)" : undefined}>
          {atLimit ? <><Shield size={16} /> Upgrade to Unlock</> : loading ? <LoadDots /> : <><Sparkles size={16} /> Coach Me</>}
        </GlassButton>
      </Anim>

      {scripts && (
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {scripts.map((sc, i) => {
            const t = TONES[i]; const TIc = t.icon;
            return (
              <GlassCard key={i} delay={i * 0.08} style={{ borderLeft: `2px solid ${t.color}40`, padding: 0, overflow: "hidden" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <TIc size={15} color={t.color} strokeWidth={2} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: t.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>{t.label}</span>
                  </div>
                </div>
                <div style={{ padding: "14px 16px" }}>
                  <p style={{ fontSize: 14.5, lineHeight: 1.65, fontWeight: 400, color: "rgba(255,255,255,0.85)", marginBottom: 12 }}>"{sc.text}"</p>
                  <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.04)", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}><BookOpen size={10} /> Why this works</div>
                    <p style={{ fontSize: 12, lineHeight: 1.5, color: "rgba(255,255,255,0.45)", fontWeight: 400 }}>{sc.why}</p>
                  </div>
                  {/* ── Share Bar ── */}
                  <div style={{ display: "flex", gap: 6 }}>
                    {/* Copy */}
                    <button onClick={() => { navigator.clipboard?.writeText(sc.text); setCopied(i); setTimeout(() => setCopied(-1), 1500); }}
                      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "9px 0", borderRadius: 10, background: copied === i ? `${t.color}25` : "rgba(255,255,255,0.04)", border: `1px solid ${copied === i ? t.color + "35" : "rgba(255,255,255,0.07)"}`, color: copied === i ? t.color : "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)", transition: "all 0.2s" }}>
                      {copied === i ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                    </button>
                    {/* WhatsApp */}
                    <button onClick={() => { const url = `https://wa.me/?text=${encodeURIComponent(sc.text)}`; window.open(url, "_blank"); }}
                      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "9px 0", borderRadius: 10, background: "rgba(37,211,102,0.08)", border: "1px solid rgba(37,211,102,0.15)", color: "#25D366", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)", transition: "all 0.2s" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      WhatsApp
                    </button>
                    {/* iMessage / SMS */}
                    <button onClick={() => { const url = `sms:&body=${encodeURIComponent(sc.text)}`; window.open(url, "_self"); }}
                      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "9px 0", borderRadius: 10, background: "rgba(52,199,89,0.08)", border: "1px solid rgba(52,199,89,0.15)", color: "#34C759", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)", transition: "all 0.2s" }}>
                      <MessageCircle size={12} strokeWidth={2.2} />
                      iMessage
                    </button>
                  </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ════════════════════════
//  ANALYZE
// ════════════════════════
function AnalyzeScreen({ addXp, unlock, usage, onUse }) {
  const [txt, setTxt] = useState(""); const [result, setResult] = useState(null); const [loading, setLoading] = useState(false);
  const atLimit = usage >= 2;

  const go = async () => {
    if (!txt.trim() || atLimit) return; setLoading(true); setResult(null);
    const r = await callAI(`Analyze conversation. ONLY JSON: {"vibe":"...","tone":"...","red_flags":["..."],"green_flags":["..."],"subtext":"...","power":"...","next_move":"...","score":75,"replies":[{"label":"Safe","text":"..."},{"label":"Bold","text":"..."}]}`, `Analyze:\n\n${txt}`);
    if (r) { try { setResult(JSON.parse(r.replace(/```json|```/g, "").trim())); } catch { setResult({ vibe: "Mixed signals.", tone: "Short but warm sometimes.", red_flags: ["Slow replies"], green_flags: ["Initiates sometimes"], subtext: "Interested but guarded.", power: "You're investing more.", next_move: "Match their energy.", score: 62, replies: [{ label: "Safe", text: "Haha reminds me of something — next time 😄" }, { label: "Bold", text: "Coffee this week?" }] }); }}
    onUse(); addXp(35); unlock("analyze"); setLoading(false);
  };

  const cards = result ? [
    { icon: Target, label: "VIBE", text: result.vibe, color: "#8B5CF6" },
    { icon: MessageCircle, label: "TONE", text: result.tone, color: "#F59E0B" },
    { icon: BookOpen, label: "SUBTEXT", text: result.subtext, color: "#0EA5E9" },
    { icon: Shield, label: "POWER", text: result.power, color: "#F43F5E" },
  ] : [];

  return (
    <div style={{ padding: "14px 20px 24px" }}>
      <Anim>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <IconGlass icon={ClipboardList} color="#0EA5E9" size={40} glow />
          <div><h2 style={{ fontSize: 18, fontWeight: 700, color: "#F0EEFF" }}>Analyze a Text</h2><p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>Paste a conversation. I'll read between the lines.</p></div>
        </div>
      </Anim>

      {/* Pro nudge */}
      {usage >= 1 && !atLimit && <Anim delay={0.03}><ProBanner compact /></Anim>}

      <Anim delay={0.05} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: usage >= 1 ? 10 : 0 }}>
        <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={5} placeholder={"Paste the conversation...\n\nMe: Hey how was your weekend?\nThem: good"}
          style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, color: "#fff", fontSize: 13, fontWeight: 400, lineHeight: 1.6, resize: "none" }} />
        <GlassButton onClick={go} disabled={loading || !txt.trim() || atLimit} color={atLimit ? "rgba(244,63,94,0.6)" : "rgba(14,165,233,0.7)"}>
          {atLimit ? <><Shield size={16} /> Upgrade to Unlock</> : loading ? <LoadDots /> : <><ClipboardList size={16} /> Analyze</>}
        </GlassButton>
      </Anim>

      {result && (
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <GlassCard style={{ textAlign: "center", padding: 24 }}>
            <div style={{ fontSize: 52, fontWeight: 800, background: `linear-gradient(135deg, ${result.score > 60 ? "#10B981" : "#F59E0B"}, ${result.score > 60 ? "#06B6D4" : "#F43F5E"})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{result.score}%</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>Confidence Score</div>
          </GlassCard>
          {cards.map((c, i) => { const Ic = c.icon; return (
            <GlassCard key={i} delay={0.05 * (i + 1)} style={{ display: "flex", gap: 12, padding: 16 }}>
              <IconGlass icon={Ic} color={c.color} size={38} glow />
              <div style={{ flex: 1 }}><div style={{ fontSize: 10, fontWeight: 700, color: c.color, letterSpacing: "0.1em", marginBottom: 3, textTransform: "uppercase" }}>{c.label}</div><div style={{ fontSize: 13.5, lineHeight: 1.5, color: "rgba(255,255,255,0.7)" }}>{c.text}</div></div>
            </GlassCard>
          ); })}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {result.red_flags?.map((f, i) => <span key={"r"+i} style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 12px", borderRadius: 20, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.15)", fontSize: 12, fontWeight: 600, color: "#F43F5E" }}><AlertTriangle size={11} /> {f}</span>)}
            {result.green_flags?.map((f, i) => <span key={"g"+i} style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 12px", borderRadius: 20, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.15)", fontSize: 12, fontWeight: 600, color: "#10B981" }}><ThumbsUp size={11} /> {f}</span>)}
          </div>
          <GlassCard style={{ borderLeft: "2px solid rgba(16,185,129,0.4)", display: "flex", gap: 12, padding: 14 }}>
            <IconGlass icon={Target} color="#10B981" size={38} glow />
            <div><div style={{ fontSize: 10, fontWeight: 700, color: "#10B981", letterSpacing: "0.1em", marginBottom: 3 }}>NEXT MOVE</div><div style={{ fontSize: 13.5, lineHeight: 1.5, fontWeight: 500, color: "rgba(255,255,255,0.8)" }}>{result.next_move}</div></div>
          </GlassCard>
          {result.replies?.map((r, i) => (
            <GlassCard key={i} delay={0.3+i*0.05} style={{ borderLeft: `2px solid ${i===0?"rgba(14,165,233,0.4)":"rgba(245,158,11,0.4)"}`, padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 8 }}>
                {i===0?<Shield size={12} color="#0EA5E9"/>:<Zap size={12} color="#F59E0B"/>}
                <span style={{ fontSize: 11, fontWeight: 700, color: i===0?"#0EA5E9":"#F59E0B", letterSpacing: "0.06em", textTransform: "uppercase" }}>{r.label} Reply</span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: "rgba(255,255,255,0.7)", marginBottom: 10 }}>"{r.text}"</p>
              {/* Share bar */}
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={()=>navigator.clipboard?.writeText(r.text)} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:4, padding:"8px 0", borderRadius:8, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", color:"rgba(255,255,255,0.5)", fontSize:10, fontWeight:600, cursor:"pointer", fontFamily:"var(--font)" }}><Copy size={10}/> Copy</button>
                <button onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(r.text)}`,"_blank")} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:4, padding:"8px 0", borderRadius:8, background:"rgba(37,211,102,0.08)", border:"1px solid rgba(37,211,102,0.15)", color:"#25D366", fontSize:10, fontWeight:600, cursor:"pointer", fontFamily:"var(--font)" }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </button>
                <button onClick={()=>window.open(`sms:&body=${encodeURIComponent(r.text)}`,"_self")} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:4, padding:"8px 0", borderRadius:8, background:"rgba(52,199,89,0.08)", border:"1px solid rgba(52,199,89,0.15)", color:"#34C759", fontSize:10, fontWeight:600, cursor:"pointer", fontFamily:"var(--font)" }}>
                  <MessageCircle size={10} strokeWidth={2.2}/> iMessage
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

// ════════════════════════
//  PRACTICE
// ════════════════════════
function PracticeScreen({ addXp, unlock }) {
  const [sc, setSc] = useState(""); const [msgs, setMsgs] = useState([]); const [inp, setInp] = useState("");
  const [ld, setLd] = useState(false); const [on, setOn] = useState(false); const [fb, setFb] = useState(null);
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollTo(0, ref.current.scrollHeight); }, [msgs]);

  const start = async (p) => { setSc(p); setOn(true); setMsgs([]); setFb(null); setLd(true);
    const r = await callAI(`You are: ${p}. 1-3 sentences. After 4-6 exchanges, JSON only: {"feedback":true,"overall":"...","strengths":["..."],"improvements":["..."],"score":75}`, "Say opening line.");
    if (r) { try { JSON.parse(r); } catch { setMsgs([{ r: "o", t: r }]); } } setLd(false); };

  const send = async () => { if (!inp.trim() || ld) return; const u = inp.trim(); setInp("");
    const up = [...msgs, { r: "u", t: u }]; setMsgs(up); setLd(true);
    const h = up.map((m) => `${m.r === "u" ? "User" : "Them"}: ${m.t}`).join("\n");
    const r = await callAI(`You are: ${sc}. 1-3 sentences. After 4-6 exchanges JSON: {"feedback":true,"overall":"...","strengths":["..."],"improvements":["..."],"score":75}`, `Conversation:\n${h}\n\nRespond.`);
    if (r) { try { const p = JSON.parse(r.replace(/```json|```/g, "").trim()); if (p.feedback) { setFb(p); addXp(50); unlock("actor"); } else setMsgs((prev) => [...prev, { r: "o", t: r }]); } catch { setMsgs((prev) => [...prev, { r: "o", t: r }]); } }
    setLd(false); };
  const end = () => { setOn(false); setMsgs([]); setFb(null); setSc(""); };

  if (!on) return (
    <div style={{ padding: "14px 20px 24px" }}>
      <Anim>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <IconGlass icon={MessageCircle} color="#F59E0B" size={40} glow />
          <div><h2 style={{ fontSize: 18, fontWeight: 700, color: "#F0EEFF" }}>Practice Mode</h2><p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>Rehearse before the real thing</p></div>
        </div>
      </Anim>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {SCENES.map((s, i) => { const Ic = s.icon; return (
          <GlassCard key={s.label} onClick={() => start(s.prompt)} delay={i * 0.05} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px" }}>
            <IconGlass icon={Ic} color={s.color} size={42} glow />
            <div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{s.label}</div><div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>Tap to practice</div></div>
            <ArrowRight size={16} color="rgba(255,255,255,0.15)" />
          </GlassCard>
        ); })}
      </div>
      <Anim delay={0.3} style={{ marginTop: 14 }}>
        <textarea value={sc} onChange={(e) => setSc(e.target.value)} placeholder="Or describe your own..." rows={2} style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, color: "#fff", fontSize: 14, resize: "none", marginBottom: 10 }} />
        <GlassButton onClick={() => sc.trim() && start(sc)} disabled={!sc.trim()} color="rgba(245,158,11,0.7)"><MessageCircle size={16} /> Start Custom</GlassButton>
      </Anim>
      <div style={{ marginTop: 14 }}><ProBanner compact /></div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "14px 20px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><MessageCircle size={18} color="#F59E0B" /><h2 style={{ fontSize: 18, fontWeight: 700, color: "#F0EEFF" }}>Practice</h2></div>
        <button onClick={end} style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 10, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.15)", color: "#F43F5E", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)" }}><X size={12} /> End</button>
      </div>
      <div ref={ref} style={{ flex: 1, overflowY: "auto", paddingBottom: 8 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.r === "u" ? "flex-end" : "flex-start", marginBottom: 8, animation: "fadeUp 0.25s ease both" }}>
            <div style={{ maxWidth: "80%", padding: "11px 15px", borderRadius: m.r === "u" ? "20px 20px 6px 20px" : "20px 20px 20px 6px", background: m.r === "u" ? "rgba(139,92,246,0.5)" : "rgba(255,255,255,0.06)", backdropFilter: "blur(16px)", border: `1px solid ${m.r === "u" ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.08)"}`, color: "#fff", fontSize: 14, lineHeight: 1.5, boxShadow: m.r === "u" ? "0 4px 16px rgba(139,92,246,0.2)" : "none" }}>{m.t}</div>
          </div>
        ))}
        {ld && <div style={{ display: "flex", marginBottom: 8 }}><div style={{ padding: "11px 15px", borderRadius: "20px 20px 20px 6px", background: "rgba(255,255,255,0.06)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)" }}><LoadDots /></div></div>}
      </div>
      {fb && (
        <Anim><GlassCard style={{ marginBottom: 10 }}>
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 48, fontWeight: 800, background: `linear-gradient(135deg, ${fb.score >= 70 ? "#10B981" : "#F59E0B"}, #06B6D4)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{fb.score}/100</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)" }}>Score</div>
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.5)", marginBottom: 10 }}>{fb.overall}</p>
          <div style={{ marginBottom: 6 }}><div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: "#10B981", marginBottom: 3 }}><ThumbsUp size={11} /> Strengths</div>{fb.strengths?.map((s, i) => <div key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", paddingLeft: 8 }}>• {s}</div>)}</div>
          <div style={{ marginBottom: 12 }}><div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: "#F59E0B", marginBottom: 3 }}><Target size={11} /> Improve</div>{fb.improvements?.map((s, i) => <div key={i} style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", paddingLeft: 8 }}>• {s}</div>)}</div>
          <GlassButton onClick={end} color="rgba(16,185,129,0.6)">Try Another</GlassButton>
        </GlassCard></Anim>
      )}
      {!fb && (
        <div style={{ display: "flex", gap: 8, padding: "10px 0 16px", borderTop: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
          <input value={inp} onChange={(e) => setInp(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type your response..."
            style={{ flex: 1, padding: "12px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, color: "#fff", fontSize: 14 }} />
          <button onClick={send} disabled={ld} style={{ width: 46, height: 46, borderRadius: 14, border: "none", background: "rgba(139,92,246,0.6)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, boxShadow: "0 4px 16px rgba(139,92,246,0.2)" }}>
            <Send size={18} color="#fff" />
          </button>
        </div>
      )}
    </div>
  );
}

// ════════════════════════
//  PROFILE
// ════════════════════════
function ProfileScreen({ xp, level, streak, badges, challs, setChalls, addXp }) {
  const pct = ((xp % 200) / 200) * 100;
  const done = (id) => setChalls((p) => p.map((c) => c.id === id && !c.done ? (addXp(c.xp), { ...c, done: true }) : c));

  return (
    <div style={{ padding: "14px 20px 24px" }}>
      <GlassCard delay={0.05} style={{ textAlign: "center", padding: "28px 20px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -20, right: -20, opacity: 0.06 }}><Star size={100} color="#fff" /></div>
        <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 4 }}>Level</div>
        <div style={{ fontSize: 64, fontWeight: 800, background: "linear-gradient(135deg, #8B5CF6, #06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1 }}>{level}</div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 12, padding: "6px 14px", borderRadius: 20, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.15)" }}>
          <Flame size={13} color="#F59E0B" /><span style={{ fontSize: 13, fontWeight: 600, color: "#F59E0B" }}>{streak} day streak</span>
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>Progress</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#A78BFA" }}>{xp % 200}/200 XP</span>
          </div>
          <div style={{ width: "100%", height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: "linear-gradient(90deg, #8B5CF6, #06B6D4)", boxShadow: "0 0 10px rgba(139,92,246,0.4)", transition: "width 0.6s cubic-bezier(0.22,1,0.36,1)" }} />
          </div>
        </div>
      </GlassCard>

      <div style={{ marginTop: 14 }}><ProBanner /></div>

      <Anim delay={0.15}><h3 style={{ fontSize: 16, fontWeight: 700, color: "#F0EEFF", marginTop: 20, marginBottom: 10 }}>Daily Challenges</h3></Anim>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {challs.map((c, i) => { const Ic = c.icon; return (
          <GlassCard key={c.id} onClick={c.done ? undefined : () => done(c.id)} delay={0.17 + i * 0.04} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px", opacity: c.done ? 0.35 : 1 }}>
            <IconGlass icon={Ic} color={c.color} size={38} />
            <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.8)", textDecoration: c.done ? "line-through" : "none" }}>{c.title}</div><div style={{ fontSize: 12, fontWeight: 600, color: "#10B981" }}>+{c.xp} XP</div></div>
            <div style={{ width: 26, height: 26, borderRadius: 8, border: `2px solid ${c.done ? "#10B981" : "rgba(255,255,255,0.1)"}`, background: c.done ? "rgba(16,185,129,0.2)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {c.done && <Check size={14} color="#10B981" strokeWidth={3} />}
            </div>
          </GlassCard>
        ); })}
      </div>

      <Anim delay={0.3}><h3 style={{ fontSize: 16, fontWeight: 700, color: "#F0EEFF", marginTop: 20, marginBottom: 10 }}>Badges</h3></Anim>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {badges.map((b, i) => { const Ic = b.icon; return (
          <GlassCard key={b.id} delay={0.32 + i * 0.04} style={{ textAlign: "center", padding: "16px 8px", opacity: b.unlocked ? 1 : 0.2 }}>
            <div style={{ width: 40, height: 40, borderRadius: 14, background: b.unlocked ? `${b.color}15` : "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px", boxShadow: b.unlocked ? `0 0 16px ${b.color}20` : "none" }}>
              <Ic size={20} color={b.unlocked ? b.color : "rgba(255,255,255,0.15)"} strokeWidth={2} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>{b.name}</div>
          </GlassCard>
        ); })}
      </div>
    </div>
  );
}
