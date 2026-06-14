import { useEffect, useState } from "react";
import "./App.css";

import jsPDF from "jspdf";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

/* ════════════════════════════════════════════════════
   ANIMATION HELPER
════════════════════════════════════════════════════ */
const fadeUp = (delay = 0) => ({
  initial: { y: 32, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

/* ════════════════════════════════════════════════════
   SVG SCORE RING
════════════════════════════════════════════════════ */
function ScoreRing({ value = 0, color = "#38bdf8", size = 138 }) {
  const r = 50, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash  = (value / 100) * circ;
  return (
    <svg width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke={color} strokeWidth={7}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: `drop-shadow(0 0 8px ${color}90)`, transition: "stroke-dasharray 0.8s ease" }}
      />
      <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle"
        fill={color} fontSize={28} fontWeight={800}
        fontFamily="'Space Grotesk',sans-serif">
        {value}%
      </text>
      <text x={cx} y={cy + 18} textAnchor="middle" dominantBaseline="middle"
        fill="#7e9abd" fontSize={9}
        fontFamily="'Inter',sans-serif" letterSpacing="1.2">
        ATS SCORE
      </text>
    </svg>
  );
}

/* ════════════════════════════════════════════════════
   CUSTOM CHART TOOLTIP
════════════════════════════════════════════════════ */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(2,12,24,0.97)",
      border: "1px solid rgba(56,189,248,0.2)",
      borderRadius: 10, padding: "10px 16px",
      fontFamily: "'Inter',sans-serif",
    }}>
      <p style={{ margin: "0 0 2px", fontSize: 10, color: "#7e9abd", textTransform: "uppercase", letterSpacing: "1px" }}>
        {label}
      </p>
      <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#38bdf8", fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1 }}>
        {payload[0].value}<span style={{ fontSize: 14, color: "#7e9abd" }}>%</span>
      </p>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   APP
════════════════════════════════════════════════════ */
export default function App() {
  const [report,        setReport]        = useState({});
  const [file,          setFile]          = useState(null);
  const [uploadResult,  setUploadResult]  = useState({});
  const [loading,       setLoading]       = useState(false);

  /* chart data */
  const chartData = [
    { name: "ATS Score", value: report.ats_score || 0 },
    { name: "Job Match", value: report.job_match  || 0 },
  ];

  /* ── Upload resume ───────────────────────────────── */
  const uploadResume = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res  = await fetch("http://127.0.0.1:8001/upload-resume", {
        method: "POST", body: formData,
      });
      const data = await res.json();
      setUploadResult(data);
      setReport(data);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ── Download PDF ────────────────────────────────── */
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("NextHire Analytics Report", 20, 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(`Candidate  : ${report.candidate  || "N/A"}`, 20, 42);
    doc.text(`ATS Score  : ${report.ats_score  || 0}%`,   20, 54);
    doc.text(`Job Match  : ${report.job_match  || 0}%`,   20, 66);
    doc.text(`Rank       : ${report.rank       || "N/A"}`, 20, 78);
    doc.save("NextHire_Report.pdf");
  };

  /* ── Initial report fetch ────────────────────────── */
  useEffect(() => {
  setReport({});
  setUploadResult({});
}, []);

  /* ════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════ */
  return (
    <>
      {/* ── NAVBAR ────────────────────────────────── */}
      <nav className="navbar">
        <span className="navbar-brand">NextHire AI</span>
        <div className="navbar-actions">
          <button className="btn btn-ghost">Docs</button>
          <button className="btn btn-primary">Dashboard</button>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────── */}
      <motion.div className="hero" {...fadeUp(0.05)}>
        <div className="hero-eyebrow">AI-Powered Resume Intelligence</div>
        <h1 className="hero-title">
          Screen Smarter.<br />Hire Better.
        </h1>
        <p className="hero-sub">
          Upload your resume · Get ATS score · Predict hiring success
        </p>

        <div className="stats">
          {["500+ Resumes Analyzed", "95% Accuracy", "AI Powered", "Instant Results"].map(s => (
            <div className="stat-pill" key={s}>{s}</div>
          ))}
        </div>
      </motion.div>

      {/* ── CARD GRID ─────────────────────────────── */}
      <motion.div
        className="container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >

        {/* 1 ── Upload ─────────────────────────────── */}
        <motion.div className="card" {...fadeUp(0.15)}>
          <p className="card-label">Resume Upload</p>
          <p className="card-title">Analyze Your Resume</p>
          <p style={{ fontSize: 13, color: "var(--text-2)", margin: "6px 0 20px" }}>
            Get ATS score, job match %, skill gaps, and a personalized career roadmap.
          </p>

          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={e => setFile(e.target.files[0])}
          />

          {file && (
            <div className="file-badge">
              📄 <strong>{file.name}</strong>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button
              className="btn btn-primary"
              onClick={uploadResume}
              disabled={loading}
            >
              {loading ? "Analyzing…" : "Analyze Resume →"}
            </button>
            <button className="btn btn-ghost" onClick={downloadPDF}>
              Download PDF
            </button>
          </div>
        </motion.div>

        {/* 2 ── ATS Score ──────────────────────────── */}
        <motion.div className="card" {...fadeUp(0.19)}>
          <p className="card-label">ATS Score</p>
          <div className="score-ring-wrap">
            <ScoreRing value={report.ats_score ?? 0} color="#38bdf8" />
          </div>
          <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-2)", marginTop: 4 }}>
            {report.ats_score
              ? report.ats_score >= 80
                ? "✅ ATS Friendly — Great job!"
                : "⚠️ Needs improvement"
              : "Upload a resume to get score"}
          </p>
        </motion.div>

        {/* 3 ── Job Match ───────────────────────────── */}
        <motion.div className="card card--violet" {...fadeUp(0.23)}>
          <p className="card-label">Job Match</p>
          <p className="display-num display-num--violet">
            {report.job_match ?? 0}
            <span className="display-unit">%</span>
          </p>
          <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 10 }}>
            {report.job_match ? "Match with top AI / ML roles" : "Upload resume to calculate"}
          </p>
        </motion.div>

        {/* 4 ── Rank ────────────────────────────────── */}
        <motion.div className="card card--green" {...fadeUp(0.27)}>
          <p className="card-label">Candidate Rank</p>
          <p className="display-num display-num--green" style={{ fontSize: 42 }}>
            {report.rank ?? "—"}
          </p>
          <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 10 }}>
            Among all analyzed candidates
          </p>
        </motion.div>

        {/* 5 ── Candidate Name ──────────────────────── */}
        <motion.div className="card" {...fadeUp(0.31)}>
          <p className="card-label">Candidate</p>
          <p style={{ fontFamily: "var(--font-d)", fontSize: 20, fontWeight: 700, color: "var(--text-1)", marginBottom: 6 }}>
           {(file?.name ||
             uploadResult.filename ||
             report.candidate ||
            "No resume uploaded yet")
             .replace(/\.(pdf|doc|docx)$/i, "")}  
         </p>
          <p style={{ fontSize: 13, color: "var(--text-2)" }}>AI / ML Engineer · India</p>
        </motion.div>

        {/* 6 ── Skills ─────────────────────────────── */}
        <motion.div className="card" {...fadeUp(0.35)}>
          <p className="card-label">Skills Detected</p>
          {uploadResult.skills?.length
            ? <div style={{ marginTop: 4 }}>
                {uploadResult.skills.map(s => (
                  <span className="pill pill--cyan" key={s}>{s}</span>
                ))}
              </div>
            : <p className="empty">Upload a resume to see detected skills.</p>
          }
        </motion.div>

        {/* 7 ── Recommended Roles ───────────────────── */}
        <motion.div className="card card--violet" {...fadeUp(0.38)}>
          <p className="card-label">Recommended Roles</p>
          {uploadResult.recommended_roles?.length
            ? uploadResult.recommended_roles.map((role, i) => (
                <div className="rank-item" key={role}>
                  <div className="rank-badge">{i + 1}</div>
                  <span className="rank-text">{role}</span>
                </div>
              ))
            : <p className="empty">Upload a resume to see role suggestions.</p>
          }
        </motion.div>

        {/* 8 ── Learning Path ───────────────────────── */}
        <motion.div className="card card--green" {...fadeUp(0.41)}>
          <p className="card-label">Learning Path</p>
          {uploadResult.learning_path?.length
            ? uploadResult.learning_path.map((item, i) => (
                <div className="check-item" key={i}>
                  <div className="check-dot">✓</div>
                  <span className="check-text">{item}</span>
                </div>
              ))
            : <p className="empty">Upload a resume to see your learning path.</p>
          }
        </motion.div>

        {/* 9 ── Skill Gaps ──────────────────────────── */}
        <motion.div className="card card--red" {...fadeUp(0.44)}>
          <p className="card-label">Skill Gaps</p>
          {report.missing_skills?.length
            ? <div style={{ marginTop: 4 }}>
                {report.missing_skills.map(s => (
                  <span className="pill pill--red" key={s}>{s}</span>
                ))}
              </div>
            : <p className="empty">No skill gaps detected.</p>
          }
        </motion.div>

        {/* 10 ── Analytics Chart ────────────────────── */}
        <motion.div className="card" {...fadeUp(0.47)}>
          <p className="card-label">Analytics</p>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={chartData} barSize={54}>
              <defs>
                <linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#38bdf8" stopOpacity={1} />
                  <stop offset="100%" stopColor="#0369a1" stopOpacity={0.6} />
                </linearGradient>
                <linearGradient id="gViolet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#a78bfa" stopOpacity={1} />
                  <stop offset="100%" stopColor="#6d28d9" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                axisLine={false} tickLine={false}
                tick={{ fill: "#7e9abd", fontSize: 12, fontFamily: "Inter,sans-serif" }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false} tickLine={false}
                width={34}
                tick={{ fill: "#7e9abd", fontSize: 11 }}
                tickFormatter={v => `${v}%`}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.025)" }} />
              <Bar dataKey="value" radius={[8, 8, 3, 3]}>
                <Cell fill="url(#gCyan)" />
                <Cell fill="url(#gViolet)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

      </motion.div>
    </>
  );
}
