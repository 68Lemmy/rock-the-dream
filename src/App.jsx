import { useState, useEffect, useRef } from "react";

const starField = Array.from({ length: 60 }, (_, i) => ({
  id: i, x: Math.random() * 100, y: Math.random() * 100,
  size: Math.random() * 2 + 0.5, delay: Math.random() * 4, duration: Math.random() * 3 + 2,
}));

const Card = ({ children, style = {} }) => (
  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,45,120,0.2)", borderRadius: 16, padding: 22, ...style }}>
    {children}
  </div>
);

const LANGS = [
  { code: "de", label: "🇩🇪 Deutsch", speechCode: "de-DE" },
  { code: "en", label: "🇬🇧 English", speechCode: "en-US" },
  { code: "es", label: "🇪🇸 Español", speechCode: "es-ES" },
  { code: "fr", label: "🇫🇷 Français", speechCode: "fr-FR" },
];

const T = {
  de: { placeholder: "Ich war in einem alten Haus, die Wände atmeten...", btn: "🎸 Traum rocken", analyzing: "Analysiere...", moreDetail: "Mehr Details = epischer 🎸", chars: "Zeichen", label: "Was hast du heute Nacht geträumt?", tabLabels: ["📖 Geschichte", "🔮 Deutung", "🎬 TikTok"], copy: "📋 Für TikTok kopieren", copied: "✓ Kopiert!", newDream: "🎸 Neuer Traum", diaryTab: "📓 Tagebuch", statsTab: "📊 Stats", noEntries: "Noch keine Träume. Rock on! 🎸", patternTitle: "🧠 Dein Traum-Muster", patternBtn: "Muster analysieren", patternHint: "Mind. 3 Träume nötig", script: "30-Sek. Script", topThemes: "🏆 Top Themen", moods: "😴 Stimmungen", dreamsTotal: "Träume total", thisWeek: "Diese Woche", tapMic: "Mikro drücken & Traum erzählen", recording: "🔴 Läuft... Stopp wenn fertig", modeType: "⌨️ Tippen", modeVoice: "🎤 Sprechen", splashSub: "Deine Träume. Deine Bühne.", splashBtn: "Jetzt träumen 🎸" },
  en: { placeholder: "I was in an old house, the walls were breathing...", btn: "🎸 Rock this dream", analyzing: "Analysing...", moreDetail: "More detail = more epic 🎸", chars: "chars", label: "What did you dream last night?", tabLabels: ["📖 Story", "🔮 Meaning", "🎬 TikTok"], copy: "📋 Copy for TikTok", copied: "✓ Copied!", newDream: "🎸 New Dream", diaryTab: "📓 Diary", statsTab: "📊 Stats", noEntries: "No dreams yet. Rock on! 🎸", patternTitle: "🧠 Your Dream Pattern", patternBtn: "Analyse pattern", patternHint: "Need at least 3 dreams", script: "30-Sec Script", topThemes: "🏆 Top Themes", moods: "😴 Moods", dreamsTotal: "Dreams total", thisWeek: "This week", tapMic: "Tap mic & tell your dream", recording: "🔴 Recording... Tap to stop", modeType: "⌨️ Type", modeVoice: "🎤 Speak", splashSub: "Your dreams. Your stage.", splashBtn: "Start dreaming 🎸" },
  es: { placeholder: "Estaba en una casa vieja, las paredes respiraban...", btn: "🎸 Rockear el sueño", analyzing: "Analizando...", moreDetail: "Más detalles = más épico 🎸", chars: "caracteres", label: "¿Qué soñaste anoche?", tabLabels: ["📖 Historia", "🔮 Significado", "🎬 TikTok"], copy: "📋 Copiar para TikTok", copied: "✓ Copiado!", newDream: "🎸 Nuevo Sueño", diaryTab: "📓 Diario", statsTab: "📊 Stats", noEntries: "Sin sueños aún. ¡Rock on! 🎸", patternTitle: "🧠 Tu Patrón", patternBtn: "Analizar", patternHint: "Al menos 3 sueños", script: "Script 30 Seg.", topThemes: "🏆 Temas", moods: "😴 Estados", dreamsTotal: "Sueños total", thisWeek: "Esta semana", tapMic: "Pulsa el mic y cuenta tu sueño", recording: "🔴 Grabando...", modeType: "⌨️ Escribir", modeVoice: "🎤 Hablar", splashSub: "Tus sueños. Tu escenario.", splashBtn: "Empezar a soñar 🎸" },
  fr: { placeholder: "J'étais dans une vieille maison, les murs respiraient...", btn: "🎸 Rocker ce rêve", analyzing: "Analyse...", moreDetail: "Plus de détails = plus épique 🎸", chars: "caractères", label: "Qu'avez-vous rêvé cette nuit?", tabLabels: ["📖 Histoire", "🔮 Sens", "🎬 TikTok"], copy: "📋 Copier pour TikTok", copied: "✓ Copié!", newDream: "🎸 Nouveau Rêve", diaryTab: "📓 Journal", statsTab: "📊 Stats", noEntries: "Pas encore de rêves. Rock on! 🎸", patternTitle: "🧠 Votre Schéma", patternBtn: "Analyser", patternHint: "Besoin d'au moins 3 rêves", script: "Script 30 Sec.", topThemes: "🏆 Thèmes", moods: "😴 Humeurs", dreamsTotal: "Rêves total", thisWeek: "Cette semaine", tapMic: "Appuyez sur le micro", recording: "🔴 Enregistrement...", modeType: "⌨️ Écrire", modeVoice: "🎤 Parler", splashSub: "Vos rêves. Votre scène.", splashBtn: "Commencer à rêver 🎸" },
};

const LANG_NAMES = { de: "German", en: "English", es: "Spanish", fr: "French" };

function getDiary() { try { return JSON.parse(localStorage.getItem("rtd_diary") || "[]"); } catch { return []; } }
function saveDiary(e) { localStorage.setItem("rtd_diary", JSON.stringify(e)); }

function extractJSON(raw) {
  let s = raw.replace(/```json/g, "").replace(/```/g, "").trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  s = s.slice(start, end + 1);
  return JSON.parse(s);
}

export default function RockTheDream() {
  const [screen, setScreen] = useState("splash");
  const [lang, setLang] = useState("de");
  const [dreamText, setDreamText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [typewriterText, setTypewriterText] = useState("");
  const [activeTab, setActiveTab] = useState("story");
  const [copied, setCopied] = useState(false);
  const [glitch, setGlitch] = useState(false);
  const [diary, setDiary] = useState(getDiary);
  const [pattern, setPattern] = useState(null);
  const [patternLoading, setPatternLoading] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [inputMode, setInputMode] = useState("text");
  const [isRecording, setIsRecording] = useState(false);
  const [splashOut, setSplashOut] = useState(false);
  const typewriterRef = useRef(null);
  const recognitionRef = useRef(null);
  const t = T[lang];

  useEffect(() => {
    const iv = setInterval(() => { setGlitch(true); setTimeout(() => setGlitch(false), 150); }, 4000);
    return () => clearInterval(iv);
  }, []);

  const enterApp = () => {
    setSplashOut(true);
    setTimeout(() => setScreen("home"), 600);
  };

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError("Spracheingabe nur in Chrome verfügbar!"); return; }
    const r = new SR();
    r.lang = LANGS.find(l => l.code === lang)?.speechCode || "de-DE";
    r.continuous = true; r.interimResults = true;
    r.onresult = e => setDreamText(Array.from(e.results).map(r => r[0].transcript).join(""));
    r.onerror = () => setIsRecording(false);
    r.onend = () => setIsRecording(false);
    r.start();
    recognitionRef.current = r;
    setIsRecording(true);
  };

  const stopRecording = () => { recognitionRef.current?.stop(); setIsRecording(false); };

  const analyzesDream = async () => {
    if (!dreamText.trim()) return;
    setLoading(true); setError(null);
    const safe = dreamText.replace(/"/g, "'").replace(/\n/g, " ");
    const prompt = `Dream: "${safe}". Respond in ${LANG_NAMES[lang]}. Return ONLY a JSON object, nothing else:
{"title":"epic title","story":"150 word atmospheric story in second person","meaning":"60 word psychological interpretation","tiktokScript":"30 second tiktok: SCENE 1 - description - voiceover. SCENE 2 - description - voiceover. SCENE 3 - description - voiceover.","mood":"emoji","theme":["theme1","theme2","theme3"]}`;
    try {
      const res = await fetch("/api/dream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          system: "You are a dream analyst. Always respond with ONLY a valid JSON object. No markdown, no extra text before or after. IMPORTANT content rules: No sexual content, no nudity, no violence, no minors in inappropriate situations, no hate speech. All content must comply with TikTok community guidelines and be suitable for ages 13+.",
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.content?.map(i => i.text || "").join("") || "";
      const parsed = extractJSON(raw);
      if (!parsed.title || !parsed.story) throw new Error("Unvollständige Antwort");
      setResult(parsed);
      const entry = { id: Date.now(), date: new Date().toLocaleDateString(), dreamText, lang, ...parsed };
      const updated = [entry, ...diary].slice(0, 50);
      setDiary(updated); saveDiary(updated);
      setScreen("result"); setActiveTab("story");
    } catch (err) { setError("Fehler: " + err.message); }
    setLoading(false);
  };

  const analyzePattern = async () => {
    if (diary.length < 3) return;
    setPatternLoading(true); setPattern(null);
    const summaries = diary.slice(0, 10).map((e, i) => `${i+1}. "${e.dreamText?.slice(0,60)}" themes: ${e.theme?.join(", ")}`).join("\n");
    try {
      const res = await fetch("/api/dream", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 800,
          system: "Return ONLY valid JSON. No markdown, no extra text.",
          messages: [{ role: "user", content: `Analyse in ${LANG_NAMES[lang]}:\n${summaries}\nJSON: {"headline":"string","insight":"string","topThemes":["s","s","s"],"advice":"string"}` }],
        }),
      });
      const data = await res.json();
      setPattern(extractJSON(data.content?.map(i => i.text || "").join("") || ""));
    } catch { setPattern({ headline: "Fehler", insight: "Versuch nochmal 🎸", topThemes: [], advice: "" }); }
    setPatternLoading(false);
  };

  useEffect(() => {
    if (screen === "result" && result && activeTab === "story") {
      setTypewriterText(""); let i = 0;
      if (typewriterRef.current) clearInterval(typewriterRef.current);
      typewriterRef.current = setInterval(() => {
        if (i < result.story.length) { setTypewriterText(result.story.slice(0, i + 1)); i++; }
        else clearInterval(typewriterRef.current);
      }, 18);
      return () => clearInterval(typewriterRef.current);
    }
  }, [screen, result, activeTab]);

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(`🎸 Rock the Dream\n\n"${result.title}"\n\n${result.story}\n\n🎬 TikTok:\n${result.tiktokScript}\n\n#RockTheDream #AI`);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const allThemes = diary.flatMap(e => e.theme || []);
  const themeCounts = allThemes.reduce((acc, th) => { acc[th] = (acc[th] || 0) + 1; return acc; }, {});
  const topThemes = Object.entries(themeCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const moodCounts = diary.reduce((acc, e) => { if (e.mood) acc[e.mood] = (acc[e.mood] || 0) + 1; return acc; }, {});
  const topMoods = Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const isHome = screen === "home" || screen === "result";

  const BG = () => (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      {starField.map(s => <div key={s.id} style={{ position: "absolute", left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, borderRadius: "50%", background: "#fff", animation: `twinkle ${s.duration}s ease-in-out infinite alternate`, animationDelay: `${s.delay}s` }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, height: "2px", background: "linear-gradient(90deg,transparent,rgba(255,45,120,.15),transparent)", animation: "scanline 8s linear infinite" }} />
      <div style={{ position: "absolute", left: "10%", top: "20%", width: 400, height: 400, borderRadius: "50%", background: "#8B0000", filter: "blur(100px)", opacity: .12 }} />
      <div style={{ position: "absolute", right: "5%", bottom: "20%", width: 350, height: 350, borderRadius: "50%", background: "#00008B", filter: "blur(100px)", opacity: .1 }} />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#080408", fontFamily: "'Georgia',serif", color: "#F0E6FF", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
        @keyframes twinkle{0%{opacity:.15}100%{opacity:.8}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeOut{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.05)}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes flicker{0%,100%{opacity:1}50%{opacity:.88}}
        @keyframes glitchShift{0%{text-shadow:3px 0 #FF2D78,-3px 0 #00E5FF;transform:skewX(0)}25%{text-shadow:-3px 0 #FF2D78,3px 0 #00E5FF;transform:skewX(-2deg)}50%{text-shadow:3px 2px #FF2D78,-3px -2px #00E5FF;transform:skewX(1deg)}100%{text-shadow:none;transform:skewX(0)}}
        @keyframes scanline{0%{top:-10%}100%{top:110%}}
        @keyframes guitarPulse{0%,100%{transform:scale(1) rotate(-5deg)}50%{transform:scale(1.08) rotate(5deg)}}
        @keyframes borderGlow{0%,100%{border-color:rgba(255,45,120,0.4)}50%{border-color:rgba(0,229,255,0.35)}}
        @keyframes micPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,45,120,.5)}70%{box-shadow:0 0 0 20px rgba(255,45,120,0)}}
        @keyframes splashGlow{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.02)}}
        @keyframes floatUp{0%{opacity:0;transform:translateY(40px)}100%{opacity:1;transform:translateY(0)}}
        textarea::placeholder{color:#5A3D6B}
        textarea:focus{outline:none;border-color:#FF2D78!important;box-shadow:0 0 20px rgba(255,45,120,.2)!important}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:#FF2D78;border-radius:2px}
      `}</style>

      <BG />

      {/* ── SPLASH ── */}
      {screen === "splash" && (
        <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", animation: splashOut ? "fadeOut .6s ease both" : "none" }}>

          {/* Lang picker on splash */}
          <div style={{ position: "absolute", top: 24, right: 24 }}>
            <div style={{ position: "relative" }}>
              <button onClick={() => setShowLangMenu(v => !v)} style={{ background: "rgba(255,45,120,.1)", border: "1px solid rgba(255,45,120,.3)", borderRadius: 20, padding: "4px 14px", color: "#FFB3CC", fontSize: ".75rem", cursor: "pointer", fontFamily: "system-ui" }}>
                {LANGS.find(l => l.code === lang)?.label} ▾
              </button>
              {showLangMenu && (
                <div style={{ position: "absolute", top: "110%", right: 0, background: "#120810", border: "1px solid rgba(255,45,120,.3)", borderRadius: 12, overflow: "hidden", zIndex: 99, minWidth: 140 }}>
                  {LANGS.map(l => (
                    <button key={l.code} onClick={() => { setLang(l.code); setShowLangMenu(false); }} style={{ display: "block", width: "100%", padding: "9px 16px", background: l.code === lang ? "rgba(255,45,120,.15)" : "transparent", border: "none", color: l.code === lang ? "#FFB3CC" : "#C4A8D8", fontSize: ".8rem", cursor: "pointer", fontFamily: "system-ui", textAlign: "left" }}>
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Big guitar */}
          <div style={{ fontSize: 80, marginBottom: 16, animation: "guitarPulse 3s ease-in-out infinite", display: "inline-block" }}>🎸</div>

          {/* Title */}
          <h1 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "clamp(3.5rem,12vw,7rem)", fontWeight: 400, letterSpacing: ".1em", margin: "0 0 4px", lineHeight: 1, textAlign: "center", color: "#F0E6FF", animation: "splashGlow 3s ease-in-out infinite", textShadow: "0 0 60px rgba(255,45,120,.5), 0 0 120px rgba(255,45,120,.2)" }}>
            ROCK THE DREAM
          </h1>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "14px 0" }}>
            <div style={{ height: 1, width: 70, background: "linear-gradient(90deg,transparent,#FF2D78)" }} />
            <span style={{ color: "#FF2D78", fontSize: ".7rem", letterSpacing: ".3em", fontFamily: "system-ui", textTransform: "uppercase" }}>YOUR DREAMS • YOUR STAGE</span>
            <div style={{ height: 1, width: 70, background: "linear-gradient(90deg,#FF2D78,transparent)" }} />
          </div>

          {/* Subtitle */}
          <p style={{ color: "#C4A8D8", fontFamily: "system-ui", fontSize: "1rem", textAlign: "center", maxWidth: 320, lineHeight: 1.6, margin: "0 0 40px", animation: "floatUp .8s ease .3s both" }}>
            {t.splashSub}
            <br />
            <span style={{ fontSize: ".82rem", color: "#8B6A9B" }}>KI • Deutung • TikTok • 4 Sprachen</span>
          </p>

          {/* CTA */}
          <button onClick={enterApp} style={{ padding: "18px 48px", background: "linear-gradient(135deg,#CC0044,#8B0000)", border: "1px solid #FF2D78", borderRadius: 50, color: "#fff", fontSize: "1.1rem", letterSpacing: ".12em", textTransform: "uppercase", cursor: "pointer", fontFamily: "'Bebas Neue','Arial Black',sans-serif", boxShadow: "0 4px 40px rgba(255,45,120,.5)", animation: "floatUp .8s ease .5s both", transition: "transform .2s, box-shadow .2s" }}
            onMouseOver={e => { e.target.style.transform = "scale(1.04)"; e.target.style.boxShadow = "0 6px 50px rgba(255,45,120,.7)"; }}
            onMouseOut={e => { e.target.style.transform = "scale(1)"; e.target.style.boxShadow = "0 4px 40px rgba(255,45,120,.5)"; }}>
            {t.splashBtn}
          </button>

          <p style={{ color: "#4C3A6B", fontFamily: "system-ui", fontSize: ".65rem", letterSpacing: ".15em", marginTop: 40, textTransform: "uppercase" }}>
            ROCK THE DREAM • YOUR DREAMS. YOUR STAGE.
          </p>
        </div>
      )}

      {/* ── MAIN APP ── */}
      {screen !== "splash" && (
        <div style={{ position: "relative", zIndex: 1, maxWidth: 680, margin: "0 auto", padding: "30px 18px 80px", animation: "fadeUp .7s ease both" }}>

          {/* HEADER */}
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <div style={{ fontSize: 34, animation: "guitarPulse 3s ease-in-out infinite", display: "inline-block", cursor: "pointer" }} onClick={() => setScreen("splash")}>🎸</div>
            <h1 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "clamp(2.4rem,8vw,4.2rem)", fontWeight: 400, letterSpacing: ".08em", margin: "0 0 2px", lineHeight: 1, color: "#F0E6FF", animation: glitch ? "glitchShift .15s steps(2) both" : "flicker 6s ease infinite", textShadow: "0 0 40px rgba(255,45,120,.3)" }}>ROCK THE DREAM</h1>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "6px 0" }}>
              <div style={{ height: 1, width: 40, background: "linear-gradient(90deg,transparent,#FF2D78)" }} />
              <span style={{ color: "#FF2D78", fontSize: ".58rem", letterSpacing: ".25em", fontFamily: "system-ui" }}>YOUR DREAMS • YOUR STAGE</span>
              <div style={{ height: 1, width: 40, background: "linear-gradient(90deg,#FF2D78,transparent)" }} />
            </div>
            <div style={{ position: "relative", display: "inline-block" }}>
              <button onClick={() => setShowLangMenu(v => !v)} style={{ background: "rgba(255,45,120,.1)", border: "1px solid rgba(255,45,120,.3)", borderRadius: 20, padding: "4px 14px", color: "#FFB3CC", fontSize: ".72rem", cursor: "pointer", fontFamily: "system-ui" }}>
                {LANGS.find(l => l.code === lang)?.label} ▾
              </button>
              {showLangMenu && (
                <div style={{ position: "absolute", top: "110%", left: "50%", transform: "translateX(-50%)", background: "#120810", border: "1px solid rgba(255,45,120,.3)", borderRadius: 12, overflow: "hidden", zIndex: 99, minWidth: 140 }}>
                  {LANGS.map(l => (
                    <button key={l.code} onClick={() => { setLang(l.code); setShowLangMenu(false); }} style={{ display: "block", width: "100%", padding: "9px 16px", background: l.code === lang ? "rgba(255,45,120,.15)" : "transparent", border: "none", color: l.code === lang ? "#FFB3CC" : "#C4A8D8", fontSize: ".8rem", cursor: "pointer", fontFamily: "system-ui", textAlign: "left" }}>
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* NAV */}
          <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,45,120,0.15)", borderRadius: 12, padding: 4 }}>
            {[{ id: "home", label: "🎸 Dream" }, { id: "diary", label: t.diaryTab }, { id: "stats", label: t.statsTab }].map(nav => {
              const active = nav.id === "home" ? isHome : screen === nav.id;
              return (
                <button key={nav.id} onClick={() => setScreen(nav.id)} style={{ flex: 1, padding: "9px 6px", background: active ? "linear-gradient(135deg,#CC0044,#8B0000)" : "transparent", border: "none", borderRadius: 9, color: active ? "#fff" : "#C4A8D8", fontSize: ".78rem", cursor: "pointer", fontFamily: "system-ui", letterSpacing: ".06em", transition: "all .2s", boxShadow: active ? "0 2px 12px rgba(255,45,120,.3)" : "none" }}>
                  {nav.label}
                </button>
              );
            })}
          </div>

          {/* ── HOME ── */}
          {screen === "home" && (
            <div style={{ animation: "fadeUp .5s ease both" }}>
              <Card style={{ marginBottom: 14, animation: "borderGlow 4s ease infinite" }}>
                <label style={{ display: "block", marginBottom: 10, color: "#C4A8D8", fontSize: ".72rem", letterSpacing: ".18em", textTransform: "uppercase", fontFamily: "system-ui" }}>{t.label}</label>

                {/* Mode toggle */}
                <div style={{ display: "flex", gap: 4, marginBottom: 14, background: "rgba(0,0,0,.3)", borderRadius: 10, padding: 3 }}>
                  {[{ id: "text", label: t.modeType }, { id: "voice", label: t.modeVoice }].map(m => (
                    <button key={m.id} onClick={() => setInputMode(m.id)} style={{ flex: 1, padding: "8px", background: inputMode === m.id ? "linear-gradient(135deg,#CC0044,#8B0000)" : "transparent", border: "none", borderRadius: 8, color: inputMode === m.id ? "#fff" : "#C4A8D8", fontSize: ".82rem", cursor: "pointer", fontFamily: "system-ui", transition: "all .2s" }}>
                      {m.label}
                    </button>
                  ))}
                </div>

                {inputMode === "text" ? (
                  <textarea value={dreamText} onChange={e => setDreamText(e.target.value)} placeholder={t.placeholder} rows={6}
                    style={{ width: "100%", boxSizing: "border-box", background: "transparent", border: "1px solid rgba(255,45,120,.15)", borderRadius: 10, padding: "12px 14px", color: "#F0E6FF", fontSize: "1rem", fontFamily: "'Georgia',serif", lineHeight: 1.7, resize: "vertical", transition: "all .2s" }} />
                ) : (
                  <div style={{ textAlign: "center", padding: "16px 0" }}>
                    <button onClick={isRecording ? stopRecording : startRecording}
                      style={{ width: 80, height: 80, borderRadius: "50%", background: isRecording ? "linear-gradient(135deg,#CC0044,#8B0000)" : "rgba(255,45,120,.12)", border: `2px solid ${isRecording ? "#FF2D78" : "rgba(255,45,120,.4)"}`, cursor: "pointer", fontSize: "2rem", animation: isRecording ? "micPulse 1.2s ease infinite" : "none", transition: "all .3s" }}>
                      {isRecording ? "⏹️" : "🎤"}
                    </button>
                    <p style={{ color: isRecording ? "#FF2D78" : "#C4A8D8", fontFamily: "system-ui", fontSize: ".8rem", marginTop: 10, marginBottom: 0 }}>
                      {isRecording ? t.recording : t.tapMic}
                    </p>
                    {dreamText.length > 0 && (
                      <div style={{ marginTop: 12, padding: "10px 14px", background: "rgba(255,45,120,.06)", border: "1px solid rgba(255,45,120,.2)", borderRadius: 10, textAlign: "left" }}>
                        <p style={{ color: "#E8D8F8", fontFamily: "'Georgia',serif", fontSize: ".9rem", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{dreamText}</p>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                  <span style={{ color: "#C4A8D8", fontSize: ".72rem", fontFamily: "system-ui" }}>{dreamText.length} {t.chars}</span>
                  <span style={{ color: "#C4A8D8", fontSize: ".72rem", fontFamily: "system-ui" }}>{t.moreDetail}</span>
                </div>
              </Card>

              {error && <div style={{ background: "rgba(220,38,38,.08)", border: "1px solid rgba(220,38,38,.3)", borderRadius: 10, padding: "10px 14px", marginBottom: 12, color: "#FCA5A5", fontSize: ".85rem", fontFamily: "system-ui" }}>{error}</div>}

              <button onClick={analyzesDream} disabled={!dreamText.trim() || loading}
                style={{ width: "100%", padding: "17px 24px", background: dreamText.trim() ? "linear-gradient(135deg,#CC0044,#8B0000)" : "rgba(255,255,255,.04)", border: dreamText.trim() ? "1px solid #FF2D78" : "1px solid rgba(255,255,255,.08)", borderRadius: 12, color: dreamText.trim() ? "#fff" : "#5A3D6B", fontSize: ".95rem", letterSpacing: ".15em", textTransform: "uppercase", cursor: dreamText.trim() ? "pointer" : "default", fontFamily: "'Bebas Neue','Arial Black',sans-serif", transition: "all .3s", boxShadow: dreamText.trim() ? "0 4px 30px rgba(255,45,120,.35)" : "none" }}>
                {loading ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}><span style={{ display: "inline-block", width: 18, height: 18, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#FF2D78", borderRadius: "50%", animation: "spin .8s linear infinite" }} />{t.analyzing}</span> : t.btn}
              </button>
            </div>
          )}

          {/* ── RESULT ── */}
          {screen === "result" && result && (
            <div style={{ animation: "fadeUp .6s ease both" }}>
              <Card style={{ textAlign: "center", marginBottom: 18 }}>
                <div style={{ fontSize: 34, marginBottom: 8 }}>{result.mood}</div>
                <h2 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "clamp(1.5rem,5vw,2.2rem)", fontWeight: 400, margin: "0 0 12px", color: "#F0E6FF", letterSpacing: ".06em", textShadow: "0 0 20px rgba(255,45,120,.3)" }}>{result.title}</h2>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
                  {result.theme?.map((th, i) => <span key={i} style={{ padding: "3px 11px", background: "rgba(255,45,120,.12)", border: "1px solid rgba(255,45,120,.35)", borderRadius: 20, fontSize: ".73rem", color: "#FFB3CC", fontFamily: "system-ui" }}>{th}</span>)}
                </div>
              </Card>

              <div style={{ display: "flex", gap: 3, marginBottom: 14, background: "rgba(0,0,0,.2)", border: "1px solid rgba(255,45,120,.2)", borderRadius: 12, padding: 4 }}>
                {t.tabLabels.map((label, i) => {
                  const id = ["story", "meaning", "tiktok"][i];
                  return <button key={id} onClick={() => setActiveTab(id)} style={{ flex: 1, padding: "9px 6px", background: activeTab === id ? "linear-gradient(135deg,#CC0044,#8B0000)" : "transparent", border: "none", borderRadius: 8, color: activeTab === id ? "#fff" : "#C4A8D8", fontSize: ".76rem", cursor: "pointer", fontFamily: "system-ui", transition: "all .2s", boxShadow: activeTab === id ? "0 2px 12px rgba(255,45,120,.3)" : "none" }}>{label}</button>;
                })}
              </div>

              <Card style={{ minHeight: 180, marginBottom: 14 }}>
                {activeTab === "story" && <p style={{ lineHeight: 1.85, fontSize: "1rem", color: "#E8D8F8", margin: 0, fontStyle: "italic" }}>{typewriterText}<span style={{ opacity: .4, color: "#FF2D78" }}>|</span></p>}
                {activeTab === "meaning" && <p style={{ lineHeight: 1.8, fontSize: ".93rem", color: "#FFB3CC", margin: 0, fontFamily: "system-ui" }}>{result.meaning}</p>}
                {activeTab === "tiktok" && (
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                      <span>🎬</span><span style={{ color: "#C4A8D8", fontSize: ".7rem", fontFamily: "system-ui", letterSpacing: ".15em", textTransform: "uppercase" }}>{t.script}</span>
                    </div>
                    <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "system-ui", fontSize: ".85rem", lineHeight: 1.75, color: "#F0E6FF", margin: 0 }}>{result.tiktokScript}</pre>
                  </div>
                )}
              </Card>

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleCopy} style={{ flex: 1, padding: "13px", background: copied ? "rgba(16,185,129,.15)" : "rgba(255,45,120,.12)", border: `1px solid ${copied ? "rgba(16,185,129,.4)" : "rgba(255,45,120,.35)"}`, borderRadius: 12, color: copied ? "#6EE7B7" : "#FFB3CC", fontSize: ".78rem", cursor: "pointer", fontFamily: "system-ui", transition: "all .3s" }}>{copied ? t.copied : t.copy}</button>
                <button onClick={() => { setScreen("home"); setDreamText(""); setResult(null); }} style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 12, color: "#C4A8D8", fontSize: ".78rem", cursor: "pointer", fontFamily: "system-ui" }}>{t.newDream}</button>
              </div>
            </div>
          )}

          {/* ── DIARY ── */}
          {screen === "diary" && (
            <div style={{ animation: "fadeUp .5s ease both" }}>
              {diary.length === 0 ? (
                <Card style={{ textAlign: "center", padding: 40 }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🎸</div>
                  <p style={{ color: "#C4A8D8", fontFamily: "system-ui", margin: 0 }}>{t.noEntries}</p>
                </Card>
              ) : (
                <>
                  <Card style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "#FFB3CC", fontFamily: "system-ui", fontSize: ".83rem", fontWeight: 600 }}>{t.patternTitle}</span>
                      <button onClick={analyzePattern} disabled={diary.length < 3 || patternLoading} style={{ padding: "6px 14px", background: diary.length >= 3 ? "linear-gradient(135deg,#CC0044,#8B0000)" : "rgba(255,255,255,.05)", border: "none", borderRadius: 20, color: diary.length >= 3 ? "#fff" : "#5A3D6B", fontSize: ".72rem", cursor: diary.length >= 3 ? "pointer" : "default", fontFamily: "system-ui" }}>
                        {patternLoading ? <span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin .8s linear infinite", verticalAlign: "middle" }} /> : t.patternBtn}
                      </button>
                    </div>
                    {diary.length < 3 && <p style={{ color: "#8B6A9B", fontFamily: "system-ui", fontSize: ".72rem", margin: "8px 0 0" }}>{t.patternHint}</p>}
                    {pattern && (
                      <div style={{ marginTop: 14, animation: "fadeUp .4s ease both" }}>
                        <h3 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "1.2rem", color: "#F0E6FF", margin: "0 0 10px", letterSpacing: ".06em" }}>{pattern.headline}</h3>
                        <p style={{ color: "#E8D8F8", fontFamily: "system-ui", fontSize: ".86rem", lineHeight: 1.75, margin: "0 0 10px" }}>{pattern.insight}</p>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                          {pattern.topThemes?.map((th, i) => <span key={i} style={{ padding: "2px 10px", background: "rgba(255,45,120,.1)", border: "1px solid rgba(255,45,120,.3)", borderRadius: 14, fontSize: ".7rem", color: "#FFB3CC", fontFamily: "system-ui" }}>{th}</span>)}
                        </div>
                        {pattern.advice && <p style={{ color: "#C4A8D8", fontFamily: "system-ui", fontSize: ".8rem", fontStyle: "italic", margin: 0, borderLeft: "2px solid #FF2D78", paddingLeft: 12 }}>💡 {pattern.advice}</p>}
                      </div>
                    )}
                  </Card>
                  {diary.map(entry => (
                    <Card key={entry.id} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                        <div><span style={{ fontSize: 20, marginRight: 6 }}>{entry.mood}</span><span style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "1rem", color: "#F0E6FF" }}>{entry.title}</span></div>
                        <span style={{ color: "#8B6A9B", fontSize: ".68rem", fontFamily: "system-ui", whiteSpace: "nowrap", marginLeft: 8 }}>{entry.date}</span>
                      </div>
                      <p style={{ color: "#9D8AB8", fontSize: ".8rem", fontFamily: "system-ui", margin: "0 0 8px", lineHeight: 1.5 }}>{entry.dreamText?.slice(0, 120)}{entry.dreamText?.length > 120 ? "..." : ""}</p>
                      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                        {entry.theme?.map((th, j) => <span key={j} style={{ padding: "2px 8px", background: "rgba(255,45,120,.08)", border: "1px solid rgba(255,45,120,.2)", borderRadius: 10, fontSize: ".66rem", color: "#FFB3CC", fontFamily: "system-ui" }}>{th}</span>)}
                      </div>
                    </Card>
                  ))}
                </>
              )}
            </div>
          )}

          {/* ── STATS ── */}
          {screen === "stats" && (
            <div style={{ animation: "fadeUp .5s ease both" }}>
              {diary.length === 0 ? (
                <Card style={{ textAlign: "center", padding: 40 }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                  <p style={{ color: "#C4A8D8", fontFamily: "system-ui", margin: 0 }}>{t.noEntries}</p>
                </Card>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                    {[{ label: t.dreamsTotal, value: diary.length, icon: "🌙" }, { label: t.thisWeek, value: diary.filter(e => Date.now() - e.id < 7*24*3600*1000).length, icon: "⚡" }].map((s, i) => (
                      <Card key={i} style={{ textAlign: "center", padding: 18 }}>
                        <div style={{ fontSize: 26, marginBottom: 4 }}>{s.icon}</div>
                        <div style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "2.6rem", color: "#FF2D78", lineHeight: 1, textShadow: "0 0 20px rgba(255,45,120,.4)" }}>{s.value}</div>
                        <div style={{ color: "#C4A8D8", fontSize: ".68rem", fontFamily: "system-ui", letterSpacing: ".1em", marginTop: 4 }}>{s.label}</div>
                      </Card>
                    ))}
                  </div>
                  {topThemes.length > 0 && (
                    <Card style={{ marginBottom: 14 }}>
                      <h3 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "1rem", color: "#FFB3CC", margin: "0 0 14px", letterSpacing: ".08em" }}>{t.topThemes}</h3>
                      {topThemes.map(([theme, count]) => (
                        <div key={theme} style={{ marginBottom: 10 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ color: "#E8D8F8", fontSize: ".8rem", fontFamily: "system-ui" }}>{theme}</span>
                            <span style={{ color: "#FF2D78", fontSize: ".75rem", fontFamily: "system-ui" }}>{count}x</span>
                          </div>
                          <div style={{ height: 5, background: "rgba(255,255,255,.06)", borderRadius: 3 }}>
                            <div style={{ height: "100%", width: `${Math.round((count/diary.length)*100)}%`, background: "linear-gradient(90deg,#CC0044,#FF2D78)", borderRadius: 3 }} />
                          </div>
                        </div>
                      ))}
                    </Card>
                  )}
                  {topMoods.length > 0 && (
                    <Card>
                      <h3 style={{ fontFamily: "'Bebas Neue','Arial Black',sans-serif", fontSize: "1rem", color: "#FFB3CC", margin: "0 0 14px", letterSpacing: ".08em" }}>{t.moods}</h3>
                      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                        {topMoods.map(([mood, count]) => (
                          <div key={mood} style={{ textAlign: "center" }}>
                            <div style={{ fontSize: `${1.2 + count * 0.35}rem` }}>{mood}</div>
                            <div style={{ color: "#8B6A9B", fontSize: ".65rem", fontFamily: "system-ui" }}>{count}x</div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </>
              )}
            </div>
          )}

          <p style={{ textAlign: "center", marginTop: 22, color: "#8B6A9B", fontSize: ".66rem", fontFamily: "system-ui", letterSpacing: ".12em" }}>ROCK THE DREAM • YOUR DREAMS. YOUR STAGE.</p>
        </div>
      )}
    </div>
  );
}
