import { useState, useEffect, useRef } from "react";
import Head from "next/head";

const STORAGE_KEY = "ig_agent_profile_v2";
const CHAT_KEY = "ig_agent_chat_v2";

const QUESTIONS = [
  { id: "niche", label: "Czym się zajmujesz?", placeholder: "np. Pomagam kobietom zarabiać na wiedzy przez kursy online i mentoring", rows: 3 },
  { id: "audience", label: "Kto jest Twoją grupą docelową?", placeholder: "np. Kobiety 25–45 lat, ekspertki w swojej dziedzinie, które chcą monetyzować wiedzę", rows: 3 },
  { id: "pains", label: "Jakie są ich główne problemy i bóle?", placeholder: "np. Nie wiedzą jak wycenić wiedzę, boją się sprzedaży, mają syndrom oszusta...", rows: 4 },
  { id: "offer", label: "Jaka jest Twoja główna oferta?", placeholder: "np. Mentoring 1:1, kurs online, program grupowy", rows: 2 },
  { id: "tone", label: "Jaki jest styl Twojej komunikacji?", placeholder: "np. Bezpośredni, empatyczny, motywujący, ekspercki", rows: 2 },
];

const PILLARS = [
  { id: "education", label: "Edukacja", emoji: "📚", color: "#7C3AED", bg: "#f5f3ff" },
  { id: "trust", label: "Zaufanie", emoji: "🤝", color: "#059669", bg: "#f0fdf4" },
  { id: "sales", label: "Sprzedaż", emoji: "💰", color: "#DC2626", bg: "#fef2f2" },
  { id: "reach", label: "Zasięg", emoji: "🚀", color: "#2563EB", bg: "#eff6ff" },
];

const FORMATS = ["Karuzela", "Reel", "Post", "Story", "Cytat"];

const SUGGESTIONS = [
  "Napisz karuzele o syndromie oszusta dla kobiet ekspertek",
  "Zrób hook na reela który zatrzyma scrollowanie",
  "3 pomysły na post sprzedażowy bez nachalności",
  "Story sekwencja budująca zaufanie do oferty",
];

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({});
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pillar, setPillar] = useState(null);
  const [format, setFormat] = useState("Karuzela");
  const [research, setResearch] = useState(false);
  const [view, setView] = useState("chat");
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      const p = localStorage.getItem(STORAGE_KEY);
      if (p) setProfile(JSON.parse(p));
      const c = localStorage.getItem(CHAT_KEY);
      if (c) setMessages(JSON.parse(c));
    } catch {}
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (messages.length > 0) {
      try { localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-40))); } catch {}
    }
  }, [messages]);

  const saveProfile = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setProfile(data);
    setMessages([{ role: "assistant", content: "✅ Profil zapisany! Twój agent jest gotowy.\n\nWybierz filar, format i wpisz temat — albo kliknij jedno z podpowiedzi poniżej." }]);
  };

  const send = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
          profile,
          pillar,
          format,
          researchMode: research,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Błąd połączenia. Spróbuj ponownie." }]);
    }
    setLoading(false);
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CHAT_KEY);
    setProfile(null); setForm({}); setStep(0);
    setMessages([]); setPillar(null);
  };

  // ─── ONBOARDING ───────────────────────────────────────────────
  if (!profile) {
    const q = QUESTIONS[step];
    const pct = (step / QUESTIONS.length) * 100;
    return (
      <>
        <Head>
          <title>Content Agent Setup</title>
          <link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet" />
        </Head>
        <div style={S.onPage}>
          <div style={S.onCard}>
            <div style={S.onHeader}>
              <span style={S.onBadge}>Krok {step + 1}/{QUESTIONS.length}</span>
              <div style={S.progressTrack}><div style={{ ...S.progressFill, width: `${pct}%` }} /></div>
            </div>
            <div style={S.onLogo}>📱</div>
            <h1 style={S.onTitle}>Instagram Content Agent</h1>
            <p style={S.onSub}>Skonfigurujmy Twój profil marki</p>

            <label style={S.onLabel}>{q.label}</label>
            <textarea
              rows={q.rows}
              value={form[q.id] || ""}
              onChange={(e) => setForm((f) => ({ ...f, [q.id]: e.target.value }))}
              placeholder={q.placeholder}
              style={S.onTextarea}
              autoFocus
            />
            <button
              onClick={() => step < QUESTIONS.length - 1 ? setStep((s) => s + 1) : saveProfile(form)}
              disabled={!form[q.id]?.trim()}
              style={{ ...S.onBtn, opacity: form[q.id]?.trim() ? 1 : 0.4 }}
            >
              {step < QUESTIONS.length - 1 ? "Dalej →" : "Zapisz i zacznij ✓"}
            </button>
          </div>
        </div>
      </>
    );
  }

  // ─── MAIN APP ─────────────────────────────────────────────────
  return (
    <>
      <Head>
        <title>Content Agent</title>
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet" />
      </Head>
      <div style={S.app}>
        {/* Sidebar */}
        <aside style={S.sidebar}>
          <div style={S.sideTop}>
            <div style={S.brand}>
              <span style={S.brandIcon}>✦</span>
              <span style={S.brandName}>Content Agent</span>
            </div>

            <div style={S.section}>
              <p style={S.sectionLabel}>Filar treści</p>
              {PILLARS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPillar((v) => v === p.id ? null : p.id)}
                  style={{ ...S.pillarBtn, ...(pillar === p.id ? { background: p.bg, borderColor: p.color, color: p.color } : {}) }}
                >
                  <span>{p.emoji}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div style={S.section}>
              <p style={S.sectionLabel}>Format</p>
              <div style={S.formatGrid}>
                {FORMATS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    style={{ ...S.formatBtn, ...(format === f ? S.formatBtnActive : {}) }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div style={S.section}>
              <p style={S.sectionLabel}>Research</p>
              <button
                onClick={() => setResearch((r) => !r)}
                style={{ ...S.researchBtn, ...(research ? S.researchBtnOn : {}) }}
              >
                <span>{research ? "🔍" : "🔎"}</span>
                <span style={{ flex: 1, textAlign: "left" }}>
                  {research ? "Research ON — szuka viralowych" : "Research OFF — bez wyszukiwania"}
                </span>
              </button>
              {research && (
                <p style={S.researchNote}>Agent przeszuka anglojęzyczne konta i zaadaptuje viralowe formaty</p>
              )}
            </div>
          </div>

          <div style={S.sideBottom}>
            <button onClick={() => setView((v) => v === "chat" ? "profile" : "chat")} style={S.sideBtn}>
              {view === "chat" ? "👤 Profil marki" : "💬 Wróć do chatu"}
            </button>
            <button onClick={resetAll} style={{ ...S.sideBtn, color: "#ef4444", borderColor: "#fecaca" }}>
              🔄 Reset profilu
            </button>
          </div>
        </aside>

        {/* Main */}
        <main style={S.main}>
          {view === "profile" ? (
            <div style={S.profileView}>
              <h2 style={S.profileTitle}>Twój profil marki</h2>
              {QUESTIONS.map((q) => (
                <div key={q.id} style={S.profileRow}>
                  <p style={S.profileRowLabel}>{q.label}</p>
                  <p style={S.profileRowValue}>{profile[q.id] || "—"}</p>
                </div>
              ))}
              <button onClick={() => { setProfile(null); setForm({}); setStep(0); }} style={S.editBtn}>
                Edytuj profil
              </button>
            </div>
          ) : (
            <>
              {/* Context bar */}
              {(pillar || research) && (
                <div style={S.contextBar}>
                  {pillar && <span style={S.contextTag}>{PILLARS.find(p => p.id === pillar)?.emoji} {PILLARS.find(p => p.id === pillar)?.label}</span>}
                  <span style={S.contextTag}>📄 {format}</span>
                  {research && <span style={{ ...S.contextTag, background: "#fff7ed", color: "#c2410c", border: "1px solid #fed7aa" }}>🔍 Research aktywny</span>}
                </div>
              )}

              {/* Messages */}
              <div style={S.messages}>
                {messages.length === 0 && (
                  <div style={S.empty}>
                    <div style={S.emptyIcon}>✦</div>
                    <p style={S.emptyTitle}>Gotowy do tworzenia treści</p>
                    <p style={S.emptySub}>Wybierz filar i format po lewej, potem wpisz temat</p>
                    <div style={S.suggestions}>
                      {SUGGESTIONS.map((s) => (
                        <button key={s} onClick={() => send(s)} style={S.suggBtn}>
                          {s} →
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} style={{ ...S.msgRow, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                    <div style={{ ...S.bubble, ...(m.role === "user" ? S.bubbleUser : S.bubbleBot) }}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div style={{ ...S.msgRow, justifyContent: "flex-start" }}>
                    <div style={{ ...S.bubble, ...S.bubbleBot, color: "#999" }}>
                      {research ? "🔍 Szukam viralowych treści…" : "✍️ Tworzę treść…"}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div style={S.inputRow}>
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  placeholder={`Temat treści${pillar ? ` · ${PILLARS.find(p=>p.id===pillar)?.label}` : ""} · ${format}…`}
                  style={S.textarea}
                />
                <button onClick={() => send(input)} disabled={!input.trim() || loading} style={{ ...S.sendBtn, opacity: input.trim() && !loading ? 1 : 0.3 }}>
                  ↑
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const font = "'DM Sans', sans-serif";
const fontHead = "'Syne', sans-serif";
const orange = "#FF6B00";

const S = {
  // Onboarding
  onPage: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f7f4", fontFamily: font, padding: "1rem" },
  onCard: { background: "#fff", borderRadius: 24, border: "1px solid #e8e5e0", padding: "2.5rem 2rem", width: "100%", maxWidth: 480, boxShadow: "0 4px 24px rgba(0,0,0,0.06)" },
  onHeader: { marginBottom: "1.5rem" },
  onBadge: { fontSize: 11, fontWeight: 600, color: orange, textTransform: "uppercase", letterSpacing: 1 },
  progressTrack: { marginTop: 8, height: 3, background: "#f0ede8", borderRadius: 99, overflow: "hidden" },
  progressFill: { height: "100%", background: orange, borderRadius: 99, transition: "width 0.4s ease" },
  onLogo: { fontSize: 40, marginBottom: 12, textAlign: "center" },
  onTitle: { fontFamily: fontHead, fontSize: 24, fontWeight: 800, color: "#111", margin: "0 0 6px", textAlign: "center" },
  onSub: { color: "#888", fontSize: 14, margin: "0 0 2rem", textAlign: "center" },
  onLabel: { display: "block", fontSize: 15, fontWeight: 500, color: "#222", marginBottom: 10 },
  onTextarea: { width: "100%", padding: "12px 14px", border: "1.5px solid #e8e5e0", borderRadius: 12, fontSize: 14, resize: "none", fontFamily: font, outline: "none", boxSizing: "border-box", lineHeight: 1.6, color: "#222" },
  onBtn: { marginTop: 16, width: "100%", padding: "14px", background: orange, color: "#fff", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: fontHead, letterSpacing: 0.5, transition: "opacity 0.2s" },

  // App layout
  app: { display: "flex", height: "100vh", fontFamily: font, background: "#faf9f7", overflow: "hidden" },

  // Sidebar
  sidebar: { width: 240, background: "#fff", borderRight: "1px solid #ece9e4", display: "flex", flexDirection: "column", padding: "1.25rem 1rem", flexShrink: 0, overflowY: "auto" },
  sideTop: { flex: 1 },
  sideBottom: { display: "flex", flexDirection: "column", gap: 6, paddingTop: 12, borderTop: "1px solid #ece9e4" },
  brand: { display: "flex", alignItems: "center", gap: 8, marginBottom: "1.5rem" },
  brandIcon: { fontSize: 20, color: orange },
  brandName: { fontFamily: fontHead, fontSize: 15, fontWeight: 800, color: "#111" },
  section: { marginBottom: "1.25rem" },
  sectionLabel: { fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, color: "#aaa", margin: "0 0 8px" },
  pillarBtn: { display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", border: "1.5px solid #ece9e4", borderRadius: 10, cursor: "pointer", background: "#fff", color: "#555", fontSize: 13, fontWeight: 500, marginBottom: 4, transition: "all 0.15s" },
  formatGrid: { display: "flex", flexWrap: "wrap", gap: 4 },
  formatBtn: { padding: "5px 10px", fontSize: 11, border: "1.5px solid #ece9e4", borderRadius: 20, cursor: "pointer", background: "#fff", color: "#666", fontWeight: 500, transition: "all 0.15s" },
  formatBtnActive: { background: "#fff4ee", borderColor: orange, color: orange, fontWeight: 600 },
  researchBtn: { display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 10px", border: "1.5px solid #ece9e4", borderRadius: 10, cursor: "pointer", background: "#fff", color: "#555", fontSize: 12, transition: "all 0.15s" },
  researchBtnOn: { background: "#fff7ed", borderColor: "#fed7aa", color: "#c2410c" },
  researchNote: { fontSize: 11, color: "#c2410c", margin: "6px 0 0", lineHeight: 1.5 },
  sideBtn: { padding: "8px 10px", border: "1px solid #ece9e4", borderRadius: 8, cursor: "pointer", background: "#fff", color: "#555", fontSize: 12, textAlign: "left" },

  // Main
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  contextBar: { display: "flex", gap: 6, padding: "10px 20px", borderBottom: "1px solid #ece9e4", background: "#fff", flexWrap: "wrap" },
  contextTag: { fontSize: 12, padding: "4px 10px", background: "#f5f3ff", color: "#7C3AED", border: "1px solid #e9d5ff", borderRadius: 20, fontWeight: 500 },
  messages: { flex: 1, overflowY: "auto", padding: "1.5rem 1.25rem", display: "flex", flexDirection: "column", gap: 14 },
  msgRow: { display: "flex" },
  bubble: { maxWidth: "80%", padding: "12px 16px", borderRadius: 16, fontSize: 14, lineHeight: 1.75, whiteSpace: "pre-wrap", wordBreak: "break-word" },
  bubbleUser: { background: "#111", color: "#fff", borderBottomRightRadius: 4 },
  bubbleBot: { background: "#fff", border: "1px solid #ece9e4", color: "#222", borderBottomLeftRadius: 4 },

  // Empty state
  empty: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3rem 1rem", textAlign: "center" },
  emptyIcon: { fontSize: 36, color: orange, marginBottom: 12 },
  emptyTitle: { fontFamily: fontHead, fontSize: 18, fontWeight: 800, color: "#111", margin: "0 0 6px" },
  emptySub: { color: "#888", fontSize: 13, margin: "0 0 1.5rem" },
  suggestions: { display: "flex", flexDirection: "column", gap: 6, width: "100%", maxWidth: 440 },
  suggBtn: { padding: "10px 16px", background: "#fff", border: "1.5px solid #ece9e4", borderRadius: 12, cursor: "pointer", fontSize: 13, color: "#444", textAlign: "left", transition: "border-color 0.15s", fontFamily: font },

  // Input
  inputRow: { display: "flex", gap: 8, padding: "1rem 1.25rem", borderTop: "1px solid #ece9e4", background: "#fff", alignItems: "flex-end" },
  textarea: { flex: 1, padding: "10px 14px", border: "1.5px solid #ece9e4", borderRadius: 14, fontSize: 14, resize: "none", fontFamily: font, outline: "none", lineHeight: 1.6, color: "#222", boxSizing: "border-box" },
  sendBtn: { width: 44, height: 44, background: "#111", color: "#fff", border: "none", borderRadius: 12, fontSize: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "opacity 0.2s", flexShrink: 0 },

  // Profile view
  profileView: { padding: "2rem", overflowY: "auto" },
  profileTitle: { fontFamily: fontHead, fontSize: 20, fontWeight: 800, color: "#111", margin: "0 0 1.5rem" },
  profileRow: { background: "#fff", border: "1px solid #ece9e4", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: 10 },
  profileRowLabel: { fontSize: 11, fontWeight: 600, color: orange, textTransform: "uppercase", letterSpacing: 0.8, margin: "0 0 6px" },
  profileRowValue: { fontSize: 14, color: "#333", margin: 0, lineHeight: 1.6 },
  editBtn: { marginTop: 8, padding: "10px 20px", background: orange, color: "#fff", border: "none", borderRadius: 10, fontSize: 14, cursor: "pointer", fontFamily: fontHead, fontWeight: 700 },
};
