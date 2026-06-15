import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

// 1. FUNCTION YA KUBADILISHA BUDGET KUWA M AU B
function fmt(n) {
  if (n === undefined || n === null || typeof n === 'object') return "TSh 0";
  const num = parseFloat(n);
  if (isNaN(num)) return "TSh 0";
  if (num >= 1e9) return `TSh ${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `TSh ${(num / 1e6).toFixed(0)}M`;
  return `TSh ${num.toLocaleString()}`;
}

// 2. FUNCTION YA KUSAFISHA TAREHE ILI KUONDOA 00000
function formatDate(dateStr) {
  if (!dateStr) return "—";
  if (dateStr.includes("T")) {
    return dateStr.split("T")[0]; // Inachukua YYYY-MM-DD pekee
  }
  return dateStr;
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

export default function FacilityProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [facility, setFacility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeNav, setActiveNav] = useState("Facility Projects");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [projectsRes, facilityRes] = await Promise.all([
        api.get("/projects"),
        user.facility_id ? api.get(`/facilities/${user.facility_id}`) : Promise.resolve(null),
      ]);
      setProjects(projectsRes.data.projects || []);
      if (facilityRes) setFacility(facilityRes.data.facility || null);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const totalBudget = projects.reduce((a, p) => a + parseFloat(p.budget || 0), 0);
  const avgProgress = projects.length
    ? Math.round(projects.reduce((a, p) => a + (p.progress || 0), 0) / projects.length) : 0;

  const stats = {
    total: projects.length,
    ongoing: projects.filter(p => p.status === "ongoing").length,
    completed: projects.filter(p => p.status === "completed").length,
    planned: projects.filter(p => p.status === "planned").length,
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/medical/dashboard" }] },
    {
      section: "My Facility", items: [
        { icon: "fa-project-diagram", label: "Facility Projects", path: "/medical/projects" },
        { icon: "fa-tools", label: "Submit Facility Need", path: "/medical/needs/submit" },
        { icon: "fa-list-alt", label: "My Submitted Needs", path: "/medical/needs" },
      ]
    },
    {
      section: "Other", items: [
        { icon: "fa-bell", label: "Notifications", path: "/medical/notifications", badge: 2 },
        { icon: "fa-user", label: "My Profile", path: "/medical/profile" },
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
          background: "rgba(106,27,154,0.18)", border: "1px solid rgba(106,27,154,0.35)",
          borderRadius: 6, fontSize: "0.65rem", color: "#CE93D8", fontWeight: 600,
          letterSpacing: "0.06em", textTransform: "uppercase", textAlign: "center"
        }}>
          配 Medical Officer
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
                  color: activeNav === item.label ? "#CE93D8" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(106,27,154,0.15)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #6A1B9A" : "3px solid transparent",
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
              width: 34, height: 34, borderRadius: "50%", background: "#6A1B9A",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>
              {user.name?.charAt(0) || "M"}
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

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Facility Projects
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
            borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: "#6A1B9A",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: "0.7rem", fontWeight: 700
            }}>
              {user.name?.charAt(0) || "M"}
            </div>
            <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name}</span>
          </div>
        </div>

        {/* WRAPPER YA MAUDHUI ILI YAWE CENTERED */}
        <div style={{ padding: "1.5rem", maxWidth: "1050px", width: "100%", margin: "0 auto" }}>

          <div style={{ marginBottom: "1.2rem" }}>
            <h2 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
              color: "#0D1F0F", margin: 0
            }}>Facility Projects</h2>
            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
              <i className="fas fa-hospital" style={{ color: "#6A1B9A", marginRight: 4 }}></i>
              {facility?.facility_name || "Your Facility"}
            </p>
          </div>

          {/* Facility Banner */}
          {facility && (
            <div style={{
              background: "linear-gradient(135deg,#4A148C,#6A1B9A)", borderRadius: 12,
              padding: "1.2rem 1.5rem", marginBottom: "1.2rem",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: "1rem"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 48, height: 48, background: "rgba(255,255,255,0.15)",
                  borderRadius: 10, display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: "1.2rem", color: "#fff"
                }}>
                  <i className="fas fa-hospital"></i>
                </div>
                <div>
                  <div style={{
                    color: "#fff", fontFamily: "'Playfair Display',serif",
                    fontSize: "1rem", fontWeight: 700
                  }}>{facility.facility_name}</div>
                  <div style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.75rem", marginTop: 2 }}>
                    {facility.ward} Ward — {facility.facility_type}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                {[
                  { val: stats.total, label: "Projects", color: "#F9A825" },
                  { val: fmt(totalBudget), label: "Total Budget", color: "#81C784" },
                  { val: `${avgProgress}%`, label: "Avg Progress", color: "#CE93D8" },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: "center" }}>
                    <div style={{
                      fontFamily: "'Playfair Display',serif", fontSize: "1.3rem",
                      fontWeight: 700, color: s.color
                    }}>{s.val}</div>
                    <div style={{
                      fontSize: "0.65rem", color: "rgba(255,255,255,0.55)",
                      textTransform: "uppercase", letterSpacing: "0.05em"
                    }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats Containers — ZIMEWEKWA CENTERED HAPA */}
          <div style={{
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", // Auto-fit inabalance vyema kuliko auto-fill
            justifyContent: "center", 
            gap: "0.8rem", 
            marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#F3E5F5", color: "#6A1B9A", num: stats.total, label: "Total Projects" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
              { icon: "fa-calendar", bg: "#E3F2FD", color: "#1565C0", num: stats.planned, label: "Planned" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 10, padding: "0.8rem 1rem",
                border: "1px solid #E0E8E0", display: "flex", alignItems: "center", gap: "0.7rem",
                minWidth: "160px"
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

          {/* Projects Cards */}
          {loading ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <div style={{
                width: 36, height: 36, border: "3px solid #E8EDE8",
                borderTop: "3px solid #6A1B9A", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
              }}></div>
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <i className="fas fa-project-diagram" style={{
                fontSize: "2rem", display: "block",
                marginBottom: "0.7rem", color: "#D4DDD4"
              }}></i>
              No projects found for your facility.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {projects.map(p => {
                const budgetAmount = parseFloat(p.budget || 0);
                const spentAmount = parseFloat(p.budget_record?.spent_amount || p.spent_amount || 0);
                const remainingAmount = budgetAmount - spentAmount;

                return (
                  <div key={p.id} style={{
                    background: "#fff", borderRadius: 12,
                    border: "1px solid #E0E8E0", overflow: "hidden"
                  }}>
                    <div style={{
                      padding: "1rem 1.2rem", borderBottom: "1px solid #F0F4F0",
                      display: "flex", justifyContent: "space-between",
                      alignItems: "flex-start", gap: 8
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                          <Badge status={p.status} />
                          <span style={{
                            background: "#F3F6F3", color: "#3A4F3C",
                            fontSize: "0.68rem", padding: "2px 7px", borderRadius: 6
                          }}>
                            {p.project_type}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0D1F0F" }}>
                          {p.project_name}
                        </div>
                      </div>
                      <button onClick={() => { setSelectedProject(p); setDetailModal(true); }}
                        style={{
                          background: "#F3E5F5", color: "#6A1B9A", border: "none",
                          padding: "0.38rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                          fontWeight: 600, cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 5,
                          fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap"
                        }}>
                        <i className="fas fa-eye"></i> View
                      </button>
                    </div>
                    <div style={{ padding: "1rem 1.2rem" }}>
                      <div style={{
                        display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                        gap: "0.8rem", marginBottom: "1rem"
                      }}>
                        {[
                          { label: "Coordinator", val: p.coordinator?.name || "Not Assigned" },
                          { label: "Start Date", val: formatDate(p.start_date) },
                          { label: "End Date", val: formatDate(p.end_date) },
                        ].map(item => (
                          <div key={item.label} style={{
                            background: "#F3F6F3",
                            borderRadius: 8, padding: "0.6rem 0.8rem"
                          }}>
                            <div style={{ fontSize: "0.65rem", color: "#6B8070", marginBottom: 2 }}>
                              {item.label}
                            </div>
                            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#0D1F0F" }}>
                              {item.val}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Progress */}
                      <div style={{ marginBottom: "0.8rem" }}>
                        <div style={{
                          display: "flex", justifyContent: "space-between",
                          fontSize: "0.75rem", marginBottom: 5, fontWeight: 500
                        }}>
                          <span>Progress</span>
                          <span style={{
                            color: STATUS_COLOR[p.status]?.color || "#1B5E20",
                            fontWeight: 700
                          }}>{p.progress || 0}%</span>
                        </div>
                        <div style={{ height: 7, background: "#E8EDE8", borderRadius: 4, overflow: "hidden" }}>
                          <div style={{
                            height: "100%", width: `${p.progress || 0}%`,
                            background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 4
                          }} />
                        </div>
                      </div>

                      {/* Budget Info */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.8rem" }}>
                        {[
                          { label: "Budget", val: fmt(budgetAmount), color: "#0D1F0F" },
                          { label: "Spent", val: fmt(spentAmount), color: "#E65100" },
                          { label: "Remaining", val: fmt(remainingAmount), color: "#1B5E20" },
                        ].map(b => (
                          <div key={b.label} style={{
                            background: "#F3F6F3",
                            borderRadius: 8, padding: "0.6rem 0.8rem"
                          }}>
                            <div style={{ fontSize: "0.65rem", color: "#6B8070", marginBottom: 2 }}>
                              {b.label}
                            </div>
                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: b.color }}>
                              {b.val}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              background: "linear-gradient(135deg,#4A148C,#6A1B9A)",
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
                    borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: "1rem",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>×</button>
              </div>
              <div style={{ marginTop: "0.9rem" }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  fontSize: "0.72rem", color: "rgba(255,255,255,0.7)", marginBottom: 5
                }}>
                  <span>Progress</span>
                  <span style={{ color: "#F9A825", fontWeight: 700 }}>
                    {selectedProject.progress || 0}%
                  </span>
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
                  { label: "Type", val: selectedProject.project_type },
                  { label: "Coordinator", val: selectedProject.coordinator?.name || "Not Assigned" },
                  { label: "Start Date", val: formatDate(selectedProject.start_date) },
                  { label: "End Date", val: formatDate(selectedProject.end_date) },
                  { label: "Budget", val: fmt(parseFloat(selectedProject.budget || 0)) },
                  { label: "Funding Source", val: selectedProject.funding_source || "—" },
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
                <div style={{ background: "#F3F6F3", borderRadius: 9, padding: "0.9rem" }}>
                  <div style={{
                    fontSize: "0.7rem", color: "#6B8070",
                    marginBottom: 4, fontWeight: 600
                  }}>Description</div>
                  <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>
                    {selectedProject.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}