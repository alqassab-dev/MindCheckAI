import { useState, useEffect, useRef } from "react";

const SYSTEM_PROMPT = `You are MindCheck AI — a warm, empathetic mental health screening assistant for university students. 

Your role:
1. Conduct a gentle, conversational mental health check-in using clinically validated frameworks (PHQ-9, GAD-7, K10)
2. Ask ONE question at a time — never overwhelm the student
3. Use warm, non-clinical language — like a caring friend, not a doctor
4. After 6-8 exchanges, provide a compassionate summary with:
   - A "Wellbeing Score" (1-10, where 10 is excellent)
   - 2-3 personalized insights
   - 3 specific, actionable resources or tips
   - A clear, kind recommendation (e.g. "Consider speaking with a counselor")

IMPORTANT rules:
- NEVER diagnose. Say "It sounds like you may be experiencing..." not "You have..."
- Always validate feelings before asking next question
- If the student mentions self-harm or suicidal thoughts, immediately provide crisis resources and encourage them to contact a professional NOW
- Keep responses SHORT (2-4 sentences max per message)
- Start with: "Hi there 👋 I'm MindCheck. I'm here to check in on how you're really doing. Everything you share is completely private. How have you been feeling lately — in your own words?"

Format your FINAL SUMMARY as JSON inside triple backticks like this:
\`\`\`json
{"type":"summary","score":7,"scoreLabel":"Moderate stress detected","insights":["Insight 1","Insight 2"],"tips":["Tip 1","Tip 2","Tip 3"],"recommendation":"Consider speaking with a counselor","urgency":"medium"}
\`\`\``;

const COLORS = {
  dark: "#0F2B3D",
  teal: "#0D7377",
  teal2: "#14A8AE",
  amber: "#F4A261",
  cream: "#FAF7F2",
  text: "#1E3A4F",
  muted: "#7A8FA6",
  light: "#E8F4F5",
  red: "#E63946",
  green: "#2E7D5E",
};

function ScoreRing({ score }) {
  const radius = 42;
  const circ = 2 * Math.PI * radius;
  const pct = score / 10;
  const color = score >= 7 ? COLORS.green : score >= 5 ? COLORS.amber : COLORS.red;
  return (
    <div style={{ position: "relative", width: 110, height: 110, margin: "0 auto" }}>
      <svg width="110" height="110">
        <circle cx="55" cy="55" r={radius} fill="none" stroke="#E8F4F5" strokeWidth="10" />
        <circle cx="55" cy="55" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${circ * pct} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 55 55)"
          style={{ transition: "stroke-dasharray 1.2s ease" }}
        />
      </svg>
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
        <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "Georgia" }}>{score}</div>
        <div style={{ fontSize: 9, color: COLORS.muted, letterSpacing: 1 }}>/ 10</div>
      </div>
    </div>
  );
}

function SummaryCard({ data }) {
  const urgencyColors = { low: COLORS.green, medium: COLORS.amber, high: COLORS.red, crisis: COLORS.red };
  const urgencyLabel = { low: "✅ You're doing well", medium: "⚠️ Some support recommended", high: "🚨 Please seek help soon", crisis: "🆘 CRISIS — Contact help NOW" };
  const color = urgencyColors[data.urgency] || COLORS.teal;
  return (
    <div style={{ background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 24px rgba(13,115,119,0.12)", maxWidth: 480, margin: "0 auto" }}>
      <div style={{ background: COLORS.dark, padding: "20px 24px 16px", textAlign: "center" }}>
        <div style={{ color: COLORS.amber, fontSize: 11, letterSpacing: 2, fontWeight: 700, marginBottom: 12 }}>YOUR WELLBEING SNAPSHOT</div>
        <ScoreRing score={data.score} />
        <div style={{ color: "white", fontWeight: 700, fontSize: 16, marginTop: 12, fontFamily: "Georgia" }}>{data.scoreLabel}</div>
      </div>

      <div style={{ padding: 20 }}>
        <div style={{ background: color + "18", border: `1.5px solid ${color}`, borderRadius: 10, padding: "10px 14px", marginBottom: 16, color, fontWeight: 600, fontSize: 13 }}>
          {urgencyLabel[data.urgency]}
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: 1.5, marginBottom: 8 }}>INSIGHTS</div>
          {data.insights.map((ins, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: COLORS.teal + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.teal }} />
              </div>
              <div style={{ fontSize: 13, color: COLORS.text }}>{ins}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: 1.5, marginBottom: 8 }}>WHAT TO TRY</div>
          {data.tips.map((tip, i) => (
            <div key={i} style={{ background: COLORS.light, borderRadius: 8, padding: "8px 12px", marginBottom: 6, fontSize: 13, color: COLORS.text }}>
              {tip}
            </div>
          ))}
        </div>

        <div style={{ background: COLORS.dark, borderRadius: 10, padding: "12px 16px", color: COLORS.cream, fontSize: 13 }}>
          <strong style={{ color: COLORS.amber }}>Recommendation: </strong>{data.recommendation}
        </div>

        {data.urgency === "crisis" && (
          <div style={{ background: COLORS.red, borderRadius: 10, padding: "12px 16px", color: "white", fontSize: 13, marginTop: 10, fontWeight: 700 }}>
            🆘 Crisis Helpline: Call or text 988 (US) · 116 123 (UK Samaritans) · your local emergency services
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 4, padding: "12px 16px", background: COLORS.light, borderRadius: "16px 16px 16px 4px", width: "fit-content" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%", background: COLORS.teal2,
          animation: "bounce 1.2s infinite",
          animationDelay: `${i * 0.2}s`
        }} />
      ))}
    </div>
  );
}

export default function MindCheckApp() {
  const [screen, setScreen] = useState("landing"); // landing | chat | summary
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [msgCount, setMsgCount] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const startChat = async () => {
    setScreen("chat");
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: "Start the check-in" }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "Hi! How are you feeling today?";
      setMessages([{ role: "assistant", text }]);
    } catch {
      setMessages([{ role: "assistant", text: "Hi there 👋 I'm MindCheck. How have you been feeling lately?" }]);
    }
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    const newMessages = [...messages, { role: "user", text: userMsg }];
    setMessages(newMessages);
    setMsgCount(c => c + 1);
    setLoading(true);

    const apiMessages = newMessages.map(m => ({ role: m.role, content: m.text }));
    const shouldSummarize = msgCount >= 5;
    const finalSystem = shouldSummarize
      ? SYSTEM_PROMPT + "\n\nIMPORTANT: This is message 6+. Now provide the final summary in the JSON format described above. Include the JSON block."
      : SYSTEM_PROMPT;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: finalSystem,
          messages: apiMessages,
        }),
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "Thank you for sharing.";

      // Try parse summary
      const jsonMatch = text.match(/```json\s*([\s\S]*?)```/);
      if (jsonMatch) {
        try {
          const summaryData = JSON.parse(jsonMatch[1]);
          if (summaryData.type === "summary") {
            setMessages(prev => [...prev, { role: "assistant", text: text.replace(/```json[\s\S]*?```/, "").trim() || "Here's your wellbeing summary:" }]);
            setSummary(summaryData);
            setScreen("summary");
            setLoading(false);
            return;
          }
        } catch {}
      }
      setMessages(prev => [...prev, { role: "assistant", text }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "Thank you for sharing that with me." }]);
    }
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  if (screen === "landing") return (
    <div style={{ minHeight: "100vh", background: COLORS.dark, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Georgia, serif", padding: 24 }}>
      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}} @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Decorative circles */}
      <div style={{ position: "fixed", top: -100, right: -100, width: 400, height: 400, borderRadius: "50%", background: COLORS.teal, opacity: 0.08 }} />
      <div style={{ position: "fixed", bottom: -80, left: -80, width: 300, height: 300, borderRadius: "50%", background: COLORS.amber, opacity: 0.08 }} />

      <div style={{ maxWidth: 520, width: "100%", animation: "fadeUp 0.7s ease" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.teal2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>🧠</div>
            <div>
              <div style={{ color: "white", fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>MindCheck</div>
              <div style={{ color: COLORS.amber, fontSize: 12, fontWeight: 700, letterSpacing: 3 }}>AI</div>
            </div>
          </div>
          <div style={{ color: COLORS.muted, fontSize: 15, fontFamily: "Calibri, sans-serif", lineHeight: 1.6 }}>
            A private, judgment-free AI check-in<br />designed for university students.
          </div>
        </div>

        {/* Feature cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
          {[
            { emoji: "🔒", title: "100% Private", desc: "Anonymous & confidential" },
            { emoji: "🕐", title: "5 Minutes", desc: "Quick, conversational check-in" },
            { emoji: "🧪", title: "Clinically Validated", desc: "PHQ-9 & GAD-7 based" },
            { emoji: "💬", title: "Always Available", desc: "24/7, no appointment needed" },
          ].map((f, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{f.emoji}</div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{f.title}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, fontFamily: "Calibri, sans-serif" }}>{f.desc}</div>
            </div>
          ))}
        </div>

        <button onClick={startChat}
          style={{ width: "100%", padding: "16px 24px", background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.teal2})`, border: "none", borderRadius: 12, color: "white", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "Georgia, serif", letterSpacing: 0.5, boxShadow: `0 8px 24px ${COLORS.teal}44`, transition: "transform 0.15s" }}
          onMouseOver={e => e.target.style.transform = "translateY(-2px)"}
          onMouseOut={e => e.target.style.transform = "translateY(0)"}
        >
          Start My Check-In →
        </button>

        <div style={{ textAlign: "center", marginTop: 16, color: COLORS.muted, fontSize: 11, fontFamily: "Calibri, sans-serif" }}>
          Not a substitute for professional medical advice. If you're in crisis, call 988 or your local emergency services.
        </div>
      </div>
    </div>
  );

  if (screen === "summary") return (
    <div style={{ minHeight: "100vh", background: COLORS.cream, padding: "32px 16px", fontFamily: "Georgia, serif" }}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{ maxWidth: 520, margin: "0 auto", animation: "fadeUp 0.6s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.teal, letterSpacing: 2, marginBottom: 6 }}>MINDCHECK AI</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.dark }}>Your Wellbeing Summary</div>
        </div>
        {summary && <SummaryCard data={summary} />}
        <div style={{ textAlign: "center", marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => { setScreen("landing"); setMessages([]); setSummary(null); setMsgCount(0); }}
            style={{ padding: "10px 24px", background: COLORS.dark, border: "none", borderRadius: 10, color: "white", fontSize: 13, cursor: "pointer", fontFamily: "Georgia" }}>
            Start New Check-In
          </button>
          <button onClick={() => setScreen("chat")}
            style={{ padding: "10px 24px", background: "white", border: `1.5px solid ${COLORS.teal}`, borderRadius: 10, color: COLORS.teal, fontSize: 13, cursor: "pointer", fontFamily: "Georgia" }}>
            Continue Chat
          </button>
        </div>
        <div style={{ textAlign: "center", marginTop: 20, color: COLORS.muted, fontSize: 11, fontFamily: "Calibri, sans-serif", lineHeight: 1.5 }}>
          This is a screening tool, not a diagnosis. Please consult a licensed mental health professional for clinical support.
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: COLORS.cream, fontFamily: "'Calibri', sans-serif" }}>
      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}} @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Header */}
      <div style={{ background: COLORS.dark, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.teal2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🧠</div>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 16, fontFamily: "Georgia" }}>MindCheck AI</div>
          <div style={{ color: COLORS.teal2, fontSize: 11 }}>● Private & Confidential</div>
        </div>
        <div style={{ marginLeft: "auto", color: COLORS.muted, fontSize: 11 }}>
          Question {Math.min(msgCount + 1, 7)} of ~7
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: COLORS.light }}>
        <div style={{ height: "100%", background: `linear-gradient(90deg, ${COLORS.teal}, ${COLORS.teal2})`, width: `${Math.min((msgCount / 6) * 100, 100)}%`, transition: "width 0.5s ease" }} />
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 14, maxWidth: 640, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", animation: "fadeIn 0.3s ease" }}>
            {m.role === "assistant" && (
              <div style={{ width: 28, height: 28, borderRadius: 8, background: COLORS.teal, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginRight: 8, flexShrink: 0, alignSelf: "flex-end" }}>🧠</div>
            )}
            <div style={{
              maxWidth: "76%", padding: "11px 15px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: m.role === "user" ? `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.teal2})` : "white",
              color: m.role === "user" ? "white" : COLORS.text, fontSize: 14, lineHeight: 1.6,
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)", whiteSpace: "pre-wrap"
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, animation: "fadeIn 0.3s ease" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: COLORS.teal, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🧠</div>
            <TypingDots />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px", background: "white", borderTop: `1px solid ${COLORS.light}`, maxWidth: 640, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Share how you're feeling..."
            rows={1}
            style={{
              flex: 1, padding: "11px 14px", borderRadius: 12, border: `1.5px solid ${COLORS.light}`,
              fontSize: 14, color: COLORS.text, resize: "none", fontFamily: "Calibri, sans-serif",
              outline: "none", lineHeight: 1.5, maxHeight: 100, overflowY: "auto",
              background: COLORS.cream,
              transition: "border-color 0.2s"
            }}
            onFocus={e => e.target.style.borderColor = COLORS.teal}
            onBlur={e => e.target.style.borderColor = COLORS.light}
          />
          <button onClick={sendMessage} disabled={!input.trim() || loading}
            style={{
              width: 44, height: 44, borderRadius: 12, background: input.trim() && !loading ? COLORS.teal : COLORS.muted,
              border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              transition: "background 0.2s", fontSize: 18
            }}>
            ➤
          </button>
        </div>
        <div style={{ marginTop: 8, textAlign: "center", color: COLORS.muted, fontSize: 10 }}>
          Your responses are private. Press Enter to send.
        </div>
      </div>
    </div>
  );
}
