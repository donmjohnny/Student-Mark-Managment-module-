import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const API_URL = "http://localhost:5000";

/* ── colour tokens ── */
const C = {
  sidebarBg:   "#2C1A0E",
  dark:        "#3D2B1F",
  med:         "#7A5C44",
  accent:      "#B87340",
  accentLight: "#D4956A",
  pageBg:      "#FDF9F1",
  card:        "#FFFFFF",
  inputBg:     "#FDF9F1",
  border:      "#E8DCCA",
  greenText:   "#2E7D32",
  greenBg:     "#E8F5E9",
  redText:     "#C62828",
  redBg:       "#FFEBEE",
  yellowText:  "#B87340",
  yellowBg:    "#FDE9C8",
  toastBg:     "#3D2B1F",
  toastText:   "#FDE9C8",
};

/* ── 8 Semesters × 5 Subjects ── */
const SEMESTER_SUBJECTS = {
  S1: ["Mathematics", "Physics", "Chemistry", "English", "Computer Science"],
  S2: ["Mathematics", "Physics", "Chemistry", "English", "Biology"],
  S3: ["Mathematics", "Electronics", "Data Structures", "English", "Environmental Science"],
  S4: ["Algorithms", "Database Systems", "Operating Systems", "English", "Software Engineering"],
  S5: ["Machine Learning", "Web Development", "Computer Networks", "English", "Cloud Computing"],
  S6: ["Artificial Intelligence", "Cyber Security", "Mobile App Development", "English", "Big Data Analytics"],
  S7: ["Deep Learning", "Blockchain Technology", "Internet of Things", "English", "Project Management"],
  S8: ["Capstone Project", "Industrial Internship", "Research Methodology", "English", "Entrepreneurship"],
};

const ALL_SEMESTERS = Object.keys(SEMESTER_SUBJECTS);
const FIXED_OUT_OF = 80;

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
@keyframes slideUpToast {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes spinIn {
  from { transform: rotate(-90deg) scale(0.7); opacity: 0; }
  to   { transform: rotate(0deg) scale(1);     opacity: 1; }
}
@keyframes slideRight {
  from { transform: translateX(-18px); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(184,115,64,0.0); }
  50%       { box-shadow: 0 0 0 6px rgba(184,115,64,0.18); }
}
.nav-btn {
  transition: background 0.18s, color 0.18s, transform 0.15s;
}
.nav-btn:hover {
  transform: translateX(3px);
}
.card-hover {
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.card-hover:hover {
  box-shadow: 0 8px 24px rgba(61,43,31,0.06);
  transform: translateY(-2px);
}
.input-field {
  box-sizing: border-box;
  width: 100%;
  height: 42px;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid ${C.border};
  background: ${C.inputBg};
  color: ${C.dark};
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
}
.input-field:focus {
  border-color: ${C.accent};
}
.input-field.error {
  border-color: #d32f2f;
  background: #ffebee;
}
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type=number] {
  -moz-appearance: textfield;
}
.toast-note {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
  background-color: ${C.toastBg};
  color: ${C.toastText};
  padding: 16px 24px;
  border-radius: 8px;
  border-left: 6px solid ${C.accent};
  box-shadow: 0 10px 30px rgba(61, 43, 31, 0.4);
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: slideUpToast 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  max-width: 420px;
  line-height: 1.4;
}
.sem-tab {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid ${C.border};
  background: ${C.card};
  color: ${C.med};
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.sem-tab.active {
  background: ${C.accent};
  color: #fff;
  border-color: ${C.accent};
}
.sem-tab.filled {
  background: ${C.dark};
  color: #fff;
  border-color: ${C.dark};
}
.sem-tab:hover:not(.active):not(.filled) {
  border-color: ${C.accent};
  color: ${C.accent};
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
`;

const Icon = ({ d, size = 18, color = C.dark, sw = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const IC = {
  grid:   "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  pen:    "M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z",
  chart:  "M3 3v18h18M7 16l4-4 4 4 5-5",
  user:   "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z",
  book:   "M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 004 17V5a2 2 0 012-2h14v14H6.5",
  save:   "M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8",
  refresh:"M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  check:  "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  alert:  "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  info:   "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  login:  "M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3",
};

const navItems = [
  { iconKey: "grid",  label: "Dashboard", path: "/home" },
  { iconKey: "pen",   label: "Add Marks", path: "/form" },
  { iconKey: "chart", label: "Reports",   path: "/report" },
];

const buildInitialSemesterData = () => {
  const data = {};
  ALL_SEMESTERS.forEach((sem) => {
    data[sem] = SEMESTER_SUBJECTS[sem].map((s) => ({
      subject: s,
      marks: "",
      outOfMarks: FIXED_OUT_OF,
      id: undefined,
    }));
  });
  return data;
};

export default function Form() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Add Marks");

  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [dob, setDob] = useState("");
  const [activeSemester, setActiveSemester] = useState("S1");
  const [allData, setAllData] = useState(buildInitialSemesterData);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [idVerified, setIdVerified] = useState(null);
  const [existingName, setExistingName] = useState("");
  const [fetchedForId, setFetchedForId] = useState("");

  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });
  const showToast = (msg, type = "success") => {
    setNotification({ show: true, message: msg, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "success" }), 4000);
  };

  const handleNav = (item) => {
    setActiveNav(item.label);
    navigate(item.path);
  };

  const fetchStudentData = async (id, name) => {
    if (!id.trim() || !name.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/students/${id.trim()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.length === 0) return;

      const dbName = data[0].studentName;
      if (dbName.toLowerCase() !== name.trim().toLowerCase()) {
        showToast(`This ID is registered under "${dbName}". Please use that name.`, "error");
        setIdVerified(false);
        setExistingName(dbName);
        return;
      }

      setIdVerified(true);
      setExistingName("");
      setDob(data[0].dob);
      setFetchedForId(id.trim());

      const newData = buildInitialSemesterData();
      data.forEach((record) => {
        if (newData[record.semester]) {
          const idx = newData[record.semester].findIndex((s) => s.subject === record.subject);
          if (idx !== -1) {
            newData[record.semester][idx] = {
              ...newData[record.semester][idx],
              marks: String(record.marks),
              outOfMarks: record.outOfMarks,
              id: record.id,
            };
          }
        }
      });
      setAllData(newData);
      showToast(`Loaded ${data.length} existing records for ${dbName}.`, "success");
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleIdBlur = async (id) => {
    if (!id.trim()) return;
    try {
      const checkRes = await fetch(`${API_URL}/api/students/check/${id.trim()}`);
      const checkData = await checkRes.json();
      if (checkData.exists) {
        setExistingName(checkData.existingName);
        if (studentName.trim() && checkData.existingName.toLowerCase() !== studentName.trim().toLowerCase()) {
          setIdVerified(false);
          showToast(`ID "${id}" belongs to "${checkData.existingName}". Please use that name.`, "error");
          return;
        }
        setIdVerified(true);
        if (studentName.trim()) await fetchStudentData(id, studentName);
      } else {
        setIdVerified(true);
        setExistingName("");
      }
    } catch {
      // silent
    }
  };

  const semesterHasData = (sem) =>
    allData[sem].some((s) => s.marks !== "" && s.marks !== null && s.marks !== undefined);

  const updateSubject = (sem, idx, value) => {
    if (value === "") {
      setAllData((prev) => ({
        ...prev,
        [sem]: prev[sem].map((sub, i) => (i === idx ? { ...sub, marks: "" } : sub)),
      }));
    } else {
      const num = Number(value);
      if (!isNaN(num) && num >= 0 && num <= FIXED_OUT_OF) {
        setAllData((prev) => ({
          ...prev,
          [sem]: prev[sem].map((sub, i) => (i === idx ? { ...sub, marks: String(num) } : sub)),
        }));
      }
    }
    if (errors[`${sem}_${idx}`]) {
      const n = { ...errors };
      delete n[`${sem}_${idx}`];
      setErrors(n);
    }
  };

  const validate = () => {
    const e = {};
    if (!studentName.trim()) e.name = true;
    if (!studentId.trim()) e.id = true;
    if (!dob) e.dob = true;

    ALL_SEMESTERS.forEach((sem) => {
      allData[sem].forEach((sub, i) => {
        if (sub.marks !== "") {
          const m = Number(sub.marks);
          if (isNaN(m) || m < 0 || m > FIXED_OUT_OF) {
            e[`${sem}_${i}`] = true;
          }
        }
      });
    });

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const resetForm = () => {
    setStudentName("");
    setStudentId("");
    setDob("");
    setActiveSemester("S1");
    setAllData(buildInitialSemesterData());
    setErrors({});
    setIdVerified(null);
    setExistingName("");
    setFetchedForId("");
  };

  const performSave = async (entries) => {
    let successCount = 0;
    let updateCount = 0;
    let duplicateCount = 0;
    const failed = [];

    for (const entry of entries) {
      try {
        let res;
        if (entry.id) {
          res = await fetch(`${API_URL}/api/students/${entry.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(entry),
          });
        } else {
          res = await fetch(`${API_URL}/api/students`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(entry),
          });
        }
        const data = await res.json();
        if (res.ok) {
          if (entry.id) updateCount++;
          else successCount++;
        } else if (res.status === 409) {
          duplicateCount++;
        } else {
          failed.push(`${entry.semester}-${entry.subject}: ${data.message}`);
        }
      } catch (err) {
        failed.push(`${entry.semester}-${entry.subject}: Network error`);
      }
    }

    return { successCount, updateCount, duplicateCount, failed };
  };

  const handleSave = async () => {
    if (!validate()) {
      showToast("Please fill in all required fields correctly.", "error");
      return;
    }

    let verified = idVerified;
    if (verified === null || verified === false) {
      try {
        const res = await fetch(`${API_URL}/api/students/check/${studentId.trim()}`);
        const data = await res.json();
        if (data.exists && data.existingName.toLowerCase() !== studentName.trim().toLowerCase()) {
          showToast(
            `ID "${studentId}" is registered under "${data.existingName}". Please use that name.`,
            "error"
          );
          setIdVerified(false);
          setExistingName(data.existingName);
          return;
        }
        verified = true;
      } catch {
        verified = true;
      }
    }

    const entries = [];
    ALL_SEMESTERS.forEach((sem) => {
      allData[sem].forEach((sub) => {
        if (sub.marks !== "" && sub.marks !== null && sub.marks !== undefined) {
          entries.push({
            studentName: studentName.trim(),
            studentId: studentId.trim(),
            dob,
            semester: sem,
            subject: sub.subject,
            marks: Number(sub.marks),
            outOfMarks: FIXED_OUT_OF,
            id: sub.id,
          });
        }
      });
    });

    if (entries.length === 0) {
      showToast("Please enter marks for at least one subject.", "error");
      return;
    }

    setSaving(true);
    const result = await performSave(entries);
    setSaving(false);

    let msg = "";
    if (result.successCount > 0) msg += `Created ${result.successCount}. `;
    if (result.updateCount > 0) msg += `Updated ${result.updateCount}. `;
    if (result.duplicateCount > 0) msg += `Skipped ${result.duplicateCount} duplicates. `;
    if (result.failed.length > 0) msg += `${result.failed.length} failed.`;

    showToast(msg.trim() || "Nothing to save.", result.successCount > 0 || result.updateCount > 0 ? "success" : "info");

    if (result.successCount > 0 || result.updateCount > 0) {
      resetForm();
    }
  };

  const handleReset = () => {
    resetForm();
    showToast("Form reset.", "success");
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isCsv = file.name.toLowerCase().endsWith(".csv");
    const isXlsx = file.name.toLowerCase().endsWith(".xlsx") || file.name.toLowerCase().endsWith(".xls");

    if (!isCsv && !isXlsx) {
      showToast("Please upload a .csv or .xlsx file", "error");
      e.target.value = null;
      return;
    }

    showToast(`Reading ${file.name}...`, "info");

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let rows = [];

        if (isCsv) {
          const text = event.target.result;
          rows = text.split("\n").map((r) => r.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
        } else {
          try {
            const XLSX = await import("xlsx");
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
          } catch {
            showToast("XLSX support requires: npm install xlsx", "error");
            e.target.value = null;
            return;
          }
        }

        rows = rows.filter((r) => r.some((c) => c !== "" && c !== null && c !== undefined));
        if (rows.length < 2) {
          showToast("File appears to be empty or invalid.", "error");
          e.target.value = null;
          return;
        }

        const header = rows[0].map((c) => String(c).toLowerCase().trim());
        const hasHeader = header.includes("studentname") || header.includes("studentid") || header.includes("marks");
        const startIdx = hasHeader ? 1 : 0;

        const getCol = (key, altKeys) => {
          const keys = [key, ...(altKeys || [])];
          for (const k of keys) {
            const idx = header.findIndex((h) => h.includes(k.toLowerCase()));
            if (idx >= 0) return idx;
          }
          return -1;
        };

        let nameIdx, idIdx, dobIdx, semIdx, subIdx, marksIdx, outIdx;
        if (hasHeader) {
          nameIdx = getCol("studentname", ["name"]);
          idIdx = getCol("studentid", ["id", "roll"]);
          dobIdx = getCol("dob", ["date", "birth"]);
          semIdx = getCol("semester", ["sem"]);
          subIdx = getCol("subject", ["sub"]);
          marksIdx = getCol("marks", ["mark", "obtained", "score"]);
          outIdx = getCol("outofmarks", ["outof", "max", "total"]);
        }

        const entries = [];
        let fileName = "";
        let fileId = "";
        let fileDob = "";

        for (let i = startIdx; i < rows.length; i++) {
          const row = rows[i];
          if (row.length < 5) continue;

          let name, id, dobVal, sem, sub, marks, outOf;
          if (hasHeader && nameIdx >= 0) {
            name = row[nameIdx];
            id = idIdx >= 0 ? row[idIdx] : undefined;
            dobVal = dobIdx >= 0 ? row[dobIdx] : undefined;
            sem = semIdx >= 0 ? row[semIdx] : undefined;
            sub = subIdx >= 0 ? row[subIdx] : undefined;
            marks = marksIdx >= 0 ? row[marksIdx] : undefined;
            outOf = outIdx >= 0 ? row[outIdx] : undefined;
          } else {
            [name, id, dobVal, sem, sub, marks, outOf] = row;
          }

          if (!name || !id || !sem || !sub || marks === undefined || marks === "") continue;

          if (!fileName) fileName = String(name).trim();
          if (!fileId) fileId = String(id).trim();
          if (!fileDob && dobVal) fileDob = String(dobVal).trim();

          entries.push({
            studentName: String(name).trim(),
            studentId: String(id).trim(),
            dob: String(dobVal || "2000-01-01").trim(),
            semester: String(sem).trim(),
            subject: String(sub).trim(),
            marks: Number(marks),
            outOfMarks: Number(outOf) || FIXED_OUT_OF,
          });
        }

        if (entries.length === 0) {
          showToast("No valid data found in file.", "error");
          e.target.value = null;
          return;
        }

        try {
          const checkRes = await fetch(`${API_URL}/api/students/check/${fileId}`);
          const checkData = await checkRes.json();
          if (checkData.exists) {
            if (checkData.existingName.toLowerCase() !== fileName.toLowerCase()) {
              showToast(`ID belongs to "${checkData.existingName}". File has "${fileName}".`, "error");
              e.target.value = null;
              return;
            }
          }
        } catch {
          // proceed
        }

        setStudentName(fileName);
        setStudentId(fileId);
        if (fileDob) setDob(fileDob);
        setFetchedForId(fileId);

        const newData = buildInitialSemesterData();
        entries.forEach((entry) => {
          if (newData[entry.semester]) {
            const idx = newData[entry.semester].findIndex((s) => s.subject === entry.subject);
            if (idx !== -1) {
              newData[entry.semester][idx] = {
                ...newData[entry.semester][idx],
                marks: String(entry.marks),
                outOfMarks: entry.outOfMarks,
              };
            }
          }
        });
        setAllData(newData);

        showToast(`Importing ${entries.length} entries...`, "info");
        const result = await performSave(entries);

        let msg = "";
        if (result.successCount > 0) msg += `Created ${result.successCount}. `;
        if (result.updateCount > 0) msg += `Updated ${result.updateCount}. `;
        if (result.duplicateCount > 0) msg += `Skipped ${result.duplicateCount} duplicates. `;
        if (result.failed.length > 0) msg += `${result.failed.length} failed.`;

        showToast(msg.trim() || "Import complete.", result.successCount > 0 || result.updateCount > 0 ? "success" : "info");

        if (result.successCount > 0 || result.updateCount > 0) {
          resetForm();
        }

        e.target.value = null;
      } catch (err) {
        showToast("Failed to parse file. Ensure it's a valid CSV/XLSX.", "error");
        e.target.value = null;
      }
    };

    if (isCsv) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  };

  const allSubjects = ALL_SEMESTERS.flatMap((sem) => allData[sem]);
  const filledSubjects = allSubjects.filter((s) => s.marks !== "");
  const totalObtained = filledSubjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);
  const totalMax = filledSubjects.reduce((sum, s) => sum + (Number(s.outOfMarks) || 0), 0);
  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;
  const donutData = [
    { name: "Score", value: Number(percentage), color: C.accent },
    { name: "Remaining", value: Math.max(0, 100 - Number(percentage)), color: C.border },
  ];

  return (
    <>
      <style>{CSS}</style>

      {notification.show && (
        <div className="toast-note">
          <Icon d={notification.type === "error" ? IC.alert : notification.type === "info" ? IC.info : IC.check} size={20} color={C.toastText} />
          {notification.message}
        </div>
      )}

      <div style={{ display: "flex", minHeight: "100vh", width: "100%", background: C.pageBg, fontFamily: "'Georgia', serif", boxSizing: "border-box" }}>

        {/* ── Sidebar (matches Home.jsx exactly) ── */}
        <aside style={{
          width: 220, background: C.sidebarBg, display: "flex", flexDirection: "column",
          position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 10,
          animation: "sideSlide 0.55s cubic-bezier(0.22,1,0.36,1) both",
        }}>

          {/* Logo */}
          <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, animation: "fadeIn 0.6s ease 0.3s both" }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8, background: C.accent,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                animation: "spinIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s both",
              }}>🎓</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>Student Marks</div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10 }}>Management System</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "18px 12px 0" }}>
            {navItems.map((item, i) => {
              const active = activeNav === item.label;
              return (
                <button key={item.label} className="nav-btn"
                  onClick={() => handleNav(item)} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                  background: active ? "rgba(184,115,64,0.22)" : "transparent",
                  color: active ? C.accentLight : "rgba(255,255,255,0.55)",
                  fontSize: 13, fontFamily: "'Georgia', serif", textAlign: "left",
                  marginBottom: 4,
                  animation: `slideRight 0.45s ease ${0.45 + i * 0.08}s both`,
                  ...(active ? { animation: `slideRight 0.45s ease ${0.45 + i*0.08}s both, pulse 2.4s ease 1.2s infinite` } : {}),
                }}>
                  <Icon d={IC[item.iconKey]} size={16}
                    color={active ? C.accentLight : "rgba(255,255,255,0.55)"} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Academic Year */}
          <div style={{
            margin: "0 12px 14px", padding: "12px 14px", borderRadius: 10,
            background: "rgba(184,115,64,0.14)", border: "1px solid rgba(184,115,64,0.28)",
            animation: "fadeUp 0.5s ease 0.7s both",
          }}>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>
              Academic Year
            </div>
            <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, marginTop: 3 }}>2024 – 2025</div>
          </div>

          {/* Admin */}
          <div style={{
            margin: "0 12px 14px", padding: "10px 12px", borderRadius: 10,
            background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: 10,
            animation: "fadeUp 0.5s ease 0.78s both",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", background: C.accent,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: 13, fontWeight: 700,
            }}>A</div>
            <div>
              <div style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Admin User</div>
              <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}>Administrator</div>
            </div>
          </div>

          {/* Login */}
          <button className="action-btn" onClick={() => navigate("/")} style={{
            margin: "0 12px 20px", padding: "10px 14px", borderRadius: 8, border: "none",
            background: "rgba(184,115,64,0.18)", color: C.accentLight, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 8,
            fontSize: 13, fontFamily: "'Georgia', serif",
            animation: "fadeUp 0.5s ease 0.86s both",
          }}>
            <Icon d={IC.login} size={16} color={C.accentLight} /> Login
          </button>
        </aside>

        {/* ── Main ── */}
        <main style={{ marginLeft: 220, flex: 1, padding: "24px 24px 36px 24px", minHeight: "100vh", boxSizing: "border-box", background: C.pageBg }}>

          <div style={{ animation: "fadeUp 0.5s ease 0.2s both" }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 700, color: C.dark }}>Student Marks Entry</h1>
            <p style={{ margin: "0 0 32px", color: C.med, fontSize: 13 }}>
              Enter academic performance data for all semesters. All filled semesters will be saved together.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1fr", gap: 24 }}>

            {/* Left Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24, animation: "fadeUp 0.5s ease 0.3s both" }}>

              {/* Student Info */}
              <div className="card-hover" style={{ background: C.card, borderRadius: 12, padding: 24, border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                  <Icon d={IC.user} size={18} color={C.accent} />
                  <h3 style={{ margin: 0, fontSize: 15, color: C.dark, fontWeight: 600 }}>Student Information</h3>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: C.dark, marginBottom: 6, fontWeight: 500 }}>
                      Student Name <span style={{ color: "#d32f2f" }}>*</span>
                    </label>
                    <input
                      type="text"
                      className={`input-field ${errors.name ? "error" : ""}`}
                      placeholder="Enter full name"
                      value={studentName}
                      onChange={(e) => { setStudentName(e.target.value); setIdVerified(null); if (errors.name) { const n = { ...errors }; delete n.name; setErrors(n); } }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: C.dark, marginBottom: 6, fontWeight: 500 }}>
                      Student ID <span style={{ color: "#d32f2f" }}>*</span>
                    </label>
                    <input
                      type="text"
                      className={`input-field ${errors.id ? "error" : ""}`}
                      placeholder="e.g. STU-2024-001"
                      value={studentId}
                      onChange={(e) => { setStudentId(e.target.value); setIdVerified(null); if (errors.id) { const n = { ...errors }; delete n.id; setErrors(n); } }}
                      onBlur={(e) => handleIdBlur(e.target.value)}
                    />
                    {idVerified === false && (
                      <div style={{ fontSize: 11, color: C.redText, marginTop: 4 }}>
                        Use name: "{existingName}"
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: C.dark, marginBottom: 6, fontWeight: 500 }}>
                      Date of Birth <span style={{ color: "#d32f2f" }}>*</span>
                    </label>
                    <input
                      type="date"
                      className={`input-field ${errors.dob ? "error" : ""}`}
                      value={dob}
                      onChange={(e) => { setDob(e.target.value); if (errors.dob) { const n = { ...errors }; delete n.dob; setErrors(n); } }}
                    />
                  </div>
                </div>
              </div>

              {/* Academic Results */}
              <div className="card-hover" style={{ background: C.card, borderRadius: 12, padding: "20px 24px", border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon d={IC.book} size={18} color={C.accent} />
                    <h3 style={{ margin: 0, fontSize: 15, color: C.dark, fontWeight: 600 }}>
                      Academic Results — {activeSemester}
                    </h3>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, color: C.med }}>
                      {filledSubjects.length} subject{filledSubjects.length !== 1 ? "s" : ""} filled
                    </span>
                    <input type="file" accept=".csv,.xlsx,.xls" id="excel-import" style={{ display: "none" }} onChange={handleExcelUpload} />
                    <label htmlFor="excel-import" style={{
                      background: C.card, border: `1px solid ${C.accent}`, color: C.accent,
                      padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                      cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                      transition: "background 0.2s"
                    }}>
                      <Icon d={IC.upload} size={14} color={C.accent} />
                      Import Excel/CSV
                    </label>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                  {ALL_SEMESTERS.map((sem) => {
                    const hasData = semesterHasData(sem);
                    const isActive = activeSemester === sem;
                    return (
                      <button
                        key={sem}
                        className={`sem-tab ${isActive ? "active" : ""} ${hasData ? "filled" : ""}`}
                        onClick={() => setActiveSemester(sem)}
                      >
                        {sem}
                        {hasData && <span style={{ fontSize: 10 }}>●</span>}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 12, borderBottom: `1px solid ${C.border}`, paddingBottom: 12, marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark }}>Subject</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark, textAlign: "center" }}>Out of</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark, textAlign: "center" }}>Marks</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark, textAlign: "center" }}>%</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark, textAlign: "center" }}>Status</div>
                </div>

                {allData[activeSemester].map((sub, i) => {
                  const markNum = Number(sub.marks);
                  const hasError = errors[`${activeSemester}_${i}`];
                  const isPass = !isNaN(markNum) && markNum >= FIXED_OUT_OF * 0.4 && sub.marks !== "";
                  const isFail = !isNaN(markNum) && markNum < FIXED_OUT_OF * 0.4 && sub.marks !== "";
                  const pct = sub.marks !== "" ? ((markNum / FIXED_OUT_OF) * 100).toFixed(1) : null;

                  return (
                    <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 12, alignItems: "center", marginBottom: 14 }}>
                      <div style={{ fontSize: 13, color: C.dark, fontWeight: 500 }}>{sub.subject}</div>
                      <div style={{ textAlign: "center", fontSize: 13, color: C.med, fontWeight: 600 }}>{FIXED_OUT_OF}</div>
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          min={0}
                          max={FIXED_OUT_OF}
                          className={`input-field ${hasError ? "error" : ""}`}
                          style={{ textAlign: "center", padding: "6px" }}
                          value={sub.marks}
                          onChange={(e) => updateSubject(activeSemester, i, e.target.value)}
                          placeholder="0"
                        />
                      </div>
                      <div style={{ textAlign: "center" }}>
                        {pct !== null ? (
                          <span style={{
                            fontSize: 12, fontWeight: 600,
                            color: Number(pct) >= 75 ? C.greenText : Number(pct) >= 40 ? C.accent : C.redText
                          }}>
                            {pct}%
                          </span>
                        ) : (
                          <span style={{ color: C.med, fontSize: 11 }}>--</span>
                        )}
                      </div>
                      <div style={{ textAlign: "center" }}>
                        {isPass ? (
                          <span style={{ background: C.greenBg, color: C.greenText, padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>Pass</span>
                        ) : isFail ? (
                          <span style={{ background: C.redBg, color: C.redText, padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>Fail</span>
                        ) : (
                          <span style={{ color: C.med, fontSize: 11 }}>--</span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {Object.keys(errors).some((k) => k.includes("_")) && (
                  <div style={{ marginTop: 8, fontSize: 12, color: C.redText, display: "flex", alignItems: "center", gap: 6 }}>
                    <Icon d={IC.alert} size={14} color={C.redText} />
                    Marks must be between 0 and {FIXED_OUT_OF}.
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    background: C.dark, color: "#fff", border: "none", borderRadius: 8,
                    padding: "12px 24px", fontSize: 14, fontWeight: 500, cursor: saving ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: 8, opacity: saving ? 0.7 : 1,
                  }}
                >
                  <Icon d={IC.save} size={16} color="#fff" />
                  {saving ? "Saving..." : "Save All Records"}
                </button>
                <button
                  onClick={handleReset}
                  disabled={saving}
                  style={{
                    background: C.card, color: C.dark, border: `1px solid ${C.border}`,
                    borderRadius: 8, padding: "12px 24px", fontSize: 14, fontWeight: 500,
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                  }}
                >
                  <Icon d={IC.refresh} size={16} color={C.dark} />
                  Reset Form
                </button>
              </div>
            </div>

            {/* Right Column — Preview */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24, animation: "fadeUp 0.5s ease 0.4s both" }}>
              <div className="card-hover" style={{ background: C.card, borderRadius: 12, padding: 24, border: `1px solid ${C.border}` }}>
                <h3 style={{ margin: "0 0 24px", fontSize: 15, color: C.dark, fontWeight: 600 }}>Performance Preview</h3>
                <div style={{ position: "relative", width: 140, height: 140, margin: "0 auto 24px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%" cy="50%"
                        innerRadius={55}
                        outerRadius={70}
                        stroke="none"
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 22, fontWeight: 700, color: C.dark }}>{percentage}%</span>
                    <span style={{ fontSize: 9, color: C.med, letterSpacing: 0.5, textTransform: "uppercase" }}>Total</span>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: C.med }}>Total Points</span>
                  <span style={{ fontSize: 13, color: C.dark, fontWeight: 600 }}>{totalObtained} / {totalMax}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: C.med }}>Subjects Filled</span>
                  <span style={{ fontSize: 13, color: C.dark, fontWeight: 600 }}>{filledSubjects.length}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: C.med }}>Semesters Active</span>
                  <span style={{ fontSize: 13, color: C.dark, fontWeight: 600 }}>
                    {ALL_SEMESTERS.filter(semesterHasData).length} / {ALL_SEMESTERS.length}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  );
}