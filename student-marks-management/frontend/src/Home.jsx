import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell,
  PieChart, Pie, Tooltip, CartesianGrid
} from "recharts";

/* ── colour tokens ── */
const C = {
  sidebarBg:   "#2C1A0E",
  dark:        "#3D2B1F",
  med:         "#7A5C44",
  accent:      "#B87340",
  accentLight: "#D4956A",
  pageBg:      "#EFE6D8",
  card:        "#FAF4EC",
  border:      "#DDC9AE",
  barActive:   "#7A5030",
  barIdle:     "#C9A882",
  green:       "#4E8C5F",
  red:         "#C75B5B",
  piePass:     "#5C3D2E",
  pieFail:     "#C9915A",
};

/* ── keyframes ── */
const CSS = `
@keyframes sideSlide {
  from { transform: translateX(-100%); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}
@keyframes fadeUp {
  from { transform: translateY(28px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes scaleIn {
  from { transform: scale(0.92); opacity: 0; }
  to   { transform: scale(1);    opacity: 1; }
}
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(184,115,64,0.0); }
  50%       { box-shadow: 0 0 0 6px rgba(184,115,64,0.18); }
}
@keyframes countUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes barGrow {
  from { transform: scaleY(0); transform-origin: bottom; }
  to   { transform: scaleY(1); transform-origin: bottom; }
}
@keyframes spinIn {
  from { transform: rotate(-90deg) scale(0.7); opacity: 0; }
  to   { transform: rotate(0deg) scale(1);     opacity: 1; }
}
@keyframes slideRight {
  from { transform: translateX(-18px); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.stat-card {
  transition: transform 0.22s ease, box-shadow 0.22s ease;
  cursor: default;
}
.stat-card:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 8px 24px rgba(61,43,31,0.13);
}
.nav-btn {
  transition: background 0.18s, color 0.18s, transform 0.15s;
}
.nav-btn:hover {
  transform: translateX(3px);
}
.action-btn {
  transition: transform 0.18s ease, background 0.18s ease;
}
.action-btn:hover {
  transform: scale(1.04);
}
.action-btn:active {
  transform: scale(0.97);
}
.chart-card {
  transition: box-shadow 0.2s ease;
}
.chart-card:hover {
  box-shadow: 0 6px 20px rgba(61,43,31,0.10);
}
`;

/* ── API Service ── */
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("authToken");
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

const StudentAPI = {
  getAll:              () => apiFetch("/students"),
  getStats:            () => apiFetch("/students/stats"),
  getSemesterAverages: () => apiFetch("/students/semester-averages"),
};

/* ── counter hook ── */
function useCountUp(target, duration = 1200, delay = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf, start;
    const t = setTimeout(() => {
      const run = (ts) => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(target * ease));
        if (p < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, delay);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [target, duration, delay]);
  return val;
}

function AnimatedStat({ raw, delay }) {
  const num = parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  const suffix = String(raw).replace(/[0-9.,]/g, "");
  const prefix = String(raw).startsWith("+") ? "+" : "";
  const counted = useCountUp(num, 1100, delay);
  const display = Number.isInteger(num) ? counted.toLocaleString() : counted.toFixed(1);
  return <span style={{ animation: `countUp 0.5s ease ${delay}ms both` }}>{prefix}{display}{suffix}</span>;
}

/* ── SVG icon helper ── */
const Icon = ({ d, size = 18, color = C.dark, sw = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const IC = {
  grid:   "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  pen:    "M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z",
  chart:  "M3 3v18h18M7 16l4-4 4 4 5-5",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  users:  "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm8 4a3 3 0 00-3-3",
  book:   "M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 004 17V5a2 2 0 012-2h14v14H6.5",
  trend:  "M23 6l-9.5 9.5-5-5L1 18",
  trophy: "M8 21h8m-4-4v4M5 3H3v4a7 7 0 0014 0V3h-2M5 3h14",
  plus:   "M12 5v14M5 12h14",
  eye:    "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zm11-3a3 3 0 100 6 3 3 0 000-6z",
  alert:  "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01",
  refresh:"M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
};

const navItems = [
  { iconKey: "grid",  label: "Dashboard", path: "/home"   },
  { iconKey: "pen",   label: "Add Marks", path: "/form"   },
  { iconKey: "chart", label: "Reports",   path: "/report" },
];

const semesterKeys = ["S1","S2","S3","S4","S5","S6","S7","S8"];

/* ── animated bar shape ── */
const AnimatedBar = (props) => {
  const { x, y, width, height, fill } = props;
  return (
    <rect x={x} y={y} width={width} height={height} fill={fill} rx={4}
      style={{
        transformOrigin: `${x + width / 2}px ${y + height}px`,
        animation: "barGrow 0.7s cubic-bezier(0.34,1.56,0.64,1) both"
      }} />
  );
};

/* ═══════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════ */

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [stats, setStats] = useState(null);
  const [semesterAvgs, setSemesterAvgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState({ name: "Admin User", role: "Administrator" });

  /* load user from session */
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser({
          name: parsed.fullName || parsed.name || "Admin User",
          role: parsed.role || "Administrator",
        });
      }
    } catch { /* ignore */ }
  }, []);

  /* fetch data — only the two endpoints that exist on the server */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, semData] = await Promise.all([
        StudentAPI.getStats(),
        StudentAPI.getSemesterAverages(),
      ]);
      setStats(statsData);
      setSemesterAvgs(semData);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── bar chart data from API ── */
  const barDataFull = useMemo(() => {
    if (semesterAvgs.length > 0) {
      return semesterAvgs.map(item => ({
        s:   item.semester,
        val: parseFloat(Number(item.average).toFixed(1)),
      }));
    }
    return semesterKeys.map(s => ({ s, val: 0 }));
  }, [semesterAvgs]);

  /* ── pie chart: overall pass / fail ── */
  const pieData = useMemo(() => [
    { name: "Pass", value: stats?.passCount || 0, color: C.piePass },
    { name: "Fail", value: stats?.failCount || 0, color: C.pieFail },
  ], [stats]);

  /* ── derived stats ── */
  const derivedStats = useMemo(() => ({
    totalStudents:  stats?.totalStudents  || 0,
    avgOverall:     parseFloat(Number(stats?.avgOverall || 0).toFixed(1)),
    passCount:      stats?.passCount      || 0,
    failCount:      stats?.failCount      || 0,
    passPercentage: parseFloat(Number(stats?.passPercentage || 0).toFixed(1)),
    totalSubjects:  stats?.totalSubjects  || 40,
  }), [stats]);

  /* ── stat cards ── */
  const statCards = useMemo(() => [
    { iconKey: "users",  label: "Total Students",     value: derivedStats.totalStudents.toLocaleString(), change: "Active enrolled students" },
    { iconKey: "book",   label: "Total Subjects",     value: derivedStats.totalSubjects.toString(),       change: "8 semesters × 5 subjects" },
    { iconKey: "trend",  label: "Average Percentage", value: `${derivedStats.avgOverall}%`,               change: "Overall across all students" },
    { iconKey: "trophy", label: "Pass Percentage",    value: `${derivedStats.passPercentage}%`,           change: `${derivedStats.passCount} of ${derivedStats.totalStudents} passed` },
  ], [derivedStats]);

  const handleNav = (item) => { setActiveNav(item.label); navigate(item.path); };
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  /* ── Loading Screen ── */
  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: C.pageBg, flexDirection: "column", gap: 16 }}>
        <style>{CSS}</style>
        <div style={{ width: 50, height: 50, borderRadius: "50%", border: `3px solid ${C.border}`, borderTopColor: C.accent, animation: "spin 0.8s linear infinite" }} />
        <p style={{ color: C.med, fontSize: 13, fontFamily: "'Georgia', serif" }}>Loading dashboard data…</p>
      </div>
    );
  }

  /* ── Error Screen ── */
  if (error) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: C.pageBg, flexDirection: "column", gap: 20, padding: 24 }}>
        <style>{CSS}</style>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(199,91,91,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={IC.alert} size={28} color={C.red} />
        </div>
        <div style={{ textAlign: "center", maxWidth: 400 }}>
          <h2 style={{ margin: "0 0 8px", color: C.dark, fontSize: 18, fontFamily: "'Georgia', serif" }}>Failed to Load Data</h2>
          <p style={{ margin: 0, color: C.med, fontSize: 13, lineHeight: 1.6, fontFamily: "'Georgia', serif" }}>{error}</p>
        </div>
        <button className="action-btn" onClick={fetchData} style={{
          background: C.accent, color: "#fff", border: "none", borderRadius: 8,
          padding: "10px 20px", fontSize: 13, cursor: "pointer", fontFamily: "'Georgia', serif",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <Icon d={IC.refresh} size={14} color="#fff" /> Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={{ display: "flex", margin: 0, padding: 0, minHeight: "100vh", width: "100%", background: C.pageBg, fontFamily: "'Georgia', serif", boxSizing: "border-box" }}>

        {/* ── Sidebar ── */}
        <aside style={{ width: 220, background: C.sidebarBg, display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 10, animation: "sideSlide 0.55s cubic-bezier(0.22,1,0.36,1) both" }}>
          <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, animation: "fadeIn 0.6s ease 0.3s both" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, animation: "spinIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s both" }}>🎓</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>Student Marks</div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10 }}>Management System</div>
              </div>
            </div>
          </div>

          <nav style={{ flex: 1, padding: "18px 12px 0" }}>
            {navItems.map((item, i) => {
              const active = activeNav === item.label;
              return (
                <button key={item.label} className="nav-btn" onClick={() => handleNav(item)} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                  background: active ? "rgba(184,115,64,0.22)" : "transparent",
                  color: active ? C.accentLight : "rgba(255,255,255,0.55)",
                  fontSize: 13, fontFamily: "'Georgia', serif", textAlign: "left", marginBottom: 4,
                  animation: `slideRight 0.45s ease ${0.45 + i * 0.08}s both`,
                  ...(active ? { animation: `slideRight 0.45s ease ${0.45 + i * 0.08}s both, pulse 2.4s ease 1.2s infinite` } : {}),
                }}>
                  <Icon d={IC[item.iconKey]} size={16} color={active ? C.accentLight : "rgba(255,255,255,0.55)"} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div style={{ margin: "0 12px 14px", padding: "12px 14px", borderRadius: 10, background: "rgba(184,115,64,0.14)", border: "1px solid rgba(184,115,64,0.28)", animation: "fadeUp 0.5s ease 0.7s both" }}>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>Academic Year</div>
            <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, marginTop: 3 }}>2024 – 2025</div>
          </div>

          <div style={{ margin: "0 12px 14px", padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: 10, animation: "fadeUp 0.5s ease 0.78s both" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700 }}>{user.name.charAt(0)}</div>
            <div>
              <div style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{user.name}</div>
              <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}>{user.role}</div>
            </div>
          </div>

          <button className="action-btn" onClick={handleLogout} style={{
            margin: "0 12px 20px", padding: "10px 14px", borderRadius: 8, border: "none",
            background: "rgba(199,91,91,0.18)", color: "#D4956A", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontFamily: "'Georgia', serif",
            animation: "fadeUp 0.5s ease 0.86s both",
          }}>
            <Icon d={IC.logout} size={16} color="#D4956A" /> Logout
          </button>
        </aside>

        {/* ── Main ── */}
        <main style={{ marginLeft: 220, flex: 1, padding: "24px 24px 36px 24px", minHeight: "100vh", boxSizing: "border-box", background: C.pageBg }}>

          {/* Welcome Banner */}
          <div style={{ borderRadius: 16, marginBottom: 22, overflow: "hidden", position: "relative", minHeight: 200, display: "flex", alignItems: "center", animation: "scaleIn 0.6s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "url('https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&auto=format&fit=crop')", backgroundSize: "cover", backgroundPosition: "center 40%" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,rgba(44,26,14,0.84)0%,rgba(61,43,31,0.72)45%,rgba(184,115,64,0.38)100%)" }} />

            <div style={{ position: "relative", zIndex: 2, padding: "32px 36px", flex: 1, animation: "fadeUp 0.7s ease 0.5s both" }}>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, marginBottom: 4 }}>Welcome back,</div>
              <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#fff" }}>{user.name}</h1>
              <p style={{ margin: "0 0 22px", color: "rgba(255,255,255,0.75)", fontSize: 13, maxWidth: 380, lineHeight: 1.7 }}>
                Manage student marks, track performance and generate insightful academic reports.
                Each semester carries <strong>5 subjects × 80 marks = 400 total</strong>.
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="action-btn" onClick={() => navigate("/form")} style={{ background: C.accent, color: "#fff", border: "none", borderRadius: 8, padding: "10px 18px", fontSize: 13, cursor: "pointer", fontFamily: "'Georgia', serif", display: "flex", alignItems: "center", gap: 7 }}>
                  <Icon d={IC.plus} size={14} color="#fff" /> Add New Marks
                </button>
                <button className="action-btn" onClick={() => navigate("/report")} style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.4)", borderRadius: 8, padding: "10px 18px", fontSize: 13, cursor: "pointer", fontFamily: "'Georgia', serif", display: "flex", alignItems: "center", gap: 7 }}>
                  <Icon d={IC.eye} size={14} color="#fff" /> View Reports
                </button>
              </div>
            </div>

            <div style={{ position: "relative", zIndex: 2, margin: "0 36px 0 0", background: "rgba(255,255,255,0.11)", borderRadius: 12, padding: "18px 20px", maxWidth: 210, border: "1px solid rgba(255,255,255,0.2)", animation: "fadeUp 0.7s ease 0.65s both" }}>
              <div style={{ fontSize: 26, color: C.accentLight, lineHeight: 1, marginBottom: 8 }}>"</div>
              <p style={{ margin: "0 0 10px", fontSize: 12, color: "rgba(255,255,255,0.88)", lineHeight: 1.7, fontStyle: "italic" }}>
                Education is the most powerful weapon which you can use to change the world.
              </p>
              <div style={{ fontSize: 11, color: C.accentLight, fontWeight: 600 }}>– Nelson Mandela</div>
            </div>
          </div>

          {/* Stat Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
            {statCards.map((card, i) => (
              <div key={card.label} className="stat-card" style={{ background: C.card, borderRadius: 12, padding: "16px 18px", border: `1px solid ${C.border}`, animation: `fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) ${0.55 + i * 0.1}s both` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "#E8D4B8", display: "flex", alignItems: "center", justifyContent: "center", animation: `spinIn 0.6s cubic-bezier(0.34,1.56,0.64,1) ${0.7 + i * 0.1}s both` }}>
                    <Icon d={IC[card.iconKey]} size={16} color={C.dark} />
                  </div>
                  <span style={{ color: C.med, fontSize: 11, lineHeight: 1.3 }}>{card.label}</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: C.dark, marginBottom: 4 }}>
                  <AnimatedStat raw={card.value} delay={700 + i * 100} />
                </div>
                <div style={{ fontSize: 11, color: C.green }}>{card.change}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>

            {/* Performance Overview */}
            <div className="chart-card" style={{ background: C.card, borderRadius: 14, padding: "20px 22px", border: `1px solid ${C.border}`, animation: "fadeUp 0.6s ease 0.9s both" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <Icon d={IC.trend} size={16} color={C.dark} />
                <h3 style={{ margin: 0, fontSize: 14, color: C.dark }}>Performance Overview</h3>
                <span style={{ marginLeft: "auto", fontSize: 10, color: C.med, background: "#E8D4B8", padding: "2px 8px", borderRadius: 10 }}>All Semesters</span>
              </div>

              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <div style={{ flex: 1, height: 180 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barDataFull} barSize={22}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                      <XAxis dataKey="s" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: C.med }} />
                      <YAxis hide domain={[0, 100]} />
                      <Tooltip
                        formatter={(v) => [`${v}%`, "Avg Score"]}
                        contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, fontFamily: "'Georgia', serif" }}
                      />
                      <Bar dataKey="val" shape={<AnimatedBar />}>
                        {barDataFull.map((entry, i) => (
                          <Cell key={i} fill={entry.val >= 75 ? C.barActive : C.barIdle} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ width: 108, background: "#E8D4B8", borderRadius: 12, padding: "16px 10px", textAlign: "center", animation: "scaleIn 0.6s ease 1.1s both" }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: C.dark }}>{derivedStats.avgOverall}%</div>
                  <div style={{ fontSize: 10, color: C.med, lineHeight: 1.5, marginTop: 4 }}>Overall Average</div>
                  <div style={{ marginTop: 8, fontSize: 10, color: derivedStats.avgOverall > 75 ? C.green : C.red }}>
                    {derivedStats.avgOverall > 75 ? "↑" : "↓"} {Math.abs(derivedStats.avgOverall - 75).toFixed(1)}% from target
                  </div>
                </div>
              </div>
            </div>

            {/* Status Distribution */}
            <div className="chart-card" style={{ background: C.card, borderRadius: 14, padding: "20px 22px", border: `1px solid ${C.border}`, animation: "fadeUp 0.6s ease 1.0s both" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <Icon d={IC.chart} size={16} color={C.dark} />
                <h3 style={{ margin: 0, fontSize: 14, color: C.dark }}>Status Distribution</h3>
                <span style={{ marginLeft: "auto", fontSize: 10, color: C.med, background: "#E8D4B8", padding: "2px 8px", borderRadius: 10 }}>Overall</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 140, height: 140, flexShrink: 0, animation: "spinIn 0.8s cubic-bezier(0.34,1.56,0.64,1) 1.1s both" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={44} outerRadius={64} dataKey="value" stroke="none" paddingAngle={3}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={v => v.toLocaleString()} contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, background: C.card }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: C.med, marginBottom: 10, fontStyle: "italic" }}>
                    Based on overall percentage across all available semesters
                  </div>
                  {pieData.map((d, i) => {
                    const total = derivedStats.totalStudents || 1;
                    const pct = Math.round((d.value / total) * 100);
                    return (
                      <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, animation: `slideRight 0.4s ease ${1.15 + i * 0.1}s both` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color }} />
                          <span style={{ fontSize: 12, color: C.med }}>{d.name}</span>
                        </div>
                        <div>
                          <span style={{ fontSize: 14, fontWeight: 700, color: C.dark }}>{d.value.toLocaleString()}</span>
                          <span style={{ fontSize: 10, color: C.med, marginLeft: 5 }}>{pct}%</span>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 6, paddingTop: 8, borderTop: `1px solid ${C.border}`, fontSize: 10, color: C.med }}>
                    Pass threshold: ≥ 40% overall
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  );
}