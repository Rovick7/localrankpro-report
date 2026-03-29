import { useState } from "react";

const COLORS = {
  navy: "#0B1F3A", gold: "#C9A84C", goldLight: "#E8C97A",
  cream: "#F9F5EE", slate: "#4A5568", green: "#2D7D52", teal: "#1A6B72",
};

const defaultForm = {
  businessName: "", month: "", preparedBy: "",
  totalReviews: "", star5: "", star4: "", star3: "", star2: "", star1: "",
  responsesCompleted: "", responseRate: "",
};

const defaultAI = {
  themes: [], concerns: "", hasConcerns: false,
  sentimentNarrative: "", concernNarrative: "",
  overviewNarrative: "", recommendationsNarrative: [], nextMonthNarrative: "",
};

// ─── API call — goes to our secure serverless route, never exposes the key ───

async function analyzeReviews({ reviews, businessName, month, avgRating, totalReviews, positivePct }) {
  const prompt = `You are a professional reputation management analyst writing a monthly performance report for a business client. Analyze the following customer reviews and return ONLY a valid JSON object — no markdown, no backticks, no explanation.

Business: ${businessName || "the business"}
Month: ${month || "this month"}
Average Rating: ${avgRating}
Total Reviews: ${totalReviews}
Positive Rate: ${positivePct}%

REVIEWS:
${reviews}

Return this exact JSON structure:
{
  "themes": ["theme 1", "theme 2", "theme 3"],
  "concerns": "brief summary of any concerns, or empty string if none",
  "hasConcerns": false,
  "sentimentNarrative": "2-3 sentence paragraph about positive sentiment themes. Professional, client-friendly, warm but businesslike. Do not mention AI.",
  "concernNarrative": "1-2 sentence paragraph diplomatically addressing concerns if any. If none, return empty string.",
  "overviewNarrative": "2-3 sentence executive overview specific to this business and month. Mention the average rating and what reviews reveal. Warm, reassuring, professional.",
  "recommendationsNarrative": [
    {"title": "Recommendation title", "body": "2-sentence explanation tailored to this business review themes"},
    {"title": "Recommendation title", "body": "2-sentence explanation tailored to this business review themes"},
    {"title": "Recommendation title", "body": "2-sentence explanation tailored to this business review themes"}
  ],
  "nextMonthNarrative": "2 sentence forward-looking paragraph specific to what was found in the reviews. Professional and motivating."
}`;

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || `Server error ${response.status}`);
  }

  return response.json();
}

// ─── UI Components ────────────────────────────────────────────────────────────

function StarBar({ count, total, stars, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
      <span style={{ width: 58, fontSize: 11, color: COLORS.slate, fontFamily: "monospace" }}>
        {"★".repeat(stars)}{"☆".repeat(5 - stars)}
      </span>
      <div style={{ flex: 1, background: "#E2E8F0", borderRadius: 4, height: 9, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, background: color, height: "100%", borderRadius: 4, transition: "width 0.8s ease" }} />
      </div>
      <span style={{ width: 26, fontSize: 11, color: COLORS.slate, fontFamily: "monospace", textAlign: "right" }}>{count || 0}</span>
      <span style={{ width: 34, fontSize: 10, color: "#A0AEC0", fontFamily: "monospace" }}>{pct}%</span>
    </div>
  );
}

function Section({ number, title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <div style={{
          width: 26, height: 26, borderRadius: "50%", background: COLORS.gold,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 700, color: COLORS.navy, flexShrink: 0
        }}>{number}</div>
        <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>{title}</h2>
      </div>
      <div style={{ paddingLeft: 36 }}>{children}</div>
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 8, padding: "12px 16px", borderTop: `3px solid ${accent || COLORS.gold}` }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>{value}</div>
      <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slate, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: "#A0AEC0", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: COLORS.navy, marginBottom: 4, letterSpacing: "0.07em", textTransform: "uppercase" }}>{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ width: "100%", padding: "7px 10px", border: "1px solid #CBD5E0", borderRadius: 6, fontSize: 13, color: COLORS.navy, background: "#fff", boxSizing: "border-box", outline: "none", fontFamily: "inherit" }}
      />
    </div>
  );
}

// ─── Report view ─────────────────────────────────────────────────────────────

function Report({ form, ai }) {
  const total = parseInt(form.totalReviews) || 0;
  const s5 = parseInt(form.star5) || 0, s4 = parseInt(form.star4) || 0;
  const s3 = parseInt(form.star3) || 0, s2 = parseInt(form.star2) || 0, s1 = parseInt(form.star1) || 0;
  const positivePct = total > 0 ? Math.round(((s5 + s4) / total) * 100) : 0;
  const avg = total > 0 ? ((s5*5 + s4*4 + s3*3 + s2*2 + s1*1) / total).toFixed(1) : "—";
  const sc = { 5: "#2D7D52", 4: "#48BB78", 3: "#ECC94B", 2: "#ED8936", 1: "#E53E3E" };

  const overview = ai.overviewNarrative ||
    `Your Google Business Profile is one of your most valuable digital assets — and consistent activity is what keeps it performing. This report outlines everything accomplished on your behalf during ${form.month || "this month"}, including review response management, customer sentiment tracking, and profile optimization.`;

  const nextMonth = ai.nextMonthNarrative ||
    `Looking ahead, our focus remains on maintaining a strong response rate and identifying new opportunities to strengthen your profile's visibility. We'll continue monitoring review trends and proactively surfacing insights that help your business grow.`;

  const recs = ai.recommendationsNarrative?.length ? ai.recommendationsNarrative : [
    { title: "Encourage Review Velocity", body: "A simple review request link in your follow-up texts or emails can significantly increase monthly volume and improve your overall star rating over time." },
    { title: "Post Weekly Updates", body: "Brief weekly Google posts signal activity to the algorithm and keep your listing fresh and relevant for new visitors researching your business." },
    { title: "Photo Refresh", body: "Uploading a few new images monthly keeps your listing visually compelling and consistently improves overall profile views." },
  ];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: COLORS.cream, minHeight: "100vh", paddingBottom: 60 }}>

      {/* Report Header */}
      <div style={{ background: COLORS.navy, padding: "36px 48px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", border: `36px solid ${COLORS.gold}15` }} />
        <div style={{ position: "absolute", bottom: -50, right: 90, width: 120, height: 120, borderRadius: "50%", border: `24px solid ${COLORS.gold}10` }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.18em", color: COLORS.gold, fontFamily: "monospace", marginBottom: 10, textTransform: "uppercase" }}>
              LocalRankPro · Reputation Management
            </div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif", lineHeight: 1.25 }}>
              Monthly Business Profile<br />Performance Report
            </h1>
            <div style={{ marginTop: 10, fontSize: 13, color: "#718096" }}>
              {form.month && <span style={{ color: COLORS.goldLight, fontWeight: 600 }}>{form.month}</span>}
              {form.businessName && <span> · {form.businessName}</span>}
            </div>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontSize: 38, fontFamily: "Georgia, serif", color: COLORS.gold, fontWeight: 700 }}>{avg}<span style={{ fontSize: 16 }}>★</span></div>
            <div style={{ fontSize: 10, color: "#718096" }}>Avg. Rating</div>
          </div>
        </div>
      </div>
      <div style={{ height: 3, background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight}, ${COLORS.gold})` }} />

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "36px 28px 0" }}>

        <Section number="1" title="Executive Overview">
          <p style={{ fontSize: 13, lineHeight: 1.8, color: COLORS.slate, margin: 0 }}>{overview}</p>
        </Section>

        <Section number="2" title="Review Activity Summary">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
            <StatCard label="Total Reviews" value={total || "—"} sub="Received this month" accent={COLORS.teal} />
            <StatCard label="Responses Sent" value={form.responsesCompleted || "—"} sub={`${form.responseRate || "—"} rate`} accent={COLORS.green} />
            <StatCard label="Positive Reviews" value={(s5 + s4) || "—"} sub={`${positivePct}% rated 4–5★`} accent={COLORS.gold} />
          </div>
          <div style={{ background: "#fff", borderRadius: 8, padding: "16px 20px", border: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slate, marginBottom: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>Rating Breakdown</div>
            {[5, 4, 3, 2, 1].map(n => (
              <StarBar key={n} count={[s5, s4, s3, s2, s1][5 - n]} total={total} stars={n} color={sc[n]} />
            ))}
          </div>
        </Section>

        <Section number="3" title="Customer Sentiment Insights">
          {ai.themes?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, marginBottom: 8 }}>What customers are celebrating:</div>
              <div>
                {ai.themes.map((t, i) => (
                  <span key={i} style={{ display: "inline-block", padding: "3px 10px", borderRadius: 20, background: COLORS.green + "18", color: COLORS.green, fontSize: 11, fontWeight: 600, marginRight: 6, marginBottom: 4 }}>{t}</span>
                ))}
              </div>
            </div>
          )}
          {ai.sentimentNarrative
            ? <p style={{ fontSize: 13, lineHeight: 1.75, color: COLORS.slate, margin: "10px 0" }}>{ai.sentimentNarrative}</p>
            : <p style={{ fontSize: 12, color: "#A0AEC0", fontStyle: "italic" }}>Paste reviews and click Analyze Reviews on the Edit tab to generate this section.</p>
          }
          {ai.hasConcerns && ai.concernNarrative
            ? (
              <div style={{ background: "#FFFBF0", border: "1px solid #F6D860", borderRadius: 8, padding: "12px 16px", marginTop: 10 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#B7791F", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>Areas to Watch</div>
                <p style={{ fontSize: 12, color: "#744210", margin: 0, lineHeight: 1.7 }}>{ai.concernNarrative}</p>
              </div>
            ) : ai.themes?.length > 0 ? (
              <div style={{ background: "#F0FFF4", border: "1px solid #9AE6B4", borderRadius: 8, padding: "10px 14px", marginTop: 10 }}>
                <p style={{ fontSize: 12, color: COLORS.green, margin: 0, fontWeight: 600 }}>✓ No significant concerns identified this month. Customer feedback remains consistently positive.</p>
              </div>
            ) : null
          }
        </Section>

        <Section number="4" title="Work Completed This Month">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              ["💬", "Responded to Reviews", "Professional, on-brand replies to every review received"],
              ["🎯", "Maintained Brand Tone", "Consistent voice across all customer interactions"],
              ["📊", "Monitored Sentiment", "Tracked themes and flagged trends in real-time"],
              ["⚡", "Optimization Improvements", "Identified profile enhancements for better visibility"],
            ].map(([icon, title, desc], i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 8, padding: "12px 14px", border: "1px solid #E2E8F0" }}>
                <div style={{ fontSize: 16, marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 3 }}>{title}</div>
                <div style={{ fontSize: 11, color: COLORS.slate, lineHeight: 1.55 }}>{desc}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section number="5" title="Optimization Impact">
          <div style={{ background: COLORS.navy, borderRadius: 10, padding: "18px 22px" }}>
            <p style={{ fontSize: 13, lineHeight: 1.8, margin: 0, color: "#CBD5E0" }}>
              Every review response signals to Google that your profile is <strong style={{ color: COLORS.goldLight }}>active, engaged, and trustworthy</strong>. This month's {form.responsesCompleted || "—"} responses at a {form.responseRate || "—"} rate keeps your profile sending the right signals to both potential customers and the Google algorithm — strengthening your local search rankings without spending a dollar on ads.
            </p>
          </div>
        </Section>

        <Section number="6" title="Recommendations">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recs.map(({ title, body }, i) => (
              <div key={i} style={{ display: "flex", gap: 12, background: "#fff", borderRadius: 8, padding: "12px 16px", border: "1px solid #E2E8F0" }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: COLORS.navy, flexShrink: 0 }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 3 }}>{title}</div>
                  <div style={{ fontSize: 11, color: COLORS.slate, lineHeight: 1.65 }}>{body}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section number="7" title="Next Month Focus">
          <div style={{ background: `linear-gradient(135deg, ${COLORS.teal}15, ${COLORS.gold}10)`, border: `1px solid ${COLORS.teal}30`, borderRadius: 8, padding: "16px 20px" }}>
            <p style={{ fontSize: 13, lineHeight: 1.8, color: COLORS.slate, margin: 0 }}>{nextMonth}</p>
          </div>
        </Section>

        <div style={{ borderTop: `2px solid ${COLORS.gold}40`, marginTop: 36, paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>LocalRankPro</div>
            <div style={{ fontSize: 10, color: "#A0AEC0" }}>Reputation Management Services</div>
          </div>
          <div style={{ textAlign: "right" }}>
            {form.preparedBy && <div style={{ fontSize: 11, color: COLORS.slate }}>Prepared by: <strong>{form.preparedBy}</strong></div>}
            <div style={{ fontSize: 10, color: "#A0AEC0" }}>{form.month} Performance Report · Confidential</div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [form, setForm] = useState(defaultForm);
  const [rawReviews, setRawReviews] = useState("");
  const [ai, setAi] = useState(defaultAI);
  const [view, setView] = useState("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analyzed, setAnalyzed] = useState(false);

  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  const s5=parseInt(form.star5)||0, s4=parseInt(form.star4)||0;
  const s3=parseInt(form.star3)||0, s2=parseInt(form.star2)||0, s1=parseInt(form.star1)||0;
  const total = parseInt(form.totalReviews) || 0;
  const positivePct = total > 0 ? Math.round(((s5 + s4) / total) * 100) : 0;
  const avgRating = total > 0 ? ((s5*5+s4*4+s3*3+s2*2+s1*1)/total).toFixed(1) : "—";

  const handleAnalyze = async () => {
    if (!rawReviews.trim()) { setError("Please paste at least one review."); return; }
    setError(""); setLoading(true);
    try {
      const result = await analyzeReviews({ reviews: rawReviews, businessName: form.businessName, month: form.month, avgRating, totalReviews: form.totalReviews, positivePct });
      setAi(result);
      setAnalyzed(true);
    } catch (e) {
      setError("Analysis failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const tabBtn = (label, active, onClick) => (
    <button onClick={onClick} style={{ padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: active ? COLORS.gold : "transparent", color: active ? COLORS.navy : "#718096" }}>
      {label}
    </button>
  );

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: "#F7FAFC" }}>

      {/* Top Nav */}
      <div className="no-print" style={{ background: COLORS.navy, padding: "11px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.gold, fontFamily: "Georgia, serif" }}>LocalRankPro</span>
          <span style={{ fontSize: 10, color: "#4A5568" }}>Report Generator</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {tabBtn("✏️ Edit", view === "form", () => setView("form"))}
          {tabBtn("📄 Preview Report", view === "preview", () => setView("preview"))}
          <button onClick={() => window.print()} style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${COLORS.gold}`, cursor: "pointer", fontSize: 12, fontWeight: 600, background: "transparent", color: COLORS.gold }}>
            🖨 Print / PDF
          </button>
        </div>
      </div>

      {view === "form" ? (
        <div style={{ maxWidth: 700, margin: "24px auto", padding: "0 20px 60px" }}>

          {/* Business Info */}
          <div style={{ background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <h2 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>Business Info</h2>
            <Field label="Business Name" value={form.businessName} onChange={set("businessName")} placeholder="e.g. Sunrise Dental Group" />
            <Field label="Month" value={form.month} onChange={set("month")} placeholder="e.g. March 2026" />
            <Field label="Prepared By" value={form.preparedBy} onChange={set("preparedBy")} placeholder="Your name or team" />
          </div>

          {/* Review Metrics */}
          <div style={{ background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <h2 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>Review Metrics</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Total Reviews" value={form.totalReviews} onChange={set("totalReviews")} placeholder="24" />
              <Field label="Responses Completed" value={form.responsesCompleted} onChange={set("responsesCompleted")} placeholder="22" />
              <Field label="5-Star" value={form.star5} onChange={set("star5")} placeholder="18" />
              <Field label="4-Star" value={form.star4} onChange={set("star4")} placeholder="4" />
              <Field label="3-Star" value={form.star3} onChange={set("star3")} placeholder="1" />
              <Field label="2-Star" value={form.star2} onChange={set("star2")} placeholder="1" />
              <Field label="1-Star" value={form.star1} onChange={set("star1")} placeholder="0" />
              <Field label="Response Rate" value={form.responseRate} onChange={set("responseRate")} placeholder="92%" />
            </div>
          </div>

          {/* AI Sentiment */}
          <div style={{ background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14, border: `2px solid ${analyzed ? COLORS.green + "50" : COLORS.gold + "30"}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 18 }}>✨</span>
              <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: "Georgia, serif" }}>AI Sentiment Analysis</h2>
              {analyzed && <span style={{ fontSize: 10, background: "#F0FFF4", color: COLORS.green, borderRadius: 20, padding: "2px 8px", fontWeight: 700 }}>✓ Done</span>}
            </div>
            <p style={{ fontSize: 11, color: "#718096", marginBottom: 14, lineHeight: 1.6 }}>
              Paste your raw customer reviews below. The AI will read them and auto-write the sentiment narrative, flag any concerns, extract key themes, and tailor the recommendations and next-month focus to match what customers are actually saying.
            </p>
            <textarea
              value={rawReviews}
              onChange={e => setRawReviews(e.target.value)}
              placeholder={`Paste reviews here:\n\n"Amazing experience! Staff was so friendly and welcoming."\n"Quick and professional. Would highly recommend."\n"Wait was a little long but the results were worth it."`}
              rows={9}
              style={{ width: "100%", padding: "10px 12px", border: "1px solid #CBD5E0", borderRadius: 8, fontSize: 12, color: COLORS.navy, background: "#FAFAFA", boxSizing: "border-box", resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.6 }}
            />
            {error && <div style={{ fontSize: 11, color: "#E53E3E", marginTop: 6 }}>{error}</div>}
            <button
              onClick={handleAnalyze}
              disabled={loading}
              style={{ marginTop: 10, padding: "9px 20px", borderRadius: 8, border: "none", background: loading ? "#CBD5E0" : COLORS.gold, color: COLORS.navy, fontSize: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 7 }}
            >
              {loading
                ? <><span style={{ display: "inline-block", width: 12, height: 12, border: `2px solid ${COLORS.navy}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Analyzing...</>
                : "✨ Analyze Reviews"
              }
            </button>

            {analyzed && ai.themes?.length > 0 && (
              <div style={{ marginTop: 16, padding: "12px 14px", background: "#F9F5EE", borderRadius: 8, border: "1px solid #E2D9C8" }}>
                <div style={{ fontSize: 9, fontWeight: 700, color: COLORS.navy, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>Extracted Insights</div>
                <div style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 10, color: COLORS.slate, fontWeight: 600, marginRight: 4 }}>Themes: </span>
                  {ai.themes.map((t, i) => <span key={i} style={{ fontSize: 11, background: COLORS.green + "18", color: COLORS.green, borderRadius: 20, padding: "2px 8px", marginRight: 5, fontWeight: 600 }}>{t}</span>)}
                </div>
                {ai.hasConcerns
                  ? <div style={{ fontSize: 11 }}><span style={{ fontWeight: 600, color: COLORS.slate }}>Concern: </span><span style={{ color: "#B7791F" }}>{ai.concerns}</span></div>
                  : <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 600 }}>✓ No concerns flagged</div>
                }
              </div>
            )}
          </div>

          <button
            onClick={() => setView("preview")}
            style={{ width: "100%", padding: 13, borderRadius: 8, border: "none", background: COLORS.navy, color: COLORS.gold, fontSize: 13, fontWeight: 700, cursor: "pointer" }}
          >
            Generate Report →
          </button>
        </div>
      ) : (
        <Report form={form} ai={ai} />
      )}
    </div>
  );
}
