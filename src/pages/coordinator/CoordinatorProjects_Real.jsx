import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

function fmt(n) {
  if (!n) return "TSh 0";
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

function Badge({ status }) {
  const s = STATUS_COLOR[status] || STATUS_COLOR.planned;
  return (
    <span style={{
      background: s.bg, color: s.color, fontSize: "0.62rem",
      fontWeight: 700, padding: "2px 8px", borderRadius: 12,
      textTransform: "uppercase", whiteSpace: "nowrap"
    }}>{status}</span>
  );
}

export default function CoordinatorProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState("");
  const [detailModal, setDetailModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeNav, setActiveNav] = useState("My Projects");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchProjects(); }, [statusF]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusF) params.status = statusF;
      const res = await api.get("/projects", { params });
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const filtered = projects.filter(p =>
    !search ||
    p.project_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.facility?.facility_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.ward?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: projects.length,
    ongoing: projects.filter(p => p.status === "ongoing").length,
    completed: projects.filter(p => p.status === "completed").length,
    overdue: projects.filter(p => p.status === "overdue").length,
    planned: projects.filter(p => p.status === "planned").length,
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/coordinator/dashboard" }] },
    {
      section: "My Projects", items: [
        { icon: "fa-project-diagram", label: "My Projects", path: "/coordinator/projects" },
        { icon: "fa-chart-line", label: "Update Progress", path: "/coordinator/update-progress" },
        { icon: "fa-history", label: "Progress History", path: "/coordinator/progress-history" },
      ]
    },
    {
      section: "Other", items: [
        { icon: "fa-bell", label: "Notifications", path: "/coordinator/notifications", badge: 3 },
        { icon: "fa-user", label: "My Profile", path: "/coordinator/profile" },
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
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#0D3B1F", fontSize: "0.9rem"
          }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{
              color: "#fff", fontFamily: "'Playfair Display',serif",
              fontSize: "0.82rem", fontWeight: 700
            }}>Arusha Health</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.58rem" }}>Monitoring System</div>
          </div>
        </div>
        <div style={{
          margin: "0.7rem 1rem", padding: "0.32rem 0.7rem",
          background: "rgba(230,81,0,0.15)", border: "1px solid rgba(230,81,0,0.3)",
          borderRadius: 6, fontSize: "0.65rem", color: "#FFAB76", fontWeight: 600,
          letterSpacing: "0.06em", textTransform: "uppercase", textAlign: "center"
        }}>
          📋 Project Coordinator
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
              <div key={item.label}
                onClick={() => { setActiveNav(item.label); navigate(item.path); }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: activeNav === item.label ? "#FFAB76" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(230,81,0,0.12)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #E65100" : "3px solid transparent",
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
              width: 34, height: 34, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>
              {user.name?.charAt(0) || "C"}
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
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            My Projects
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
            borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: "0.7rem", fontWeight: 700
            }}>
              {user.name?.charAt(0) || "C"}
            </div>
            <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name}</span>
          </div>
        </div>

        <div style={{ padding: "1.5rem" }}>

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
                color: "#0D1F0F", margin: 0
              }}>My Assigned Projects</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                You have <strong style={{ color: "#E65100" }}>{stats.total}</strong> projects assigned to you
              </p>
            </div>
            <button onClick={() => navigate("/coordinator/update-progress")}
              style={{
                background: "#E65100", color: "#fff", border: "none",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-chart-line"></i> Update Progress
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#FFF3E0", color: "#E65100", num: stats.total, label: "Total" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.overdue, label: "Overdue" },
              { icon: "fa-calendar", bg: "#E3F2FD", color: "#1565C0", num: stats.planned, label: "Planned" },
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

          {/* Overdue Alert */}
          {stats.overdue > 0 && (
            <div style={{
              background: "#FFEBEE", border: "1px solid #FFCDD2",
              borderLeft: "4px solid #C62828", borderRadius: 9, padding: "0.8rem 1rem",
              marginBottom: "1.2rem", display: "flex", alignItems: "center",
              gap: 8, fontSize: "0.82rem", color: "#C62828"
            }}>
              <i className="fas fa-exclamation-triangle"></i>
              <span>You have <strong>{stats.overdue}</strong> overdue project{stats.overdue !== 1 ? "s" : ""} that require immediate attention!</span>
            </div>
          )}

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
                placeholder="Search by project name, facility or ward..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                }} />
            </div>
            <select value={statusF} onChange={e => setStatusF(e.target.value)}
              style={{
                padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                background: "#fff", color: "#3A4F3C"
              }}>
              <option value="">All Status</option>
              <option value="planned">Planned</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          {/* Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-project-diagram" style={{ color: "#E65100", marginRight: 6 }}></i>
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
                  borderTop: "3px solid #E65100", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                }}></div>
                Loading projects...
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                  <thead>
                    <tr style={{ background: "#F3F6F3" }}>
                      {["#", "Project Name", "Type", "Facility", "Ward", "Status",
                        "Progress", "Budget", "Spent", "End Date", "Actions"].map(h => (
                          <th key={h} style={{
                            padding: "0.65rem 0.9rem", textAlign: "left",
                            fontWeight: 600, color: "#6B8070", fontSize: "0.7rem",
                            textTransform: "uppercase", letterSpacing: "0.04em",
                            borderBottom: "2px solid #E0E8E0", whiteSpace: "nowrap"
                          }}>{h}</th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={11} style={{
                        textAlign: "center",
                        padding: "3rem", color: "#6B8070"
                      }}>
                        <i className="fas fa-search" style={{
                          fontSize: "1.5rem",
                          display: "block", marginBottom: "0.5rem", color: "#D4DDD4"
                        }}></i>
                        No projects found.
                      </td></tr>
                    ) : filtered.map((p, i) => (
                      <tr key={p.id} style={{
                        borderBottom: "1px solid #F3F6F3",
                        background: p.status === "overdue" ? "#FFFAFA" : "#fff"
                      }}>
                        <td style={{
                          padding: "0.75rem 0.9rem", color: "#6B8070",
                          fontSize: "0.75rem"
                        }}>{i + 1}</td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontWeight: 600,
                          maxWidth: 180
                        }}>{p.project_name}</td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <span style={{
                            background: "#F3F6F3", color: "#3A4F3C",
                            padding: "2px 7px", borderRadius: 6, fontSize: "0.72rem"
                          }}>
                            {p.project_type}
                          </span>
                        </td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontSize: "0.75rem",
                          color: "#6B8070"
                        }}>{p.facility?.facility_name || "—"}</td>
                        <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.75rem" }}>{p.ward}</td>
                        <td style={{ padding: "0.75rem 0.9rem" }}><Badge status={p.status} /></td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{
                              height: 5, background: "#E8EDE8", borderRadius: 3,
                              overflow: "hidden", width: 60
                            }}>
                              <div style={{
                                height: "100%", width: `${p.progress || 0}%`,
                                background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 3
                              }} />
                            </div>
                            <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                              {p.progress || 0}%
                            </span>
                          </div>
                        </td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontSize: "0.78rem",
                          fontWeight: 600, whiteSpace: "nowrap"
                        }}>{fmt(p.budget)}</td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontSize: "0.78rem",
                          color: "#E65100", fontWeight: 600, whiteSpace: "nowrap"
                        }}>
                          {fmt(p.budget_record?.spent_amount || 0)}
                        </td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontSize: "0.75rem",
                          color: p.status === "overdue" ? "#C62828" : "#6B8070"
                        }}>
                          {p.end_date}
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button onClick={() => { setSelectedProject(p); setDetailModal(true); }}
                              style={{
                                background: "#E8F5E9", color: "#1B5E20", border: "none",
                                padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                fontWeight: 600, cursor: "pointer"
                              }}>
                              <i className="fas fa-eye"></i>
                            </button>
                            {p.status !== "completed" && (
                              <button onClick={() => navigate("/coordinator/update-progress")}
                                style={{
                                  background: "#FFF3E0", color: "#E65100", border: "none",
                                  padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                  fontWeight: 600, cursor: "pointer"
                                }}>
                                <i className="fas fa-edit"></i>
                              </button>
                            )}
                            <button onClick={() => navigate("/coordinator/progress-history")}
                              style={{
                                background: "#E3F2FD", color: "#1565C0", border: "none",
                                padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                fontWeight: 600, cursor: "pointer"
                              }}>
                              <i className="fas fa-history"></i>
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

      {/* DETAIL MODAL */}
      {detailModal && selectedProject && (
        <div onClick={e => { if (e.target === e.currentTarget) setDetailModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 520,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
              padding: "1.3rem 1.4rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <Badge status={selectedProject.status} />
                  <h3 style={{
                    fontFamily: "'Playfair Display',serif", color: "#fff",
                    fontSize: "1.05rem", margin: "0.4rem 0 0", lineHeight: 1.3
                  }}>
                    {selectedProject.project_name}
                  </h3>
                </div>
                <button onClick={() => setDetailModal(false)}
                  style={{
                    background: "rgba(255,255,255,0.15)", border: "none", color: "#fff",
                    borderRadius: "50%", width: 30, height: 30, cursor: "pointer",
                    fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center"
                  }}>×</button>
              </div>
              <div style={{ marginTop: "0.9rem" }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  fontSize: "0.72rem", color: "rgba(255,255,255,0.7)", marginBottom: 5
                }}>
                  <span>Progress</span>
                  <span style={{ color: "#F9A825", fontWeight: 700 }}>{selectedProject.progress || 0}%</span>
                </div>
                <div style={{
                  height: 6, background: "rgba(255,255,255,0.15)",
                  borderRadius: 3, overflow: "hidden"
                }}>
                  <div style={{
                    height: "100%", width: `${selectedProject.progress || 0}%`,
                    background: "linear-gradient(90deg,#F9A825,#FDD835)", borderRadius: 3
                  }} />
                </div>
              </div>
            </div>
            <div style={{ padding: "1.3rem 1.4rem" }}>
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                gap: "0.8rem", marginBottom: "1rem"
              }}>
                {[
                  { label: "Facility", val: selectedProject.facility?.facility_name || "—" },
                  { label: "Ward", val: `${selectedProject.ward} Ward` },
                  { label: "Type", val: selectedProject.project_type },
                  { label: "Start Date", val: selectedProject.start_date },
                  { label: "End Date", val: selectedProject.end_date },
                  { label: "Budget", val: fmt(selectedProject.budget) },
                ].map(item => (
                  <div key={item.label} style={{
                    background: "#F3F6F3",
                    borderRadius: 9, padding: "0.65rem 0.9rem"
                  }}>
                    <div style={{ fontSize: "0.68rem", color: "#6B8070", marginBottom: 2 }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: "0.83rem", fontWeight: 600, color: "#0D1F0F" }}>
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
              {selectedProject.description && (
                <div style={{
                  background: "#F3F6F3", borderRadius: 9,
                  padding: "0.9rem", marginBottom: "1rem"
                }}>
                  <div style={{
                    fontSize: "0.7rem", color: "#6B8070",
                    marginBottom: 4, fontWeight: 600
                  }}>Description</div>
                  <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>
                    {selectedProject.description}
                  </p>
                </div>
              )}
              {selectedProject.status !== "completed" && (
                <button onClick={() => { setDetailModal(false); navigate("/coordinator/update-progress"); }}
                  style={{
                    width: "100%", background: "#E65100", color: "#fff", border: "none",
                    padding: "0.7rem", borderRadius: 9, fontWeight: 600, fontSize: "0.88rem",
                    cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                  }}>
                  <i className="fas fa-chart-line"></i> Update Progress
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}