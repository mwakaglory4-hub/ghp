import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

// Safe formatting for Budget - Handles text, numbers, and Laravel Eloquent objects
function fmt(n) {
  if (!n) return "TSh 0";

  let actualNumber = 0;

  // 1. Kama n ni Object {} (Inatokea pale mradi unapokuja na uhusiano wa jedwali la budgets)
  if (typeof n === 'object') {
    actualNumber = n.allocated_amount || n.amount || n.budget || n.budget_allocated || 0;
  } else {
    // 2. Kama n ni namba au string ya kawaida
    actualNumber = n;
  }

  actualNumber = Number(actualNumber);

  // Kama bado sio namba halali au ni sifuri
  if (isNaN(actualNumber) || actualNumber === 0) return "TSh 0";

  // Format kulingana na ukubwa wa fedha (Billion, Million, au Elfu)
  if (actualNumber >= 1e9) return `TSh ${(actualNumber / 1e9).toFixed(1)}B`;
  if (actualNumber >= 1e6) return `TSh ${(actualNumber / 1e6).toFixed(0)}M`;
  return `TSh ${actualNumber.toLocaleString()}`;
}

function Badge({ status }) {
  const s = STATUS_COLOR[status] || STATUS_COLOR.planned;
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

export default function AdminProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState("");
  const [typeF, setTypeF] = useState("");
  const [wardF, setWardF] = useState("");
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteProject, setDeleteProject] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [activeNav, setActiveNav] = useState("All Projects");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchProjects();
  }, [statusF, typeF, wardF]);

  const fetchProjects = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusF) params.status = statusF;
      if (typeF) params.type = typeF;
      if (wardF) params.ward = wardF;
      if (search) params.search = search;

      const res = await api.get("/projects", { params });
      setProjects(res.data.projects || []);
    } catch (err) {
      setError("Failed to load projects. Please try again.");
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => fetchProjects();

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteProject.id}`);
      setProjects(prev => prev.filter(p => p.id !== deleteProject.id));
      setDeleteModal(false);
      setDeleteProject(null);
    } catch (err) {
      alert("Failed to delete project. Please try again.");
      console.error("Error deleting project:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/");
    }
  };

  const filtered = projects.filter(p =>
    !search ||
    p.project_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.facility?.facility_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.ward?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: projects.length,
    planned: projects.filter(p => p.status === "planned").length,
    ongoing: projects.filter(p => p.status === "ongoing").length,
    completed: projects.filter(p => p.status === "completed").length,
    overdue: projects.filter(p => p.status === "overdue").length,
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
        { icon: "fa-hand-holding-usd", label: "Funders Management", path: "/admin/funders" },
        { icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs", badge: 3 },
        { icon: "fa-comments", label: "Citizen Feedback", path: "/admin/feedback", badge: 7 },
      ]
    },
    {
      section: "Reports", items: [
        { icon: "fa-chart-bar", label: "Reports", path: "/admin/reports" },
        { icon: "fa-bell", label: "Notifications", path: "/admin/notifications", badge: 5 },
        { icon: "fa-cog", label: "Settings", path: "/admin/settings" },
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
            }}>
              {user.name?.charAt(0) || "A"}
            </div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>{user.name}</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>{user.email}</div>
            </div>
          </div>
          <button onClick={handleLogout}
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
              background: "#F3F6F3", border: "none", width: 36, height: 36,
              borderRadius: 9, cursor: "pointer", color: "#3A4F3C", fontSize: "0.9rem",
              display: "flex", alignItems: "center", justifyContent: "center", position: "relative"
            }}>
              <i className="fas fa-bell"></i>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#1B5E20",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>
                {user.name?.charAt(0) || "A"}
              </div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name}</span>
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
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
                <i className="fas fa-download"></i> Export
              </button>
              <button onClick={() => navigate("/admin/projects/add")}
                style={{
                  background: "#1B5E20", color: "#fff", border: "none",
                  padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  fontFamily: "'DM Sans',sans-serif"
                }}>
                <i className="fas fa-plus"></i> Add Project
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#FFEBEE", border: "1px solid #FFCDD2",
              borderLeft: "4px solid #C62828", borderRadius: 9, padding: "0.75rem 1rem",
              marginBottom: "1rem", fontSize: "0.82rem", color: "#C62828",
              display: "flex", alignItems: "center", gap: 8
            }}>
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}

          {/* Mini Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            justifyContent: "center", gap: "0.8rem", marginBottom: "1rem"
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
                border: "1px solid #E0E8E0", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.7rem"
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, background: s.bg, color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.88rem", flexShrink: 0
                }}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <div style={{
                    fontFamily: "'Playfair Display',serif", fontSize: "1.2rem",
                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                  }}>{s.num}</div>
                  <div style={{ fontSize: "0.65rem", color: "#6B8070", whiteSpace: "nowrap" }}>{s.label}</div>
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
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Search projects..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box", color: "#000000"
                }} />
            </div>
            {[
              {
                val: statusF, set: setStatusF, opts: [["", "All Status"], ["planned", "Planned"],
                ["ongoing", "Ongoing"], ["completed", "Completed"], ["overdue", "Overdue"]]
              },
              {
                val: typeF, set: setTypeF, opts: [["", "All Types"], ["construction", "Construction"],
                ["equipment", "Equipment"], ["campaign", "Campaign"], ["renovation", "Renovation"]]
              },
              {
                val: wardF, set: setWardF, opts: [["", "All Wards"], ["Kaloleni", "Kaloleni"],
                ["Kati", "Kati"], ["Ngarenaro", "Ngarenaro"], ["Sekei", "Sekei"],
                ["Themi", "Themi"], ["Elerai", "Elerai"], ["Engutoto", "Engutoto"]]
              },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)}
                style={{
                  padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                  fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                  background: "#fff", color: "#000000"
                }}>
                {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
            <button onClick={() => { setSearch(""); setStatusF(""); setTypeF(""); setWardF(""); fetchProjects(); }}
              style={{
                padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", background: "#fff",
                color: "#6B8070", cursor: "pointer"
              }}>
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
                {filtered.length} project{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                <div style={{
                  width: 36, height: 36, border: "3px solid #E8EDE8",
                  borderTop: "3px solid #1B5E20", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                }}></div>
                Loading projects...
              </div>
            ) : (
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
                        <i className="fas fa-search" style={{
                          fontSize: "1.5rem", display: "block",
                          marginBottom: "0.5rem", color: "#D4DDD4"
                        }}></i>
                        No projects found.
                      </td></tr>
                    ) : filtered.map((p, i) => (
                      <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                        <td style={{ padding: "0.7rem 0.9rem", color: "#6B8070", fontSize: "0.75rem" }}>{i + 1}</td>
                        {/* 1. Project Name - Pure Black */}
                        <td style={{ padding: "0.7rem 0.9rem", fontWeight: 600, maxWidth: 180, color: "#000000" }}>{p.project_name}</td>
                        {/* 2. Type - Pure Black (Ndani ya kile kibox cha background f3f6f3) */}
                        <td style={{ padding: "0.7rem 0.9rem" }}>
                          <span style={{
                            background: "#F3F6F3", color: "#000000",
                            padding: "2px 7px", borderRadius: 6, fontSize: "0.72rem", fontWeight: 500
                          }}>
                            {p.project_type}
                          </span>
                        </td>
                        {/* 3. Facility - Pure Black */}
                        <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem", color: "#000000" }}>{p.facility?.facility_name || "—"}</td>
                        <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem" }}>{p.ward}</td>
                        <td style={{ padding: "0.7rem 0.9rem" }}><Badge status={p.status} /></td>
                        <td style={{ padding: "0.7rem 0.9rem" }}>
                          <div style={{
                            height: 5, background: "#E8EDE8", borderRadius: 3,
                            overflow: "hidden", width: 80
                          }}>
                            <div style={{
                              height: "100%", width: `${p.progress}%`,
                              background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 3
                            }} />
                          </div>
                          <div style={{ fontSize: "0.65rem", color: "#6B8070", marginTop: 2 }}>{p.progress}%</div>
                        </td>
                        <td style={{
                          padding: "0.7rem 0.9rem", fontSize: "0.78rem",
                          fontWeight: 600, color: "#1B5E20", whiteSpace: "nowrap"
                        }}>
                          {fmt(p.budget)}
                        </td>
                        {/* 4. End Date - Pure Black */}
                        <td style={{ padding: "0.7rem 0.9rem", fontSize: "0.75rem", color: "#000000" }}>
                          {p.end_date ? p.end_date.split('T')[0] : '—'}
                        </td>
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
            )}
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
              Are you sure you want to delete <strong>"{deleteProject?.project_name}"</strong>?
              This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "0.7rem", justifyContent: "center" }}>
              <button onClick={() => setDeleteModal(false)}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, border: "1.5px solid #D4DDD4",
                  background: "#520404", cursor: "pointer", fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif"
                }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#C62828",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                {deleting ? (
                  <><div style={{
                    width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)",
                    borderTop: "2px solid #fff", borderRadius: "50%",
                    animation: "spin 0.8s linear infinite"
                  }}></div>Deleting...</>
                ) : (
                  <><i className="fas fa-trash-alt"></i> Delete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}