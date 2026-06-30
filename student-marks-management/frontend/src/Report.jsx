import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell,
} from "recharts";

const API_BASE = "http://localhost:5000/api";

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
  red:         "#B94040",
  pageLeft:    "#F5ECD7",
  pageRight:   "#FAF4EC",
  spine:       "#8B5E3C",
  pageShadow:  "rgba(60,30,10,0.18)",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap');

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
@keyframes bookOpen {
  from { transform: perspective(1200px) rotateY(-18deg) scale(0.88); opacity: 0; }
  to   { transform: perspective(1200px) rotateY(0deg) scale(1); opacity: 1; }
}
@keyframes pageFlipLeft {
  from { transform: perspective(1200px) rotateY(12deg); opacity: 0; }
  to   { transform: perspective(1200px) rotateY(0deg); opacity: 1; }
}
@keyframes slideRight {
  from { transform: translateX(-18px); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}
@keyframes spinIn {
  from { transform: rotate(-90deg) scale(0.7); opacity: 0; }
  to   { transform: rotate(0deg) scale(1);     opacity: 1; }
}
@keyframes modalBg {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes tableSlideIn {
  from { transform: translateY(24px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

.nav-btn { transition: background 0.18s, color 0.18s, transform 0.15s; }
.nav-btn:hover { transform: translateX(3px); }
.action-btn { transition: transform 0.18s ease, background 0.18s ease; }
.action-btn:hover { transform: scale(1.04); }
.action-btn:active { transform: scale(0.97); }
.row-hover { transition: background 0.15s; }
.row-hover:hover { background: #EDE0C8 !important; }
.icon-btn { transition: background 0.15s, transform 0.15s; border-radius: 6px; }
.icon-btn:hover { background: rgba(184,115,64,0.12); transform: scale(1.1); }
.pill-btn { transition: all 0.16s ease; }
.pill-btn:hover { transform: scale(1.12); }
.close-btn { transition: background 0.15s, transform 0.15s; }
.close-btn:hover { background: rgba(0,0,0,0.1); transform: scale(1.1); }

.book-page-left {
  background: #F5ECD7;
  background-image:
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 28px,
      rgba(180,140,90,0.10) 28px,
      rgba(180,140,90,0.10) 29px
    );
}
.book-page-right {
  background: #FAF4EC;
  background-image:
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 28px,
      rgba(180,140,90,0.08) 28px,
      rgba(180,140,90,0.08) 29px
    );
}

.seal {
  width: 72px; height: 72px; border-radius: 50%;
  border: 3px double #B87340;
  display: flex; align-items: center; justify-content: center;
  flex-direction: column;
  background: radial-gradient(circle, rgba(184,115,64,0.08) 0%, rgba(184,115,64,0.02) 100%);
  position: relative;
}
.seal::before {
  content: '';
  position: absolute; inset: 4px;
  border-radius: 50%;
  border: 1px solid rgba(184,115,64,0.35);
}

.cb-custom {
  width: 15px; height: 15px;
  border: 1.5px solid #C9A882;
  border-radius: 3px;
  background: #FAF4EC;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
  flex-shrink: 0;
}
.cb-custom.checked {
  background: #B87340;
  border-color: #B87340;
}
.cb-custom.disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.book-spine {
  width: 22px;
  background: linear-gradient(to right, #6B4226, #9B6A3C, #7A5030, #6B4226);
  position: relative;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.book-spine::after {
  content: 'EXCELLENCE ACADEMY · REPORT CARD';
  writing-mode: vertical-rl;
  text-orientation: mixed;
  color: rgba(255,230,180,0.6);
  font-size: 7px;
  letter-spacing: 2px;
  font-family: 'Playfair Display', serif;
  text-transform: uppercase;
}

.book-table {
  width: 100%; border-collapse: collapse; font-size: 10.5px;
  font-family: 'EB Garamond', serif;
}
.book-table th {
  font-family: 'Playfair Display', serif;
  font-size: 9.5px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.8px;
}
.book-table td, .book-table th {
  padding: 6px 9px;
}

.drop-cap::first-letter {
  font-size: 2.8em; float: left; line-height: 0.8;
  margin: 2px 5px 0 0; color: #B87340;
  font-family: 'Playfair Display', serif; font-weight: 700;
}

.ornament { color: #B87340; font-size: 14px; letter-spacing: 6px; }

/* Scrollable subject table — sticky header, ~6 rows visible */
.subject-scroll-wrap {
  max-height: 220px;
  overflow-y: auto;
  border-radius: 6px;
  position: relative;
}
.subject-scroll-wrap::-webkit-scrollbar { width: 6px; }
.subject-scroll-wrap::-webkit-scrollbar-track { background: rgba(184,115,64,0.08); border-radius: 3px; }
.subject-scroll-wrap::-webkit-scrollbar-thumb { background: rgba(184,115,64,0.45); border-radius: 3px; }
.subject-scroll-wrap::-webkit-scrollbar-thumb:hover { background: rgba(184,115,64,0.65); }

.subject-scroll-wrap thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: rgba(61,43,31,0.88) !important;
}

/* Print optimisation */
@media print {
  body { margin: 0; background: white; }
  .no-print { display: none !important; }
}
@page { size: landscape; margin: 8mm; }

* { box-sizing: border-box; }
`;

const Icon = ({ d, size = 18, color = C.dark, sw = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const IC = {
  grid:    "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  pen:     "M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z",
  chart:   "M3 3v18h18M7 16l4-4 4 4 5-5",
  login:   "M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3",
  users:   "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm8 4a3 3 0 00-3-3",
  book:    "M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 004 17V5a2 2 0 012-2h14v14H6.5",
  trend:   "M23 6l-9.5 9.5-5-5L1 18",
  back:    "M19 12H5M12 19l-7-7 7-7",
  eye:     "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zm11-3a3 3 0 100 6 3 3 0 000-6z",
  search:  "M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z",
  filter:  "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  sort:    "M3 6h18M7 12h10M11 18h2",
  close:   "M18 6L6 18M6 6l12 12",
  download:"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
  print:   "M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z",
  share:   "M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13",
  move:    "M5 12h14M12 5l7 7-7 7",
  trash:   "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  check:   "M20 6L9 17l-5-5",
  chevDown:"M6 9l6 6 6-6",
  chev:    "M9 18l6-6-6-6",
};

const navItems = [
  { iconKey:"grid",  label:"Dashboard", path:"/home"   },
  { iconKey:"pen",   label:"Add Marks",  path:"/form"   },
  { iconKey:"chart", label:"Reports",    path:"/report" },
];

const gradeScale = [
  { grade:"S",  range:"90–100", color:"#2D5A27" },
  { grade:"A+", range:"85–89",  color:"#2D5A27" },
  { grade:"A",  range:"80–84",  color:"#3A6B30" },
  { grade:"B+", range:"75–79",  color:"#5C3D2E" },
  { grade:"B",  range:"70–74",  color:"#5C3D2E" },
  { grade:"C",  range:"55–69",  color:"#7A5C44" },
  { grade:"D",  range:"40–54",  color:"#9B6A3C" },
  { grade:"F",  range:"<40",    color:"#B94040" },
];

const avatarColors = [
  { bg:"#E8D4B8", text:"#5C3D2E" },
  { bg:"#D4B896", text:"#3D2B1F" },
  { bg:"#C9A882", text:"#3D2B1F" },
  { bg:"#B87340", text:"#FAF4EC" },
  { bg:"#7A5C44", text:"#FAF4EC" },
  { bg:"#5C3D2E", text:"#F5DCC8" },
  { bg:"#9B6A3C", text:"#FAF4EC" },
  { bg:"#4E3828", text:"#F0D8C0" },
];

function initials(name) {
  return name.split(" ").map(n => n[0]).join("").slice(0,2);
}

function calculateGrade(pct) {
  if (pct >= 90) return "S";
  if (pct >= 85) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 75) return "B+";
  if (pct >= 70) return "B";
  if (pct >= 55) return "C";
  if (pct >= 40) return "D";
  return "F";
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-US", { year:"numeric", month:"short", day:"numeric" });
}

function getSemesterStats(records) {
  if (!records || records.length === 0) return null;
  const totalMarks = records.reduce((s, r) => s + Number(r.marks || 0), 0);
  const totalOutOf = records.reduce((s, r) => s + Number(r.outOfMarks || 100), 0);
  const avgPct = totalOutOf > 0 ? (totalMarks / totalOutOf) * 100 : 0;
  const status = avgPct >= 40 ? "Pass" : "Fail";
  return {
    subjects: records.length,
    avgPct: avgPct.toFixed(1),
    totalMarks,
    totalOutOf,
    status,
    records,
  };
}

function getRemarks(avgPct) {
  if (avgPct >= 90) return "Outstanding performance! The student has demonstrated exceptional mastery of all subjects. Keep up the excellent work!";
  if (avgPct >= 80) return "Excellent academic performance throughout the semester. The student shows strong understanding and consistent effort.";
  if (avgPct >= 70) return "Good performance with steady progress. Encourage continued participation and deeper engagement in core topics.";
  if (avgPct >= 60) return "Satisfactory performance. Recommend additional practice and tutorial sessions to strengthen weak areas.";
  if (avgPct >= 40) return "The student meets minimum requirements. Significant improvement needed through remedial support and focused study.";
  return "Performance below expectations. Immediate intervention and academic counseling strongly recommended.";
}

/* ── Load external script ── */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

/* ── Book-themed Report Card Modal ── */
function BookReportCard({ studentName, studentId, dob, semester, records, onClose }) {
  const rows = records.map(r => ({
    name: r.subject,
    maxMarks: Number(r.outOfMarks || 100),
    obtainedMarks: Number(r.marks || 0),
    grade: calculateGrade(Number(r.percentage || 0)),
    pct: Number(r.percentage || 0).toFixed(1),
  }));

  const total = rows.reduce((s, r) => s + r.obtainedMarks, 0);
  const totalMax = rows.reduce((s, r) => s + r.maxMarks, 0);
  const totalPct = totalMax > 0 ? ((total / totalMax) * 100).toFixed(1) : "0.0";
  const avgPct = totalMax > 0 ? (total / totalMax) * 100 : 0;
  const gpa = Math.min(4.0, avgPct / 25).toFixed(1);
  const standing = avgPct >= 85 ? "Distinction" : avgPct >= 70 ? "First Class" : avgPct >= 60 ? "Second Class" : avgPct >= 40 ? "Pass" : "Fail";
  const bd = rows.map(r => ({ s: r.name.substring(0, 10), v: Number(r.pct) }));
  const remarks = getRemarks(avgPct);
  const hasManySubjects = rows.length > 6;

  const openPrintWindow = (title) => {
    const el = document.getElementById('book-report-inner');
    if (!el) return;
    const w = window.open('', '_blank');
    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
          <style>${CSS}</style>
          <style>
            body { margin: 0; padding: 16px; background: #f0e6d6; }
            @media print {
              body { padding: 0; background: white; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>${el.outerHTML}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 700);
  };

  const handlePrint = () => openPrintWindow(`Report Card - ${studentName}`);

  const handlePDF = async () => {
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");

      const el = document.getElementById("book-report-inner");
      const canvas = await window.html2canvas(el, { scale: 2, useCORS: true, backgroundColor: null });
      const imgData = canvas.toDataURL("image/png");

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF("l", "mm", "a4");
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const iw = canvas.width;
      const ih = canvas.height;
      const ratio = Math.min(pw / iw, ph / ih);
      const w = iw * ratio;
      const h = ih * ratio;
      const x = (pw - w) / 2;
      const y = (ph - h) / 2;

      pdf.addImage(imgData, "PNG", x, y, w, h);
      pdf.save(`Report_Card_${studentName.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      alert("PDF generation failed. Falling back to print.");
      openPrintWindow(`Report Card - ${studentName} (PDF)`);
    }
  };

  const handleShare = async () => {
    const text = `Report Card - ${studentName} (${studentId})\nSemester: ${semester}\nGPA: ${gpa} / 4.0\nPercentage: ${totalPct}%\nStanding: ${standing}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Report Card - ${studentName}`, text, url: window.location.href }); } catch (e) { /* cancelled */ }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      alert("Report details copied to clipboard!");
    }
  };

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(20,10,4,0.82)",
      zIndex:100, display:"flex", alignItems:"center", justifyContent:"center",
      padding:"16px", animation:"modalBg 0.3s ease both",
      backdropFilter:"blur(3px)",
    }} onClick={e => { if(e.target === e.currentTarget) onClose(); }}>

      <button className="close-btn no-print" onClick={onClose} style={{
        position:"fixed", top:18, right:22, width:34, height:34,
        border:`1px solid rgba(255,220,160,0.3)`, borderRadius:"50%",
        background:"rgba(44,26,14,0.7)", color:"rgba(255,220,160,0.8)",
        cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
        zIndex:101, fontSize:16,
      }}>✕</button>

      <div id="book-report-inner" style={{
        display:"flex", maxWidth:920, width:"100%", maxHeight:"92vh",
        animation:"bookOpen 0.5s cubic-bezier(0.22,1,0.36,1) both",
        filter:"drop-shadow(0 32px 80px rgba(20,8,0,0.7))",
        borderRadius:4,
        overflow:"hidden",
      }}>

        <div style={{
          width:10, background:"linear-gradient(to right, #3A1A08, #5C2E10)",
          borderRadius:"4px 0 0 4px", flexShrink:0,
        }} />

        {/* LEFT PAGE */}
        <div className="book-page-left" style={{
          flex:"0 0 46%", padding:"32px 28px 28px",
          borderRight:"2px solid rgba(140,90,50,0.25)",
          boxShadow:"inset -8px 0 18px rgba(60,30,10,0.12)",
          overflowY:"auto", maxHeight:"92vh",
          animation:"pageFlipLeft 0.45s ease 0.1s both",
          position:"relative",
        }}>
          <div style={{
            position:"absolute", top:0, right:0,
            width:0, height:0,
            borderStyle:"solid",
            borderWidth:"0 28px 28px 0",
            borderColor:`transparent rgba(140,90,50,0.18) transparent transparent`,
          }} />

          <div style={{ textAlign:"center", marginBottom:20 }}>
            <div style={{ fontSize:8, color:"rgba(122,92,68,0.5)", fontFamily:"'EB Garamond',serif",
              letterSpacing:3, textTransform:"uppercase" }}>Excellence Academy · Page I</div>
            <div style={{ width:40, height:1, background:"rgba(184,115,64,0.3)", margin:"6px auto" }} />
          </div>

          <div style={{ textAlign:"center", marginBottom:22 }}>
            <div style={{ fontSize:38, marginBottom:8, lineHeight:1 }}>🎓</div>
            <div style={{
              fontFamily:"'Playfair Display', serif", fontSize:17, fontWeight:700,
              color:C.dark, letterSpacing:2, textTransform:"uppercase",
            }}>Excellence Academy</div>
            <div className="ornament" style={{ fontSize:11, display:"block", margin:"4px 0" }}>
              ❧ ✦ ❧
            </div>
            <div style={{
              fontFamily:"'Playfair Display', serif", fontStyle:"italic",
              fontSize:12, color:C.med, letterSpacing:1,
            }}>Student Report Card</div>
            <div style={{
              width:80, height:2,
              background:`linear-gradient(to right, transparent, ${C.accent}, transparent)`,
              margin:"10px auto 0",
            }} />
          </div>

          <div style={{ marginBottom:18 }}>
            <div style={{
              fontFamily:"'Playfair Display', serif", fontSize:10, fontWeight:600,
              color:C.accent, textTransform:"uppercase", letterSpacing:1.5,
              marginBottom:10, display:"flex", alignItems:"center", gap:8,
            }}>
              <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
              Student Information
              <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
            </div>
            {[
              ["Student Name", studentName],
              ["Student ID", studentId],
              ["Date of Birth", formatDate(dob)],
              ["Semester", semester],
              ["Academic Year", "2024 – 2025"],
            ].map(([k,v]) => (
              <div key={k} style={{
                display:"flex", justifyContent:"space-between",
                marginBottom:7, paddingBottom:6,
                borderBottom:"1px solid rgba(184,115,64,0.15)",
                fontFamily:"'EB Garamond', serif",
              }}>
                <span style={{ color:C.med, fontSize:11.5 }}>{k}</span>
                <span style={{ color:C.dark, fontWeight:600, fontSize:11.5 }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{
            border:"1px solid rgba(184,115,64,0.3)",
            borderRadius:6, padding:"14px 16px", marginBottom:18,
            background:"rgba(255,248,235,0.7)",
            position:"relative",
          }}>
            <div style={{
              position:"absolute", top:-8, left:"50%", transform:"translateX(-50%)",
              background:C.pageLeft, padding:"0 10px",
              fontFamily:"'Playfair Display', serif", fontSize:9, color:C.accent,
              letterSpacing:1.5, textTransform:"uppercase", whiteSpace:"nowrap",
            }}>Performance Summary</div>
            <div style={{ display:"flex", gap:8, justifyContent:"space-around", marginTop:4 }}>
              {[
                { label:"GPA", value:gpa, sub:"/ 4.0" },
                { label:"Percentage", value:`${totalPct}%`, sub:"" },
                { label:"Standing", value:standing, sub:"" },
              ].map(({ label, value, sub }) => (
                <div key={label} style={{ textAlign:"center" }}>
                  <div style={{
                    fontFamily:"'Playfair Display', serif",
                    fontSize: label === "Standing" ? 11 : 20,
                    fontWeight:700, color:C.dark, lineHeight:1.2,
                  }}>{value}</div>
                  {sub && <div style={{ fontSize:9, color:C.med }}>{sub}</div>}
                  <div style={{ fontSize:9, color:C.med, marginTop:2, fontFamily:"'EB Garamond',serif" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom:18 }}>
            <div style={{
              fontFamily:"'Playfair Display', serif", fontSize:10, fontWeight:600,
              color:C.accent, textTransform:"uppercase", letterSpacing:1.5, marginBottom:8,
              display:"flex", alignItems:"center", gap:8,
            }}>
              <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
              Remarks
              <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
            </div>
            <p className="drop-cap" style={{
              fontFamily:"'EB Garamond', serif", fontSize:12, color:C.dark,
              lineHeight:1.8, margin:0, fontStyle:"italic",
              textAlign:"justify",
            }}>{remarks}</p>
          </div>

          <div style={{
            display:"flex", justifyContent:"space-between", marginBottom:18, paddingTop:8,
          }}>
            {["Class Teacher", "Principal"].map((role, i) => (
              <div key={role} style={{ textAlign:"center" }}>
                <div style={{
                  fontFamily:"'Playfair Display', serif", fontStyle:"italic",
                  fontSize:14, color:"rgba(60,30,10,0.5)",
                  marginBottom:4,
                  letterSpacing:1,
                }}>{i === 0 ? "Dr. Jacob" : "Dr. Ahmadi"}</div>
                <div style={{ width:72, height:1, background:C.med, marginBottom:4 }} />
                <div style={{ fontSize:9, color:C.med, fontFamily:"'EB Garamond',serif" }}>{role}</div>
                <div style={{ fontSize:8, color:"rgba(122,92,68,0.6)", fontFamily:"'EB Garamond',serif" }}>
                  {i === 0 ? "Dr. Jacob Smith" : "Dr. Sarah Ahmadi"}
                </div>
              </div>
            ))}
          </div>

          <div className="no-print" style={{ display:"flex", gap:6 }}>
            {[
              { icon:IC.download, label:"Download PDF", onClick: handlePDF },
              { icon:IC.print,    label:"Print",        onClick: handlePrint },
              { icon:IC.share,    label:"Share",        onClick: handleShare },
            ].map(({ icon, label, onClick }) => (
              <button key={label} onClick={onClick} className="action-btn" style={{
                flex:1, padding:"7px 4px",
                border:`1px solid rgba(184,115,64,0.4)`,
                borderRadius:6,
                background:"rgba(255,248,235,0.6)",
                color:C.dark, cursor:"pointer", fontSize:9.5,
                fontFamily:"'EB Garamond',serif",
                display:"flex", alignItems:"center", justifyContent:"center", gap:4,
              }}>
                <Icon d={icon} size={11} color={C.accent} /> {label}
              </button>
            ))}
          </div>

          <div style={{ textAlign:"center", marginTop:14 }}>
            <div style={{ width:40, height:1, background:"rgba(184,115,64,0.3)", margin:"0 auto 6px" }} />
            <div style={{ fontSize:8, color:"rgba(122,92,68,0.45)", fontFamily:"'EB Garamond',serif", letterSpacing:2 }}>
              CONFIDENTIAL · FOR INTERNAL USE
            </div>
          </div>
        </div>

        <div className="book-spine" />

        {/* RIGHT PAGE */}
        <div className="book-page-right" style={{
          flex:1, padding:"32px 28px 28px",
          overflowY:"auto", maxHeight:"92vh",
          position:"relative",
        }}>
          <div style={{
            position:"absolute", top:0, left:0,
            width:0, height:0,
            borderStyle:"solid",
            borderWidth:"28px 28px 0 0",
            borderColor:`rgba(140,90,50,0.12) transparent transparent transparent`,
          }} />

          <div style={{ textAlign:"center", marginBottom:16 }}>
            <div style={{ fontSize:8, color:"rgba(122,92,68,0.5)", fontFamily:"'EB Garamond',serif",
              letterSpacing:3, textTransform:"uppercase" }}>Excellence Academy · Page II</div>
            <div style={{ width:40, height:1, background:"rgba(184,115,64,0.3)", margin:"6px auto" }} />
          </div>

          <div style={{
            fontFamily:"'Playfair Display', serif", fontSize:10, fontWeight:600,
            color:C.accent, textTransform:"uppercase", letterSpacing:1.5,
            marginBottom:12, display:"flex", alignItems:"center", gap:8,
          }}>
            <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
            Subject-Wise Performance
            <span style={{ flex:1, height:1, background:"rgba(184,115,64,0.3)", display:"inline-block" }} />
          </div>

          {/* Scrollable subject table — sticky header, ~6 rows visible */}
          <div style={{ marginBottom:4 }}>
            <div className="subject-scroll-wrap" style={{
              border:"1px solid rgba(184,115,64,0.25)", borderRadius:6,
              overflow:"hidden",
            }}>
              <table className="book-table" style={{ width:"100%" }}>
                <thead>
                  <tr style={{ background:"rgba(61,43,31,0.88)" }}>
                    {["Subject","Max","Obtained","%","Grade"].map(h => (
                      <th key={h} style={{
                        color:"rgba(255,230,180,0.95)",
                        textAlign: h==="Subject" ? "left" : "center",
                        fontWeight:600,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={row.name} style={{
                      background: i%2===0 ? "rgba(255,248,235,0.7)" : "rgba(240,228,208,0.5)",
                      borderBottom:"1px solid rgba(184,115,64,0.12)",
                    }}>
                      <td style={{ color:C.dark, fontFamily:"'EB Garamond',serif", fontSize:11 }}>{row.name}</td>
                      <td style={{ textAlign:"center", color:C.med }}>{row.maxMarks}</td>
                      <td style={{ textAlign:"center", color:C.dark, fontWeight:600 }}>{row.obtainedMarks}</td>
                      <td style={{ textAlign:"center", color:C.med }}>{row.pct}%</td>
                      <td style={{ textAlign:"center" }}>
                        <span style={{
                          background: ["S","A+"].includes(row.grade) ? "#2D5A27" :
                                      ["A","B+"].includes(row.grade) ? "#3A6B30" :
                                      ["B","C"].includes(row.grade) ? C.dark : C.red,
                          color:"#fff", padding:"2px 7px", borderRadius:3,
                          fontSize:9.5, fontWeight:700, fontFamily:"'Playfair Display',serif",
                        }}>{row.grade}</span>
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background:"rgba(61,43,31,0.82)" }}>
                    <td style={{ color:"rgba(255,230,180,0.95)", fontWeight:700, fontFamily:"'Playfair Display',serif", fontSize:11 }}>TOTAL</td>
                    <td style={{ textAlign:"center", color:"rgba(255,220,160,0.7)" }}>{totalMax}</td>
                    <td style={{ textAlign:"center", color:C.accentLight, fontWeight:700 }}>{total}</td>
                    <td style={{ textAlign:"center", color:C.accentLight }}>{totalPct}%</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            {hasManySubjects && (
              <div style={{
                textAlign:"center", fontSize:9, color:C.med,
                fontFamily:"'EB Garamond',serif", marginTop:4, fontStyle:"italic",
              }}>
                ↓ Scroll to view all {rows.length} subjects
              </div>
            )}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:18 }}>
            <div>
              <div style={{
                fontFamily:"'Playfair Display',serif", fontSize:9.5, fontWeight:600,
                color:C.accent, textTransform:"uppercase", letterSpacing:1.2, marginBottom:8,
              }}>Grade Scale</div>
              <div style={{
                border:"1px solid rgba(184,115,64,0.25)", borderRadius:6, overflow:"hidden",
              }}>
                <table className="book-table" style={{ width:"100%" }}>
                  <thead>
                    <tr style={{ background:"rgba(61,43,31,0.85)" }}>
                      <th style={{ color:"rgba(255,230,180,0.9)", textAlign:"left" }}>Grade</th>
                      <th style={{ color:"rgba(255,230,180,0.9)", textAlign:"left" }}>Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gradeScale.map((g, i) => (
                      <tr key={g.grade} style={{
                        background: i%2===0 ? "rgba(255,248,235,0.7)" : "rgba(240,228,208,0.5)",
                      }}>
                        <td style={{ fontWeight:700, color:g.color, fontFamily:"'Playfair Display',serif" }}>{g.grade}</td>
                        <td style={{ color:C.med }}>{g.range}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <div style={{
                fontFamily:"'Playfair Display',serif", fontSize:9.5, fontWeight:600,
                color:C.accent, textTransform:"uppercase", letterSpacing:1.2, marginBottom:8,
              }}>Performance Chart</div>
              <div style={{ height:158 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bd} barSize={14} margin={{ top:4, right:4, bottom:4, left:-28 }}>
                    <XAxis dataKey="s" axisLine={false} tickLine={false}
                      tick={{ fontSize:8.5, fill:C.med, fontFamily:"'EB Garamond',serif" }} />
                    <YAxis domain={[0,100]} axisLine={false} tickLine={false}
                      tick={{ fontSize:8, fill:C.med }} tickCount={5} />
                    <Bar dataKey="v" radius={[3,3,0,0]}>
                      {bd.map((entry, i) => (
                        <Cell key={i} fill={Number(entry.v) >= 40 ? C.barActive : C.red} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div style={{
            border:"1px solid rgba(184,115,64,0.3)", borderRadius:6,
            padding:"14px 16px", background:"rgba(255,248,235,0.6)",
            position:"relative",
          }}>
            <div style={{
              position:"absolute", top:-8, left:"50%", transform:"translateX(-50%)",
              background:C.pageRight, padding:"0 10px",
              fontFamily:"'Playfair Display',serif", fontSize:9, color:C.accent,
              letterSpacing:1.5, textTransform:"uppercase", whiteSpace:"nowrap",
            }}>Attendance Summary</div>
            <div style={{ display:"flex", justifyContent:"space-around", marginTop:4 }}>
              {[
                { label:"Total Days", value:"90" },
                { label:"Present", value:"82" },
                { label:"Absent", value:"8" },
                { label:"Attendance", value:"91.1%" },
              ].map(({ label, value }) => (
                <div key={label} style={{ textAlign:"center" }}>
                  <div style={{
                    fontFamily:"'Playfair Display',serif", fontSize:20,
                    fontWeight:700, color:C.dark,
                  }}>{value}</div>
                  <div style={{ fontSize:9, color:C.med, marginTop:2, fontFamily:"'EB Garamond',serif" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:16 }}>
            <div className="seal">
              <div style={{ fontSize:16, marginBottom:2 }}>🎓</div>
              <div style={{ fontSize:7, color:C.accent, fontFamily:"'Playfair Display',serif",
                fontWeight:700, letterSpacing:0.5, textAlign:"center", lineHeight:1.3 }}>
                VERIFIED<br/>RECORD
              </div>
            </div>
          </div>

          <div style={{ textAlign:"center", marginTop:8 }}>
            <div style={{ width:40, height:1, background:"rgba(184,115,64,0.3)", margin:"0 auto 6px" }} />
            <div style={{ fontSize:8, color:"rgba(122,92,68,0.45)", fontFamily:"'EB Garamond',serif", letterSpacing:2 }}>
              ACADEMIC YEAR 2024 – 2025
            </div>
          </div>
        </div>

        <div style={{
          width:10, background:"linear-gradient(to left, #3A1A08, #5C2E10)",
          borderRadius:"0 4px 4px 0", flexShrink:0,
        }} />
      </div>
    </div>
  );
}

/* ── Filter Dropdown ── */
function FilterDropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position:"relative" }}>
      <button onClick={() => setOpen(o => !o)} className="action-btn" style={{
        display:"flex", alignItems:"center", gap:5,
        padding:"7px 12px", borderRadius:8,
        border:`1px solid ${value ? C.accent : C.border}`,
        background: value ? "rgba(184,115,64,0.12)" : C.card,
        color: value ? C.accent : C.med, cursor:"pointer", fontSize:11.5,
        fontFamily:"'EB Garamond',serif", minWidth:90, justifyContent:"space-between",
      }}>
        <span>{value || label}</span>
        <Icon d={IC.chevDown} size={11} color={value ? C.accent : C.med} />
      </button>
      {open && (
        <div style={{
          position:"absolute", top:"calc(100% + 4px)", left:0, zIndex:50,
          background:C.card, border:`1px solid ${C.border}`,
          borderRadius:8, minWidth:160, overflow:"hidden",
          boxShadow:"0 8px 24px rgba(60,30,10,0.18)",
          animation:"fadeIn 0.15s ease",
        }}>
          <div onClick={() => { onChange(""); setOpen(false); }} style={{
            padding:"8px 12px", fontSize:11.5, color:C.med, cursor:"pointer",
            fontFamily:"'EB Garamond',serif", fontStyle:"italic",
            borderBottom:`1px solid ${C.border}`,
          }}>All {label}s</div>
          {options.map(opt => (
            <div key={opt} onClick={() => { onChange(opt); setOpen(false); }} style={{
              padding:"8px 12px", fontSize:11.5,
              color: value===opt ? C.accent : C.dark,
              background: value===opt ? "rgba(184,115,64,0.1)" : "transparent",
              cursor:"pointer", fontFamily:"'EB Garamond',serif",
              borderBottom:`1px solid rgba(220,200,170,0.4)`,
              transition:"background 0.12s",
            }}>{opt}</div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Selected Students Sub-table ── */
function SelectedTable({ items, onRemove }) {
  if (!items.length) return null;
  const isPass = items[0]?.status === "Pass";
  return (
    <div style={{
      background:C.card, borderRadius:14, border:`1.5px solid ${isPass ? "#4E8C5F" : "#B94040"}`,
      overflow:"hidden", marginTop:18,
      animation:"tableSlideIn 0.4s cubic-bezier(0.22,1,0.36,1) both",
      boxShadow:`0 4px 24px ${isPass ? "rgba(78,140,95,0.1)" : "rgba(185,64,64,0.1)"}`,
    }}>
      <div style={{
        padding:"12px 20px",
        background: isPass ? "rgba(78,140,95,0.08)" : "rgba(185,64,64,0.08)",
        borderBottom:`1px solid ${isPass ? "rgba(78,140,95,0.2)" : "rgba(185,64,64,0.2)"}`,
        display:"flex", alignItems:"center", justifyContent:"space-between",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{
            background: isPass ? "#4E8C5F" : "#B94040",
            color:"#fff", padding:"2px 10px", borderRadius:4,
            fontSize:10.5, fontWeight:700, fontFamily:"'EB Garamond',serif",
            letterSpacing:0.8,
          }}>{isPass ? "PASS" : "FAIL"}</span>
          <span style={{ fontFamily:"'Playfair Display',serif", fontSize:13, fontWeight:600, color:C.dark }}>
            Selected Records · {items.length}
          </span>
        </div>
        <button onClick={() => onRemove("all")} className="action-btn" style={{
          padding:"5px 12px", borderRadius:6,
          border:`1px solid ${isPass ? "rgba(78,140,95,0.4)" : "rgba(185,64,64,0.4)"}`,
          background:"transparent", color: isPass ? "#4E8C5F" : "#B94040",
          fontSize:11, cursor:"pointer", fontFamily:"'EB Garamond',serif",
          display:"flex", alignItems:"center", gap:5,
        }}>
          <Icon d={IC.trash} size={12} color={isPass ? "#4E8C5F" : "#B94040"} /> Clear All
        </button>
      </div>
      <table style={{ width:"100%", borderCollapse:"collapse", minWidth:500 }}>
        <thead>
          <tr style={{ borderBottom:`1px solid ${C.border}` }}>
            {["Student Name","ID","Semester","Subjects","Avg %","Status","Remove"].map(h => (
              <th key={h} style={{
                padding:"9px 16px", textAlign:"left",
                fontSize:11, color:C.med, fontWeight:600,
                fontFamily:"'Playfair Display',serif", letterSpacing:0.5,
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => {
            const av = avatarColors[i % avatarColors.length];
            return (
              <tr key={item.key} className="row-hover" style={{
                background: i%2===0 ? C.card : "#F6EEE0",
                borderBottom:`1px solid ${C.border}`,
              }}>
                <td style={{ padding:"10px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{
                      width:28, height:28, borderRadius:"50%",
                      background:av.bg, color:av.text,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:10, fontWeight:700, flexShrink:0,
                    }}>{initials(item.studentName)}</div>
                    <span style={{ fontSize:12.5, color:C.dark, fontWeight:600, fontFamily:"'EB Garamond',serif" }}>{item.studentName}</span>
                  </div>
                </td>
                <td style={{ padding:"10px 16px", fontSize:11.5, color:C.med, fontFamily:"'EB Garamond',serif" }}>#{item.studentId}</td>
                <td style={{ padding:"10px 16px", fontSize:11.5, color:C.dark, fontFamily:"'EB Garamond',serif" }}>{item.semester}</td>
                <td style={{ padding:"10px 16px", fontSize:12.5, fontWeight:700, color:C.dark, fontFamily:"'Playfair Display',serif" }}>{item.subjects}</td>
                <td style={{ padding:"10px 16px", fontSize:12.5, fontWeight:700, color:C.dark, fontFamily:"'Playfair Display',serif" }}>{item.avgPct}%</td>
                <td style={{ padding:"10px 16px" }}>
                  <span style={{
                    background: isPass ? "#D6EDD8" : "#F5D5D5",
                    color: isPass ? "#2D6B31" : "#9B2B2B",
                    padding:"2px 9px", borderRadius:4,
                    fontSize:10.5, fontWeight:700, letterSpacing:0.5,
                  }}>{isPass ? "PASS" : "FAIL"}</span>
                </td>
                <td style={{ padding:"10px 16px" }}>
                  <button onClick={() => onRemove(item.key)} className="icon-btn" style={{
                    background:"transparent", border:"none", cursor:"pointer",
                    padding:"3px 7px", color:"#B94040", fontSize:11,
                    fontFamily:"'EB Garamond',serif",
                    display:"flex", alignItems:"center", gap:4,
                  }}>
                    <Icon d={IC.close} size={12} color="#B94040" /> Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ── Pagination ── */
function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  const btn = (label, onClick, disabled) => (
    <button onClick={onClick} disabled={disabled} className="action-btn" style={{
      padding:"6px 12px", borderRadius:6,
      border:`1px solid ${disabled ? C.border : C.med}`,
      background:"transparent", color: disabled ? C.border : C.dark,
      cursor: disabled ? "not-allowed" : "pointer", fontSize:11,
      fontFamily:"'EB Garamond',serif", opacity: disabled ? 0.5 : 1,
    }}>
      {label}
    </button>
  );

  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:"14px 20px", borderTop:`1px solid ${C.border}`,
      gap:6, flexWrap:"wrap",
    }}>
      {btn("First", () => onChange(1), page === 1)}
      {btn("Prev", () => onChange(page - 1), page === 1)}
      {pages.map(n => (
        <button key={n} onClick={() => onChange(n)} className="action-btn" style={{
          minWidth:32, height:32, borderRadius:6,
          display:"flex", alignItems:"center", justifyContent:"center",
          border:`1px solid ${n === page ? C.accent : C.border}`,
          background: n === page ? C.accent : "transparent",
          color: n === page ? "#fff" : C.med,
          cursor:"pointer", fontSize:12, fontFamily:"'EB Garamond',serif", fontWeight:600,
        }}>
          {n}
        </button>
      ))}
      {btn("Next", () => onChange(page + 1), page === totalPages)}
      {btn("Last", () => onChange(totalPages), page === totalPages)}
      <span style={{ fontSize:11, color:C.med, fontFamily:"'EB Garamond',serif", marginLeft:8, whiteSpace:"nowrap" }}>
        Page {page} of {totalPages}
      </span>
    </div>
  );
}

/* ── Main Page ── */
export default function StudentsPage() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Students");
  const [search, setSearch] = useState("");
  const [viewTarget, setViewTarget] = useState(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [moved, setMoved] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const perPage = 8;

  const [filterSem, setFilterSem] = useState("");
  const [filterSub, setFilterSub] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/students`)
      .then(r => {
        if (!r.ok) throw new Error(`Server error: ${r.status}`);
        return r.json();
      })
      .then(data => {
        setRecords(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        setErrMsg(err.message);
        setLoading(false);
      });
  }, []);

  const students = useMemo(() => {
    const map = {};
    records.forEach(r => {
      if (!map[r.studentId]) {
        map[r.studentId] = {
          studentId: r.studentId,
          studentName: r.studentName,
          dob: r.dob,
          semesters: {},
          allRecords: [],
        };
      }
      map[r.studentId].allRecords.push(r);
      if (!map[r.studentId].semesters[r.semester]) {
        map[r.studentId].semesters[r.semester] = [];
      }
      map[r.studentId].semesters[r.semester].push(r);
    });
    return Object.values(map);
  }, [records]);

  const allSemesters = useMemo(() => {
    const set = new Set();
    records.forEach(r => set.add(r.semester));
    return Array.from(set).sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, "")) || 0;
      const nb = parseInt(b.replace(/\D/g, "")) || 0;
      return na - nb;
    });
  }, [records]);

  const allSubjects = useMemo(() => {
    const set = new Set();
    records.forEach(r => set.add(r.subject));
    return Array.from(set).sort();
  }, [records]);

  const filteredStudents = useMemo(() => {
    return students.map(s => {
      const semesterList = Object.keys(s.semesters)
        .sort((a, b) => {
          const na = parseInt(a.replace(/\D/g, "")) || 0;
          const nb = parseInt(b.replace(/\D/g, "")) || 0;
          return na - nb;
        })
        .map(sem => {
          const stats = getSemesterStats(s.semesters[sem]);
          return stats ? { semester: sem, stats, records: s.semesters[sem] } : null;
        })
        .filter(Boolean)
        .filter(sl => {
          const matchSem = !filterSem || sl.semester === filterSem;
          const matchSub = !filterSub || sl.records.some(r => r.subject === filterSub);
          const matchStatus = !filterStatus || (filterStatus === "PASS" ? sl.stats.status === "Pass" : sl.stats.status === "Fail");
          return matchSem && matchSub && matchStatus;
        });

      return { ...s, semesterList };
    }).filter(s => {
      const matchSearch = s.studentName.toLowerCase().includes(search.toLowerCase()) ||
                          s.studentId.toLowerCase().includes(search.toLowerCase());
      return matchSearch && s.semesterList.length > 0;
    });
  }, [students, search, filterSem, filterSub, filterStatus]);

  const allRows = useMemo(() => {
    return filteredStudents.flatMap(s =>
      s.semesterList.map(sl => ({ ...sl, student: s }))
    );
  }, [filteredStudents]);

  const totalPages = Math.ceil(allRows.length / perPage);
  const pageRows = allRows.slice((page - 1) * perPage, page * perPage);

  const pageGroups = useMemo(() => {
    const groups = [];
    let current = null;
    pageRows.forEach(row => {
      if (!current || current.student.studentId !== row.student.studentId) {
        if (current) groups.push(current);
        current = { student: row.student, rows: [row] };
      } else {
        current.rows.push(row);
      }
    });
    if (current) groups.push(current);
    return groups;
  }, [pageRows]);

  const selectedItems = selected.map(key => {
    const [studentId, semester] = key.split("|");
    const stu = students.find(s => s.studentId === studentId);
    const stats = getSemesterStats(stu?.semesters?.[semester]);
    return { key, studentId, semester, status: stats?.status || "Pass" };
  });

  const selectionIsPass = selectedItems.length > 0 ? selectedItems[0].status === "Pass" : null;

  const canSelect = (studentId, semester) => {
    const stu = students.find(s => s.studentId === studentId);
    const stats = getSemesterStats(stu?.semesters?.[semester]);
    if (!stats) return false;
    if (selected.length === 0) return true;
    const isPass = stats.status === "Pass";
    return isPass === selectionIsPass;
  };

  const toggleSelect = (studentId, semester) => {
    if (!canSelect(studentId, semester)) return;
    const key = `${studentId}|${semester}`;
    setSelected(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const moveToTable = () => {
    const toMove = selected.map(key => {
      const [studentId, semester] = key.split("|");
      const stu = students.find(s => s.studentId === studentId);
      const recs = stu?.semesters?.[semester] || [];
      const stats = getSemesterStats(recs);
      return { key, studentId, studentName: stu?.studentName || studentId, semester, ...stats };
    }).filter(m => m.records && m.records.length > 0);

    setMoved(prev => {
      const existing = new Set(prev.map(p => p.key));
      return [...prev, ...toMove.filter(t => !existing.has(t.key))];
    });
    setSelected([]);
  };

  const removeFromMoved = (id) => {
    if (id === "all") { setMoved([]); return; }
    setMoved(prev => prev.filter(s => s.key !== id));
  };

  const handleNav = (item) => { setActiveNav(item.label); navigate(item.path); };

  const activeFilters = [filterSem, filterSub, filterStatus].filter(Boolean).length;

  const hCell = (align = "left", isLast = false) => ({
    padding:"11px 14px", textAlign:align,
    fontSize:11.5, color:C.med, fontWeight:600,
    whiteSpace:"nowrap", borderBottom:`1px solid ${C.border}`,
    borderRight: isLast ? "none" : `1px solid ${C.border}`,
    fontFamily:"'Playfair Display',serif", letterSpacing:0.5,
  });

  const dCell = (align = "left", isLast = false, extra = {}) => ({
    padding:"12px 14px", textAlign:align,
    borderRight: isLast ? "none" : `1px solid ${C.border}`,
    ...extra,
  });

  return (
    <>
      <style>{CSS}</style>
      <div style={{
        display:"flex", margin:0, padding:0,
        minHeight:"100vh", width:"100%",
        background:C.pageBg, fontFamily:"'EB Garamond', serif",
        boxSizing:"border-box",
      }}>

        {/* Sidebar */}
        <aside style={{
          width:220, background:C.sidebarBg,
          display:"flex", flexDirection:"column",
          position:"fixed", top:0, left:0, height:"100vh", zIndex:10,
          animation:"sideSlide 0.55s cubic-bezier(0.22,1,0.36,1) both",
        }}>
          <div style={{ padding:"22px 20px 18px", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, animation:"fadeIn 0.6s ease 0.3s both" }}>
              <div style={{
                width:36, height:36, borderRadius:8, background:C.accent,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
                animation:"spinIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s both",
              }}>🎓</div>
              <div>
                <div style={{ color:"#fff", fontWeight:700, fontSize:13, lineHeight:1.2, fontFamily:"'Playfair Display',serif" }}>Student Marks</div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:10 }}>Management System</div>
              </div>
            </div>
          </div>
          <nav style={{ flex:1, padding:"18px 12px 0" }}>
            {navItems.map((item, i) => {
              const active = activeNav === item.label;
              return (
                <button key={item.label} className="nav-btn" onClick={() => handleNav(item)} style={{
                  display:"flex", alignItems:"center", gap:10, width:"100%",
                  padding:"10px 12px", borderRadius:8, border:"none", cursor:"pointer",
                  background: active ? "rgba(184,115,64,0.22)" : "transparent",
                  color: active ? C.accentLight : "rgba(255,255,255,0.55)",
                  fontSize:13, fontFamily:"'Playfair Display', serif", textAlign:"left",
                  marginBottom:4,
                  animation:`slideRight 0.45s ease ${0.45 + i * 0.08}s both`,
                }}>
                  <Icon d={IC[item.iconKey]} size={16} color={active ? C.accentLight : "rgba(255,255,255,0.55)"} />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div style={{
            margin:"0 12px 14px", padding:"12px 14px", borderRadius:10,
            background:"rgba(184,115,64,0.14)", border:"1px solid rgba(184,115,64,0.28)",
            animation:"fadeUp 0.5s ease 0.7s both",
          }}>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:10, textTransform:"uppercase", letterSpacing:1 }}>Academic Year</div>
            <div style={{ color:"#fff", fontSize:14, fontWeight:700, marginTop:3, fontFamily:"'Playfair Display',serif" }}>2024 – 2025</div>
          </div>
          <div style={{
            margin:"0 12px 14px", padding:"10px 12px", borderRadius:10,
            background:"rgba(255,255,255,0.04)", display:"flex", alignItems:"center", gap:10,
            animation:"fadeUp 0.5s ease 0.78s both",
          }}>
            <div style={{
              width:32, height:32, borderRadius:"50%", background:C.accent,
              display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:13, fontWeight:700,
            }}>A</div>
            <div>
              <div style={{ color:"#fff", fontSize:12, fontWeight:600, fontFamily:"'Playfair Display',serif" }}>Admin User</div>
              <div style={{ color:"rgba(255,255,255,0.35)", fontSize:10 }}>Administrator</div>
            </div>
          </div>
          <button className="action-btn" onClick={() => navigate("/")} style={{
            margin:"0 12px 20px", padding:"10px 14px", borderRadius:8, border:"none",
            background:"rgba(184,115,64,0.18)", color:C.accentLight, cursor:"pointer",
            display:"flex", alignItems:"center", gap:8,
            fontSize:13, fontFamily:"'Playfair Display', serif",
            animation:"fadeUp 0.5s ease 0.86s both",
          }}>
            <Icon d={IC.login} size={16} color={C.accentLight} /> Login
          </button>
        </aside>

        {/* Main content */}
        <main style={{
          marginLeft:220, flex:1,
          padding:"28px 28px 40px",
          minHeight:"100vh", boxSizing:"border-box",
        }}>
          <div style={{ marginBottom:22, animation:"fadeUp 0.5s ease 0.2s both" }}>
            <h2 style={{ margin:0, fontSize:22, fontWeight:700, color:C.dark, fontFamily:"'Playfair Display',serif" }}>Students</h2>
            <p style={{ margin:"4px 0 0", fontSize:12, color:C.med }}>
              Manage and view all student records grouped by semester.
            </p>
          </div>

          {errMsg && (
            <div style={{
              background:"rgba(185,64,64,0.08)", border:`1px solid rgba(185,64,64,0.3)`,
              borderRadius:8, padding:"10px 14px", marginBottom:16, color:"#9B2B2B",
              fontSize:12, fontFamily:"'EB Garamond',serif",
            }}>
              Unable to load students: {errMsg}. Ensure the server is running on port 5000.
            </div>
          )}

          {loading ? (
            <div style={{ textAlign:"center", padding:40, color:C.med, fontFamily:"'EB Garamond',serif", fontSize:14 }}>
              Loading records…
            </div>
          ) : (
            <div style={{
              background:C.card, borderRadius:14, border:`1px solid ${C.border}`,
              overflow:"hidden", animation:"fadeUp 0.55s ease 0.35s both",
            }}>
              {/* Toolbar */}
              <div style={{
                display:"flex", alignItems:"center", justifyContent:"space-between",
                padding:"14px 20px", borderBottom:`1px solid ${C.border}`,
                flexWrap:"wrap", gap:10,
              }}>
                <div style={{
                  display:"flex", alignItems:"center", gap:8,
                  background:"#EFE6D8", borderRadius:8, padding:"7px 12px",
                  border:`1px solid ${C.border}`, minWidth:220, flex:"1 1 220px", maxWidth:280,
                }}>
                  <Icon d={IC.search} size={13} color={C.med} />
                  <input
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(1); }}
                    placeholder="Search name or ID..."
                    style={{
                      border:"none", background:"transparent", outline:"none",
                      fontSize:12, color:C.dark, fontFamily:"'EB Garamond',serif", width:"100%",
                    }}
                  />
                </div>

                <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                  <button onClick={() => setShowFilters(f => !f)} className="action-btn" style={{
                    display:"flex", alignItems:"center", gap:6,
                    padding:"7px 13px", borderRadius:8,
                    border:`1px solid ${activeFilters > 0 ? C.accent : C.border}`,
                    background: activeFilters > 0 ? "rgba(184,115,64,0.12)" : C.card,
                    color: activeFilters > 0 ? C.accent : C.med, cursor:"pointer", fontSize:12,
                    fontFamily:"'EB Garamond',serif",
                  }}>
                    <Icon d={IC.filter} size={13} color={activeFilters > 0 ? C.accent : C.med} />
                    Filter {activeFilters > 0 && `(${activeFilters})`}
                  </button>

                  {showFilters && (
                    <>
                      <FilterDropdown label="Semester" options={allSemesters.length ? allSemesters : ["No semesters"]} value={filterSem} onChange={v => { setFilterSem(v); setPage(1); }} />
                      <FilterDropdown label="Subject" options={allSubjects.length ? allSubjects : ["No subjects"]} value={filterSub} onChange={v => { setFilterSub(v); setPage(1); }} />
                      <FilterDropdown label="Status" options={["PASS","FAIL"]} value={filterStatus} onChange={v => { setFilterStatus(v); setPage(1); }} />
                      {activeFilters > 0 && (
                        <button onClick={() => { setFilterSem(""); setFilterSub(""); setFilterStatus(""); setPage(1); }} className="action-btn" style={{
                          padding:"6px 10px", borderRadius:6, border:`1px solid ${C.border}`,
                          background:"transparent", color:C.med, cursor:"pointer", fontSize:11,
                          fontFamily:"'EB Garamond',serif",
                        }}>Clear</button>
                      )}
                    </>
                  )}

                  {selected.length > 0 && (
                    <button onClick={moveToTable} className="action-btn" style={{
                      display:"flex", alignItems:"center", gap:6,
                      padding:"7px 14px", borderRadius:8,
                      border:`1px solid ${C.accent}`,
                      background:C.accent, color:"#fff", cursor:"pointer", fontSize:12,
                      fontFamily:"'EB Garamond',serif", fontWeight:600,
                    }}>
                      <Icon d={IC.move} size={13} color="#fff" />
                      Move {selected.length} Record{selected.length > 1 ? "s" : ""}
                    </button>
                  )}
                </div>
              </div>

              {/* Category lock notice */}
              {selected.length > 0 && (
                <div style={{
                  padding:"8px 20px",
                  background: selectionIsPass ? "rgba(78,140,95,0.08)" : "rgba(185,64,64,0.08)",
                  borderBottom:`1px solid ${selectionIsPass ? "rgba(78,140,95,0.2)" : "rgba(185,64,64,0.2)"}`,
                  fontSize:11, color: selectionIsPass ? "#2D6B31" : "#9B2B2B",
                  fontFamily:"'EB Garamond',serif", fontStyle:"italic",
                  display:"flex", alignItems:"center", gap:6,
                }}>
                  <Icon d={IC.check} size={12} color={selectionIsPass ? "#2D6B31" : "#9B2B2B"} />
                  {selectionIsPass
                    ? "Selection locked to PASS semesters only — deselect all to switch categories."
                    : "Selection locked to FAIL semesters only — deselect all to switch categories."}
                </div>
              )}

              {/* Table */}
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", minWidth:720 }}>
                  <thead>
                    <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                      <th style={hCell("left", false)}>Student Name</th>
                      <th style={hCell("left", false)}>ID</th>
                      <th style={hCell("left", false)}>DOB</th>
                      <th style={hCell("center", false)}>Semester</th>
                      <th style={hCell("center", false)}>Percentage</th>
                      <th style={hCell("center", false)}>Status</th>
                      <th style={hCell("center", false)}>Select</th>
                      <th style={hCell("center", true)}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageGroups.map((group, groupIdx) => {
                      const s = group.student;
                      const av = avatarColors[groupIdx % avatarColors.length];
                      const rowCount = group.rows.length;
                      return group.rows.map((row, idx) => {
                        const key = `${s.studentId}|${row.semester}`;
                        const isSelected = selected.includes(key);
                        const selectable = canSelect(s.studentId, row.semester);
                        const pass = row.stats.status === "Pass";
                        const isFirstRow = idx === 0;

                        return (
                          <tr key={key} className="row-hover" style={{
                            background: isSelected
                              ? (pass ? "rgba(78,140,95,0.06)" : "rgba(185,64,64,0.05)")
                              : (groupIdx % 2 === 0 ? C.card : "#F6EEE0"),
                            borderBottom:`1px solid ${C.border}`,
                            opacity: selectable ? 1 : 0.55,
                          }}>
                            {isFirstRow && (
                              <>
                                <td rowSpan={rowCount} style={dCell("left", false, { verticalAlign:"middle" })}>
                                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                                    <div style={{
                                      width:30, height:30, borderRadius:"50%",
                                      background:av.bg, color:av.text,
                                      display:"flex", alignItems:"center", justifyContent:"center",
                                      fontSize:10.5, fontWeight:700, flexShrink:0, fontFamily:"'Playfair Display',serif",
                                    }}>{initials(s.studentName)}</div>
                                    <span style={{ fontSize:13, color:C.dark, fontWeight:600, fontFamily:"'Playfair Display',serif" }}>{s.studentName}</span>
                                  </div>
                                </td>
                                <td rowSpan={rowCount} style={dCell("left", false, { verticalAlign:"middle", fontSize:12, color:C.med, fontFamily:"'EB Garamond',serif" })}>
                                  #{s.studentId}
                                </td>
                                <td rowSpan={rowCount} style={dCell("left", false, { verticalAlign:"middle", fontSize:12, color:C.dark, fontFamily:"'EB Garamond',serif" })}>
                                  {formatDate(s.dob)}
                                </td>
                              </>
                            )}
                            <td style={dCell("center", false, { fontSize:13, fontWeight:600, color:C.dark, fontFamily:"'Playfair Display',serif", verticalAlign:"middle" })}>
                              {row.semester}
                            </td>
                            <td style={dCell("center", false, { fontSize:13, fontWeight:700, color:C.dark, fontFamily:"'Playfair Display',serif", verticalAlign:"middle" })}>
                              {row.stats.avgPct}%
                            </td>
                            <td style={dCell("center", false, { verticalAlign:"middle" })}>
                              <span style={{
                                background: pass ? "#D6EDD8" : "#F5D5D5",
                                color: pass ? "#2D6B31" : "#9B2B2B",
                                padding:"3px 10px", borderRadius:4,
                                fontSize:10.5, fontWeight:700, letterSpacing:0.5,
                              }}>
                                {pass ? "PASS" : "FAIL"}
                              </span>
                            </td>
                            <td style={dCell("center", false, { verticalAlign:"middle" })}>
                              <div
                                className={`cb-custom ${isSelected ? "checked" : ""} ${!selectable ? "disabled" : ""}`}
                                onClick={() => toggleSelect(s.studentId, row.semester)}
                                title={selectable ? "Select this semester" : "Category locked"}
                                style={{ margin:"0 auto" }}
                              >
                                {isSelected && (
                                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                )}
                              </div>
                            </td>
                            <td style={dCell("center", true, { verticalAlign:"middle" })}>
                              <button className="icon-btn" onClick={() => setViewTarget({
                                studentName: s.studentName,
                                studentId: s.studentId,
                                dob: s.dob,
                                semester: row.semester,
                                records: row.records,
                              })} style={{
                                background:"transparent", border:"none", cursor:"pointer",
                                padding:"4px 8px", display:"inline-flex", alignItems:"center", gap:4,
                                color:C.accent, fontSize:11.5, fontFamily:"'EB Garamond',serif",
                              }}>
                                <Icon d={IC.eye} size={13} color={C.accent} /> View
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })}
                    {pageGroups.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ padding:"36px", textAlign:"center",
                          color:C.med, fontSize:13.5, fontFamily:"'EB Garamond',serif", fontStyle:"italic" }}>
                          No records found matching your criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
              {totalPages <= 1 && (
                <div style={{
                  padding:"10px 20px", borderTop:`1px solid ${C.border}`,
                  textAlign:"center",
                  fontSize:11, color:C.med, fontFamily:"'EB Garamond',serif",
                }}>
                  Showing {allRows.length} of {allRows.length} records
                </div>
              )}
            </div>
          )}

          <SelectedTable items={moved} onRemove={removeFromMoved} />
        </main>

        {viewTarget && (
          <BookReportCard
            studentName={viewTarget.studentName}
            studentId={viewTarget.studentId}
            dob={viewTarget.dob}
            semester={viewTarget.semester}
            records={viewTarget.records}
            onClose={() => setViewTarget(null)}
          />
        )}
      </div>
    </>
  );
}