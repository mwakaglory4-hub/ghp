import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PROJECTS = [
  { id: 1, name: "Construction of Kaloleni Dispensary", type: "Construction", facility: "Kaloleni Health Center", ward: "Kaloleni", status: "ongoing", progress: 65, budget: 120000000, spent: 78000000, start: "2024-01-15", end: "2024-12-31", coordinator: "Sarah Kimaro" },
  { id: 2, name: "Procurement of X-Ray Equipment", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "completed", progress: 100, budget: 85000000, spent: 85000000, start: "2023-06-01", end: "2024-03-30", coordinator: "John Mwangi" },
  { id: 3, name: "Vaccination Campaign — Polio", type: "Campaign", facility: "Arusha District Hospital", ward: "Ngarenaro", status: "ongoing", progress: 48, budget: 45000000, spent: 22000000, start: "2024-03-01", end: "2024-09-30", coordinator: "Sarah Kimaro" },
  { id: 4, name: "Renovation of Sekei Health Center", type: "Renovation", facility: "Sekei Health Center", ward: "Sekei", status: "planned", progress: 0, budget: 60000000, spent: 0, start: "2024-08-01", end: "2025-03-31", coordinator: "Peter Tarimo" },
  { id: 5, name: "Maternal Health Program", type: "Campaign", facility: "Themi Community Clinic", ward: "Themi", status: "overdue", progress: 30, budget: 28000000, spent: 12000000, start: "2023-09-01", end: "2024-02-28", coordinator: "Sarah Kimaro" },
  { id: 6, name: "Construction of Elerai Dispensary", type: "Construction", facility: "Elerai Dispensary", ward: "Elerai", status: "ongoing", progress: 82, budget: 95000000, spent: 78000000, start: "2023-11-01", end: "2024-10-31", coordinator: "John Mwangi" },
  { id: 7, name: "Medical Equipment — ICU Upgrade", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "planned", progress: 0, budget: 200000000, spent: 0, start: "2024-09-01", end: "2025-06-30", coordinator: "Peter Tarimo" },
  { id: 8, name: "Malaria Prevention Campaign", type: "Campaign", facility: "Arusha District Hospital", ward: "Engutoto", status: "completed", progress: 100, budget: 32000000, spent: 32000000, start: "2023-07-01", end: "2024-01-31", coordinator: "Sarah Kimaro" },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

function fmt(n) {
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

function Badge({ status }) {
  const s = STATUS_COLOR[status];
  return (
    <span style={{
      background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
      padding: "2px 8px", borderRadius: 12, textTransform: "uppercase", whiteSpace: "nowrap"
    }}>
      {status}
    </span>
  );
}

export default function Reports() {
  const navigate = useNavigate();
  const [reportType, setReportType] = useState("all");
  const [statusF, setStatusF] = useState("");
  const [wardF, setWardF] = useState("");
  const [typeF, setTypeF] = useState("");
  const [activeNav, setActiveNav] = useState("Reports");
  const [printing, setPrinting] = useState(false);

  const filtered = PROJECTS.filter(p => {
    const matchStatus = !statusF || p.status === statusF;
    const matchWard = !wardF || p.ward === wardF;
    const matchType = !typeF || p.type === typeF;
    return matchStatus && matchWard && matchType;
  });

  const totalBudget = filtered.reduce((a, p) => a + p.budget, 0);
  const totalSpent = filtered.reduce((a, p) => a + p.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const avgProgress = filtered.length ? Math.round(filtered.reduce((a, p) => a + p.progress, 0) / filtered.length) : 0;

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 300);
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/admin/dashboard" }] },
    {
      section: "Projects", items: [
        { icon: "fa-project-diagram", label: "All Projects", path: "/admin/projects" },
        { icon: "fa-plus-circle", label: "Add Project", path: "/admin/projects/add" },
      ]
    },
    {
      section: "Management", items: [
        { icon: "fa-users", label: "User Management", path: "/admin/users" },
        { icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs", badge: 3 },
        { icon: "fa-comments", label: "Citizen Feedback", path: "/admin/feedback", badge: 7 },
      ]
    },
    {
      section: "Reports", items: [
        { icon: "fa-chart-bar", label: "Reports", path: "/admin/reports" },
        { icon: "fa-bell", label: "Notifications", path: "/admin/notifications", badge: 5 },

      ]
    },
  ];

  const REPORT_TYPES = [
    { key: "all", label: "All Projects", icon: "fa-list" },
    { key: "budget", label: "Budget Report", icon: "fa-money-bill-wave" },
    { key: "status", label: "Status Report", icon: "fa-chart-bar" },
    { key: "overdue", label: "Overdue Report", icon: "fa-exclamation-triangle" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3" }}>

      {/* ── SIDEBAR ── */}
      <div style={{
        width: 240, background: "#0D3B1F", display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100, overflowY: "auto"
      }}>
        <div style={{
          padding: "1rem 1.2rem", borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex", alignItems: "center", gap: 9
        }}>
          <div style={{
            width: 36, height: 36, background: "#F9A825", borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center", color: "#0D3B1F", fontSize: "0.9rem"
          }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{ color: "#fff", fontFamily: "'Playfair Display',serif", fontSize: "0.82rem", fontWeight: 700 }}>Arusha Health</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.58rem" }}>Monitoring System</div>
          </div>
        </div>
        <div style={{
          margin: "0.7rem 1rem", padding: "0.32rem 0.7rem",
          background: "rgba(249,168,37,0.12)", border: "1px solid rgba(249,168,37,0.25)",
          borderRadius: 6, fontSize: "0.65rem", color: "#F9A825", fontWeight: 600,
          letterSpacing: "0.06em", textTransform: "uppercase", textAlign: "center"
        }}>
          ⚙️ Administrator
        </div>
        {NAVITEMS.map(section => (
          <div key={section.section}>
            <div style={{
              fontSize: "0.58rem", textTransform: "uppercase", letterSpacing: "0.1em",
              color: "rgba(255,255,255,0.25)", padding: "0.7rem 1.2rem 0.25rem", fontWeight: 600
            }}>
              {section.section}
            </div>
            {section.items.map(item => (
              <div key={item.label} onClick={() => { setActiveNav(item.label); navigate(item.path); }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: activeNav === item.label ? "#F9A825" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(249,168,37,0.1)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #F9A825" : "3px solid transparent",
                  fontSize: "0.8rem", fontWeight: 500, cursor: "pointer"
                }}>
                <i className={`fas ${item.icon}`} style={{ width: 15 }}></i>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{
                    background: "#C62828", color: "#fff", fontSize: "0.58rem",
                    fontWeight: 700, padding: "1px 6px", borderRadius: 10
                  }}>{item.badge}</span>
                )}
              </div>
            ))}
          </div>
        ))}
        <div style={{ marginTop: "auto", padding: "1rem 1.2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: "#1B5E20",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>SA</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>System Admin</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>admin@arusha.go.tz</div>
            </div>
          </div>
          <button onClick={() => navigate("/login")}
            style={{
              display: "flex", alignItems: "center", gap: 6, width: "100%",
              padding: "0.45rem 0.75rem", background: "rgba(198,40,40,0.12)",
              border: "1px solid rgba(198,40,40,0.22)", borderRadius: 7, color: "#EF9A9A",
              fontFamily: "'DM Sans',sans-serif", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer"
            }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>Reports</div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            <button style={{
              background: "#F3F6F3", border: "none", width: 36, height: 36, borderRadius: 9,
              cursor: "pointer", color: "#3A4F3C", fontSize: "0.9rem", display: "flex",
              alignItems: "center", justifyContent: "center", position: "relative"
            }}>
              <i className="fas fa-bell"></i>
              <span style={{
                position: "absolute", top: -3, right: -3, background: "#C62828",
                color: "#fff", fontSize: "0.55rem", fontWeight: 700, width: 15, height: 15,
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", border: "2px solid #fff"
              }}>5</span>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#1B5E20",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>SA</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>System Admin</span>
            </div>
          </div>
        </div>

        <div style={{ padding: "1.5rem" }}>

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                Reports & Analytics
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Generate and download reports for health projects
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button onClick={handlePrint}
                style={{
                  background: "#1B5E20", color: "#fff", border: "none",
                  padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  fontFamily: "'DM Sans',sans-serif"
                }}>
                <i className={`fas ${printing ? "fa-spinner fa-spin" : "fa-print"}`}></i>
                {printing ? "Printing..." : "Print Report"}
              </button>
              <button style={{
                background: "#fff", border: "1.5px solid #1B5E20", color: "#1B5E20",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
                <i className="fas fa-download"></i> Export CSV
              </button>
            </div>
          </div>

          {/* Report Type Tabs */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.8rem", marginBottom: "1.2rem" }}>
            {REPORT_TYPES.map(r => (
              <button key={r.key} onClick={() => setReportType(r.key)}
                style={{
                  padding: "0.9rem 1rem", borderRadius: 10, border: "1.5px solid",
                  borderColor: reportType === r.key ? "#1B5E20" : "#E0E8E0",
                  background: reportType === r.key ? "#1B5E20" : "#fff",
                  color: reportType === r.key ? "#fff" : "#3A4F3C",
                  cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  transition: "all 0.2s"
                }}>
                <i className={`fas ${r.icon}`} style={{ fontSize: "1.1rem" }}></i>
                <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>{r.label}</span>
              </button>
            ))}
          </div>

          {/* Summary Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#E8F5E9", color: "#1B5E20", num: filtered.length, label: "Total Projects" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: filtered.filter(p => p.status === "ongoing").length, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: filtered.filter(p => p.status === "completed").length, label: "Completed" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: filtered.filter(p => p.status === "overdue").length, label: "Overdue" },
              { icon: "fa-chart-line", bg: "#E3F2FD", color: "#1565C0", num: `${avgProgress}%`, label: "Avg Progress" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 10, padding: "0.8rem 1rem",
                border: "1px solid #E0E8E0", display: "flex", alignItems: "center", gap: "0.7rem"
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, background: s.bg, color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.88rem"
                }}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <div style={{
                    fontFamily: "'Playfair Display',serif", fontSize: "1.2rem",
                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                  }}>{s.num}</div>
                  <div style={{ fontSize: "0.65rem", color: "#6B8070" }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Budget Summary */}
          <div style={{
            background: "linear-gradient(135deg,#0D3B1F,#1B5E20)", borderRadius: 12,
            padding: "1.2rem 1.5rem", marginBottom: "1.2rem"
          }}>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.78rem", marginBottom: "0.8rem", fontWeight: 600 }}>
              <i className="fas fa-money-bill-wave" style={{ marginRight: 6, color: "#F9A825" }}></i>
              Budget Summary
            </div>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1px",
              background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden"
            }}>
              {[
                { label: "Total Allocated", val: fmt(totalBudget), color: "#F9A825" },
                { label: "Total Spent", val: fmt(totalSpent), color: "#EF9A9A" },
                { label: "Total Remaining", val: fmt(totalRemaining), color: "#81C784" },
              ].map(b => (
                <div key={b.label} style={{ background: "rgba(255,255,255,0.05)", padding: "0.9rem 1rem", textAlign: "center" }}>
                  <div style={{
                    fontFamily: "'Playfair Display',serif", fontSize: "1.2rem",
                    color: b.color, fontWeight: 700
                  }}>{b.val}</div>
                  <div style={{
                    fontSize: "0.65rem", color: "rgba(255,255,255,0.5)",
                    textTransform: "uppercase", letterSpacing: "0.05em"
                  }}>{b.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "0.9rem" }}>
              <div style={{
                display: "flex", justifyContent: "space-between", fontSize: "0.72rem",
                color: "rgba(255,255,255,0.6)", marginBottom: 5
              }}>
                <span>Budget Utilization</span>
                <span style={{ color: "#F9A825", fontWeight: 700 }}>
                  {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
                </span>
              </div>
              <div style={{ height: 7, background: "rgba(255,255,255,0.12)", borderRadius: 4, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 4,
                  width: `${totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%`,
                  background: "linear-gradient(90deg,#F9A825,#FDD835)"
                }} />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            padding: "1rem 1.2rem", marginBottom: "1rem",
            display: "flex", flexWrap: "wrap", gap: "0.8rem", alignItems: "center"
          }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#3A4F3C" }}>
              <i className="fas fa-filter" style={{ marginRight: 5, color: "#1B5E20" }}></i>Filter:
            </span>
            {[
              { val: statusF, set: setStatusF, opts: [["", "All Status"], ["planned", "Planned"], ["ongoing", "Ongoing"], ["completed", "Completed"], ["overdue", "Overdue"]] },
              { val: wardF, set: setWardF, opts: [["", "All Wards"], ["Kaloleni", "Kaloleni"], ["Kati", "Kati"], ["Ngarenaro", "Ngarenaro"], ["Sekei", "Sekei"], ["Themi", "Themi"], ["Elerai", "Elerai"], ["Engutoto", "Engutoto"]] },
              { val: typeF, set: setTypeF, opts: [["", "All Types"], ["Construction", "Construction"], ["Equipment", "Equipment"], ["Campaign", "Campaign"], ["Renovation", "Renovation"]] },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)}
                style={{
                  padding: "0.5rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                  fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                  background: "#fff", color: "#3A4F3C"
                }}>
                {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
            <button onClick={() => { setStatusF(""); setWardF(""); setTypeF(""); }}
              style={{
                padding: "0.5rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", background: "#fff",
                color: "#6B8070", cursor: "pointer", display: "flex", alignItems: "center", gap: 4
              }}>
              <i className="fas fa-times"></i> Clear
            </button>
          </div>

          {/* Report Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-table" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Project Report — {new Date().toLocaleDateString("en-GB")}
              </span>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                {filtered.length} project{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                <thead>
                  <tr style={{ background: "#F3F6F3" }}>
                    {["#", "Project Name", "Type", "Facility", "Ward", "Status", "Progress", "Budget", "Spent", "Remaining", "Coordinator"].map(h => (
                      <th key={h} style={{
                        padding: "0.65rem 0.9rem", textAlign: "left", fontWeight: 600,
                        color: "#6B8070", fontSize: "0.7rem", textTransform: "uppercase",
                        letterSpacing: "0.04em", borderBottom: "2px solid #E0E8E0", whiteSpace: "nowrap"
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={11} style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                      No projects found for the selected filters.
                    </td></tr>
                  ) : filtered.map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                      <td style={{ padding: "0.7rem 0.9rem", color: "#6B8070", fontSize: "0.75rem" }}>{i + 1}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontWeight: 600, maxWidth: 180 }}>{p.name}</td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <span style={{
                          background: "#F3F6F3", color: "#3A4F3C",
                          padding: "2px 7px", borderRadius: 6, fontSize: "0.72rem"
                        }}>{p.type}</span>
                      </td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem", color: "#6B8070", maxWidth: 140 }}>{p.facility}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem" }}>{p.ward}</td>
                      <td style={{ padding: "0.7rem 0.9rem" }}><Badge status={p.status} /></td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ height: 5, background: "#E8EDE8", borderRadius: 3, overflow: "hidden", width: 60 }}>
                            <div style={{
                              height: "100%", width: `${p.progress}%`,
                              background: STATUS_COLOR[p.status].bar, borderRadius: 3
                            }} />
                          </div>
                          <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>{p.progress}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F", whiteSpace: "nowrap" }}>{fmt(p.budget)}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.78rem", fontWeight: 600, color: "#E65100", whiteSpace: "nowrap" }}>{fmt(p.spent)}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.78rem", fontWeight: 600, color: "#1B5E20", whiteSpace: "nowrap" }}>{fmt(p.budget - p.spent)}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem", color: "#6B8070" }}>{p.coordinator}</td>
                    </tr>
                  ))}
                </tbody>
                {/* Totals Row */}
                <tfoot>
                  <tr style={{ background: "#F3F6F3", borderTop: "2px solid #E0E8E0" }}>
                    <td colSpan={7} style={{ padding: "0.7rem 0.9rem", fontWeight: 700, fontSize: "0.8rem", color: "#0D1F0F" }}>
                      TOTALS ({filtered.length} Projects)
                    </td>
                    <td style={{ padding: "0.7rem 0.9rem", fontWeight: 700, fontSize: "0.82rem", color: "#0D1F0F", whiteSpace: "nowrap" }}>{fmt(totalBudget)}</td>
                    <td style={{ padding: "0.7rem 0.9rem", fontWeight: 700, fontSize: "0.82rem", color: "#E65100", whiteSpace: "nowrap" }}>{fmt(totalSpent)}</td>
                    <td style={{ padding: "0.7rem 0.9rem", fontWeight: 700, fontSize: "0.82rem", color: "#1B5E20", whiteSpace: "nowrap" }}>{fmt(totalRemaining)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Footer Note */}
          <div style={{
            marginTop: "1rem", padding: "0.8rem 1rem", background: "#fff",
            borderRadius: 10, border: "1px solid #E0E8E0",
            display: "flex", alignItems: "center", gap: 8, fontSize: "0.75rem", color: "#6B8070"
          }}>
            <i className="fas fa-info-circle" style={{ color: "#1B5E20" }}></i>
            Report generated on {new Date().toLocaleDateString("en-GB")} at {new Date().toLocaleTimeString()} by System Admin — Arusha City Council Health Monitoring System
          </div>
        </div>
      </div>
    </div>
  );
}
