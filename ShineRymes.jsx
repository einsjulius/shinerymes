import { useState, useRef } from "react";

const STYLES = [
  { id: "trap", label: "Trap" },
  { id: "oldschool", label: "Old School" },
  { id: "drill", label: "Drill" },
  { id: "conscious", label: "Conscious" },
  { id: "emo", label: "Emo Rap" },
  { id: "punchlines", label: "Punchlines" },
];

const STYLE_DESC = {
  trap: "Deutschrap-Trap (Capital Bra, Ufo361, Bonez MC) — heavy flows, money-talk, Straßenlyrik",
  oldschool: "Deutschrap Old-School (Sido, Bushido 2000er, Aggro Berlin) — direkt, ungefiltert, real",
  drill: "Deutsch Drill (düster, repetitive Flows, Straßen-Metaphern, UK-Einflüsse)",
  conscious: "Conscious Rap Deutsch (Kollegah, Farid Bang) — komplexe Wortspiele, Doppeldeutigkeiten, Metaphern",
  emo: "Emo Rap Deutsch (Juice WRLD-Stil auf Deutsch) — Gefühle, Herzschmerz, melodisch",
  punchlines: "Hardest Punchlines — maximale Schlagkraft, überraschende Wendungen, Boasts",
};

const EXAMPLES = ["Straße", "Nacht", "Gold", "Herz", "Zeit", "Feuer", "König"];

export default function ShineRymes() {
  const [word, setWord] = useState("");
  const [style, setStyle] = useState("trap");
  const [loading, setLoading] = useState(false);
  const [rhymes, setRhymes] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [currentWord, setCurrentWord] = useState("");
  const inputRef = useRef(null);

  async function findRhymes(overrideWord) {
    const target = (overrideWord || word).trim();
    if (!target) { inputRef.current?.focus(); return; }

    setLoading(true);
    setError("");
    setRhymes(null);
    setCurrentWord(target);

    setHistory(prev => {
      const filtered = prev.filter(w => w !== target);
      return [target, ...filtered].slice(0, 8);
    });

    const prompt = `Du bist ein Deutschrap-Experte. Generiere Reime für das Wort "${target}" im Stil: ${STYLE_DESC[style]}.

Gib mir exakt 8 Reimvorschläge zurück als JSON-Array. NUR das JSON, kein anderer Text.

Felder pro Objekt:
- "word": reimendes Wort oder kurze Phrase (max 4 Wörter)
- "matchPart": die letzten Silben von "${target}" die reimen
- "example": eine fertige Rap-Zeile (12-16 Silben) die BEIDE Wörter benutzt, echter Slang, klingt nach echtem Deutschrap-Song
- "type": "perfect" | "near" | "flow"
- "strength": 1-5

Mische Typen. Echter Straßen-Slang. Zeilen sollen nach echten Rap-Lines klingen.
NUR JSON-Array zurückgeben.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "API Fehler");

      const text = data.content.map(i => i.text || "").join("");
      const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed = JSON.parse(clean);
      setRhymes(parsed);
    } catch (err) {
      setError(err.message || "Unbekannter Fehler");
    } finally {
      setLoading(false);
    }
  }

  function loadHistory(w) {
    setWord(w);
    findRhymes(w);
  }

  function highlightMatch(wordStr, matchPart) {
    if (!matchPart || !wordStr) return wordStr;
    const lower = wordStr.toLowerCase();
    const matchLower = matchPart.toLowerCase();
    const idx = lower.lastIndexOf(matchLower);
    if (idx === -1) return wordStr;
    return (
      <>
        {wordStr.slice(0, idx)}
        <span style={{ color: "#d4ff00" }}>{wordStr.slice(idx, idx + matchPart.length)}</span>
        {wordStr.slice(idx + matchPart.length)}
      </>
    );
  }

  const typeMeta = {
    perfect: { label: "Perfekt", bg: "rgba(212,255,0,0.1)", color: "#a8cc00", border: "rgba(212,255,0,0.25)" },
    near:    { label: "Near",    bg: "rgba(255,255,255,0.05)", color: "#777", border: "rgba(255,255,255,0.1)" },
    flow:    { label: "Flow",    bg: "rgba(100,180,255,0.08)", color: "#64b4ff", border: "rgba(100,180,255,0.2)" },
  };

  return (
    <div style={{
      background: "#0a0a0a",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
      color: "#f0f0f0",
      padding: "0 0 60px",
    }}>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* Grid BG */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "linear-gradient(rgba(212,255,0,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(212,255,0,0.015) 1px,transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 760, margin: "0 auto", padding: "0 24px" }}>

        {/* Header */}
        <div style={{ paddingTop: 52, textAlign: "center", marginBottom: 36 }}>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(60px,12vw,96px)",
            lineHeight: 1,
            letterSpacing: "0.04em",
            color: "#d4ff00",
            textShadow: "0 0 60px rgba(212,255,0,0.18)",
          }}>
            <span style={{ color: "#f0f0f0" }}>Shine</span>Rymes
          </div>
          <div style={{ fontSize: 12, color: "#666", letterSpacing: "0.2em", textTransform: "uppercase", marginTop: 10 }}>
            KI-Reimfinder für Deutschrap
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.07)", marginBottom: 32 }} />

        {/* Input */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "#666", marginBottom: 10 }}>
            Wort eingeben
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              ref={inputRef}
              value={word}
              onChange={e => setWord(e.target.value)}
              onKeyDown={e => e.key === "Enter" && findRhymes()}
              placeholder="z.B. Straße, Nacht, Gold, Leben …"
              maxLength={40}
              autoComplete="off"
              spellCheck={false}
              style={{
                flex: 1,
                background: "#111",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#f0f0f0",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 17,
                fontWeight: 500,
                padding: "15px 18px",
                borderRadius: 4,
                outline: "none",
              }}
            />
            <button
              onClick={() => findRhymes()}
              disabled={loading}
              style={{
                background: loading ? "#333" : "#d4ff00",
                color: loading ? "#666" : "#0a0a0a",
                border: "none",
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 22,
                letterSpacing: "0.08em",
                padding: "0 28px",
                borderRadius: 4,
                cursor: loading ? "not-allowed" : "pointer",
                whiteSpace: "nowrap",
                transition: "background 0.15s",
              }}
            >
              {loading ? "..." : "FLOW"}
            </button>
          </div>
        </div>

        {/* Style pills */}
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 28 }}>
          {STYLES.map(s => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              style={{
                background: style === s.id ? "#d4ff00" : "transparent",
                border: `1px solid ${style === s.id ? "#d4ff00" : "rgba(255,255,255,0.12)"}`,
                color: style === s.id ? "#0a0a0a" : "#777",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 12,
                fontWeight: style === s.id ? 600 : 400,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                padding: "6px 13px",
                borderRadius: 2,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", color: "#444", marginBottom: 8 }}>
              Zuletzt gesucht
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {history.map(w => (
                <button
                  key={w}
                  onClick={() => loadHistory(w)}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#666",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 12,
                    padding: "4px 12px",
                    borderRadius: 2,
                    cursor: "pointer",
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <div style={{
              width: "100%", height: 2, background: "rgba(255,255,255,0.07)",
              borderRadius: 1, overflow: "hidden", marginBottom: 20,
            }}>
              <div style={{
                height: "100%", background: "#d4ff00",
                animation: "shimmer 1.4s ease-in-out infinite",
                width: "40%",
              }} />
            </div>
            <div style={{ fontSize: 12, color: "#555", letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Reime werden generiert …
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            background: "rgba(255,68,68,0.08)", border: "1px solid rgba(255,68,68,0.2)",
            color: "#ff8888", padding: "14px 18px", borderRadius: 4, fontSize: 14, marginBottom: 24,
          }}>
            Fehler: {error}
          </div>
        )}

        {/* Results */}
        {rhymes && (
          <>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 18 }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: "0.06em" }}>
                Reime für{" "}
                <span style={{ color: "#d4ff00" }}>{currentWord}</span>
              </div>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                {rhymes.length} Vorschläge
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {rhymes.map((r, i) => {
                const meta = typeMeta[r.type] || typeMeta.near;
                return (
                  <div
                    key={i}
                    style={{
                      background: "#111",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: 3,
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 14,
                      animation: `fadeUp 0.3s ease ${i * 0.04}s both`,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 5, letterSpacing: "0.02em" }}>
                        {highlightMatch(r.word, r.matchPart)}
                      </div>
                      <div style={{ fontSize: 13, color: "#777", lineHeight: 1.55, fontStyle: "italic" }}>
                        {r.example}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 7, flexShrink: 0 }}>
                      <div style={{
                        fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase",
                        padding: "3px 9px", borderRadius: 2,
                        background: meta.bg, color: meta.color, border: `1px solid ${meta.border}`,
                      }}>
                        {meta.label}
                      </div>
                      <div style={{ display: "flex", gap: 3 }}>
                        {[1,2,3,4,5].map(n => (
                          <div key={n} style={{
                            width: 5, height: 5, borderRadius: "50%",
                            background: n <= (r.strength || 3) ? "#d4ff00" : "rgba(255,255,255,0.12)",
                          }} />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Empty state */}
        {!loading && !rhymes && !error && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#333" }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>🎤</div>
            <div style={{ fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Wort eingeben und auf FLOW drücken
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 20 }}>
              {EXAMPLES.map(ex => (
                <button
                  key={ex}
                  onClick={() => { setWord(ex); findRhymes(ex); }}
                  style={{
                    background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
                    color: "#555", fontFamily: "'DM Sans',sans-serif", fontSize: 13,
                    padding: "6px 14px", borderRadius: 2, cursor: "pointer",
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", paddingTop: 52, fontSize: 12, color: "#333", letterSpacing: "0.08em" }}>
          Made for the streets — powered by <span style={{ color: "#d4ff00" }}>KI</span>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { margin-left: 0; width: 30%; }
          50% { margin-left: 35%; width: 30%; }
          100% { margin-left: 100%; width: 0%; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        input:focus { border-color: #d4ff00 !important; box-shadow: 0 0 0 3px rgba(212,255,0,0.08) !important; }
        button:hover { opacity: 0.85; }
      `}</style>
    </div>
  );
}
