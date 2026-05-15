import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PROJECTS = [
  { id: 1, name: "Construction of Kaloleni Dispensary", type: "Construction", facility: "Kaloleni Health Center", ward: "Kaloleni", status: "ongoing", progress: 65, budget: 120000000, end: "2024-12-31" },
  { id: 2, name: "Procurement of X-Ray Equipment", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "completed", progress: 100, budget: 85000000, end: "2024-03-30" },
  { id: 3, name: "Vaccination Campaign — Polio Eradication", type: "Campaign", facility: "Arusha District Hospital", ward: "Ngarenaro", status: "ongoing", progress: 48, budget: 45000000, end: "2024-09-30" },
  { id: 4, name: "Renovation of Sekei Health Center", type: "Renovation", facility: "Sekei Health Center", ward: "Sekei", status: "planned", progress: 0, budget: 60000000, end: "2025-03-31" },
  { id: 5, name: "Maternal Health Program — Themi Ward", type: "Campaign", facility: "Themi Community Clinic", ward: "Themi", status: "overdue", progress: 30, budget: 28000000, end: "2024-02-28" },
  { id: 6, name: "Construction of Elerai Dispensary", type: "Construction", facility: "Elerai Dispensary", ward: "Elerai", status: "ongoing", progress: 82, budget: 95000000, end: "2024-10-31" },
  { id: 7, name: "Medical Equipment — ICU Upgrade", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "planned", progress: 0, budget: 200000000, end: "2025-06-30" },
  { id: 8, name: "Malaria Prevention Campaign", type: "Campaign", facility: "Arusha District Hospital", ward: "Engutoto", status: "completed", progress: 100, budget: 32000000, end: "2024-01-31" },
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
      background: s.bg, color: s.color, fontSize: "0.62rem",
      fontWeight: 700, padding: "2px 8px", borderRadius: 12,
      textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap"
    }}>
      {status}
    </span>
  );
}

const inputStyle = {
  padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4",
  borderRadius: 8, fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif",
  outline: "none", background: "#fff", cursor: "pointer", color: "#3A4F3C"
};

export default function AdminProjects() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState("");
  const [typeF, setTypeF] = useState("");
  const [wardF, setWardF] = useState("");
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteProject, setDeleteProject] = useState(null);
  const [activeNav, setActiveNav] = useState("All Projects");

  const filtered = PROJECTS.filter(p => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.facility.toLowerCase().includes(search.toLowerCase()) ||
      p.ward.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusF || p.status === statusF;
    const matchType = !typeF || p.type === typeF;
    const matchWard = !wardF || p.ward === wardF;
    return matchSearch && matchStatus && matchType && matchWard;
  });

  const stats = {
    total: PROJECTS.length,
    planned: PROJECTS.filter(p => p.status === "planned").length,
    ongoing: PROJECTS.filter(p => p.status === "ongoing").length,
    completed: PROJECTS.filter(p => p.status === "completed").length,
    overdue: PROJECTS.filter(p => p.status === "overdue").length,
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

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3" }}>

      {/* SIDEBAR */}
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
                {item.badge && (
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
              display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>SA</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>System Admin</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>admin@arusha.go.tz</div>
            </div>
          </div>
          <button onClick={() => navigate("/login")}
            style={{
              display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "0.45rem 0.75rem",
              background: "rgba(198,40,40,0.12)", border: "1px solid rgba(198,40,40,0.22)",
              borderRadius: 7, color: "#EF9A9A", fontFamily: "'DM Sans',sans-serif", fontSize: "0.75rem",
              fontWeight: 600, cursor: "pointer"
            }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>All Projects</div>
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
                borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid #fff"
              }}>5</span>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#1B5E20",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>SA</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>System Admin</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "1.5rem" }}>

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                Health Projects
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Manage all government health projects in Arusha City Council
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button style={{
                background: "#fff", border: "1.5px solid #1B5E20", color: "#1B5E20",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif"
              }}>
                <i className="fas fa-download"></i> Export
              </button>
              <button onClick={() => navigate("/admin/projects/add")}
                style={{
                  background: "#1B5E20", color: "#fff", border: "none", padding: "0.48rem 1.1rem",
                  borderRadius: 7, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif"
                }}>
                <i className="fas fa-plus"></i> Add Project
              </button>
            </div>
          </div>

          {/* Mini Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1rem"
          }}>
            {[
              { icon: "fa-list", bg: "#E8F5E9", color: "#1B5E20", num: stats.total, label: "Total" },
              { icon: "fa-calendar", bg: "#E3F2FD", color: "#1565C0", num: stats.planned, label: "Planned" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.overdue, label: "Overdue" },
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

          {/* Filters */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            padding: "1rem 1.2rem", marginBottom: "1rem",
            display: "flex", flexWrap: "wrap", gap: "0.8rem", alignItems: "center"
          }}>
            <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
              <i className="fas fa-search" style={{
                position: "absolute", left: 12, top: "50%",
                transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.82rem"
              }}></i>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, facility or ward..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                }} />
            </div>
            {[
              { val: statusF, set: setStatusF, opts: [["", "All Status"], ["planned", "Planned"], ["ongoing", "Ongoing"], ["completed", "Completed"], ["overdue", "Overdue"]] },
              { val: typeF, set: setTypeF, opts: [["", "All Types"], ["Construction", "Construction"], ["Equipment", "Equipment"], ["Campaign", "Campaign"], ["Renovation", "Renovation"]] },
              { val: wardF, set: setWardF, opts: [["", "All Wards"], ["Kaloleni", "Kaloleni"], ["Kati", "Kati"], ["Ngarenaro", "Ngarenaro"], ["Sekei", "Sekei"], ["Themi", "Themi"], ["Elerai", "Elerai"], ["Engutoto", "Engutoto"]] },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)} style={inputStyle}>
                {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
            <button onClick={() => { setSearch(""); setStatusF(""); setTypeF(""); setWardF(""); }}
              style={{ ...inputStyle, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
              <i className="fas fa-times"></i> Clear
            </button>
          </div>

          {/* Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-project-diagram" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Projects List
              </span>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                Showing <strong>{filtered.length}</strong> project{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                <thead>
                  <tr style={{ background: "#F3F6F3" }}>
                    {["#", "Project Name", "Type", "Facility", "Ward", "Status", "Progress", "Budget", "End Date", "Actions"].map(h => (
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
                    <tr><td colSpan={10} style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                      <i className="fas fa-search" style={{ fontSize: "1.5rem", display: "block", marginBottom: "0.5rem", color: "#D4DDD4" }}></i>
                      No projects found.
                    </td></tr>
                  ) : filtered.map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                      <td style={{ padding: "0.7rem 0.9rem", color: "#6B8070", fontSize: "0.75rem" }}>{i + 1}</td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <div style={{ fontWeight: 600, fontSize: "0.8rem", maxWidth: 200 }}>{p.name}</div>
                      </td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <span style={{
                          background: "#F3F6F3", color: "#3A4F3C", padding: "2px 7px",
                          borderRadius: 6, fontSize: "0.72rem"
                        }}>{p.type}</span>
                      </td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem", color: "#6B8070", maxWidth: 150 }}>{p.facility}</td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem" }}>{p.ward}</td>
                      <td style={{ padding: "0.7rem 0.9rem" }}><Badge status={p.status} /></td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <div style={{ height: 5, background: "#E8EDE8", borderRadius: 3, overflow: "hidden", width: 80 }}>
                          <div style={{
                            height: "100%", width: `${p.progress}%`,
                            background: STATUS_COLOR[p.status].bar, borderRadius: 3
                          }} />
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "#6B8070", marginTop: 2 }}>{p.progress}%</div>
                      </td>
                      <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.78rem", fontWeight: 600, color: "#1B5E20" }}>
                        {fmt(p.budget)}
                      </td>
                      <td style={{
                        padding: "0.7rem 0.9rem", fontSize: "0.75rem",
                        color: p.status === "overdue" ? "#C62828" : "#6B8070"
                      }}>{p.end}</td>
                      <td style={{ padding: "0.7rem 0.9rem" }}>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button onClick={() => navigate(`/admin/projects/${p.id}`)}
                            style={{
                              background: "#E8F5E9", color: "#1B5E20", border: "none",
                              padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                              fontWeight: 600, cursor: "pointer"
                            }}>
                            <i className="fas fa-eye"></i>
                          </button>
                          <button onClick={() => navigate(`/admin/projects/${p.id}/edit`)}
                            style={{
                              background: "#E3F2FD", color: "#1565C0", border: "none",
                              padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                              fontWeight: 600, cursor: "pointer"
                            }}>
                            <i className="fas fa-edit"></i>
                          </button>
                          <button onClick={() => { setDeleteProject(p); setDeleteModal(true); }}
                            style={{
                              background: "#FFEBEE", color: "#C62828", border: "none",
                              padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                              fontWeight: 600, cursor: "pointer"
                            }}>
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{
              padding: "0.8rem 1.2rem", borderTop: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem"
            }}>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                Showing 1–{filtered.length} of {filtered.length} projects
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                {["‹", "1", "2", "›"].map((b, i) => (
                  <button key={i} style={{
                    width: 30, height: 30, borderRadius: 6,
                    border: "1.5px solid #E0E8E0", background: b === "1" ? "#1B5E20" : "#fff",
                    color: b === "1" ? "#fff" : "#3A4F3C", fontSize: "0.75rem",
                    fontWeight: 600, cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center"
                  }}>{b}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DELETE MODAL */}
      {deleteModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setDeleteModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 14, width: "100%", maxWidth: 380,
            padding: "1.8rem", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              width: 56, height: 56, background: "#FFEBEE", borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem", fontSize: "1.3rem", color: "#C62828"
            }}>
              <i className="fas fa-trash-alt"></i>
            </div>
            <h3 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.1rem",
              color: "#0D1F0F", marginBottom: "0.5rem"
            }}>Delete Project?</h3>
            <p style={{ fontSize: "0.82rem", color: "#6B8070", marginBottom: "1.4rem", lineHeight: 1.5 }}>
              Are you sure you want to delete <strong>"{deleteProject?.name}"</strong>? This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "0.7rem", justifyContent: "center" }}>
              <button onClick={() => setDeleteModal(false)}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, border: "1.5px solid #D4DDD4",
                  background: "#fff", cursor: "pointer", fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif"
                }}>
                Cancel
              </button>
              <button onClick={() => { alert(`Project "${deleteProject?.name}" deleted!`); setDeleteModal(false); }}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#C62828",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 6
                }}>
                <i className="fas fa-trash-alt"></i> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
