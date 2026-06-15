import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

// 1. FUNCTION YA KUBADILISHA BUDGET KUWA ELFU, MILIONI (M) AU BILIONI (B)
function fmt(n) {
  if (!n) return "TSh 0";
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

// 2. FUNCTION YA KUSAFISHA TAREHE ILI KUONDOA MAVROO NA 00:00:00 NYINGI
function formatDate(dateStr) {
  if (!dateStr || dateStr === "—") return dateStr || "—";
  if (typeof dateStr !== 'string') dateStr = String(dateStr);
  if (dateStr.includes("T")) {
    return dateStr.split("T")[0];
  }
  if (dateStr.includes(" ")) {
    return dateStr.split(" ")[0];
  }
  return dateStr;
}

export default function ProgressHistory() {
  const navigate = useNavigate();
  const [updates, setUpdates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectF, setProjectF] = useState("");
  const [activeNav, setActiveNav] = useState("Progress History");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [updatesRes, projectsRes] = await Promise.all([
        api.get("/project-updates/my"),
        api.get("/projects"),
      ]);
      setUpdates(updatesRes.data.updates || []);
      setProjects(projectsRes.data.projects || []);
    } catch (err) {
      console.error("Error fetching updates:", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = updates.filter(u =>
    !projectF || u.project_id === parseInt(projectF)
  );

  const stats = {
    total: updates.length,
    projects: [...new Set(updates.map(u => u.project_id))].length,
    challenges: updates.filter(u => u.challenges).length,
    lastUpdate: updates.length > 0 ? updates[0].update_date : "—",
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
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
            Progress History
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
              }}>Progress History</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                All progress updates you have submitted
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <select value={projectF} onChange={e => setProjectF(e.target.value)}
                style={{
                  padding: "0.48rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 7,
                  fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                  background: "#fff", color: "#3A4F3C"
                }}>
                <option value="">All Projects</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.project_name}</option>
                ))}
              </select>
              <button onClick={() => navigate("/coordinator/update-progress")}
                style={{
                  background: "#E65100", color: "#fff", border: "none",
                  padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  fontFamily: "'DM Sans',sans-serif"
                }}>
                <i className="fas fa-plus"></i> New Update
              </button>
            </div>
          </div>

          {/* Stats - IMEREKEBISHWA KUKAA KATIKATI KABISA SASA */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(185px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-history", bg: "#FFF3E0", color: "#E65100", num: stats.total, label: "Total Updates" },
              { icon: "fa-project-diagram", bg: "#E8F5E9", color: "#1B5E20", num: stats.projects, label: "Projects Updated" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.challenges, label: "With Challenges" },
              { icon: "fa-calendar", bg: "#E3F2FD", color: "#1565C0", num: formatDate(stats.lastUpdate), label: "Last Update" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 12, padding: "1.3rem 1rem",
                border: "1px solid #E0E8E0", display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: "0.6rem"
              }}>
                {/* Icon wrapper */}
                <div style={{
                  width: 44, height: 44, borderRadius: 10, background: s.bg, color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem"
                }}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                
                {/* Texts wrapper - Imewekwa flex na alignItems ili kila kitu kikae center */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div style={{
                    fontFamily: "'Playfair Display',serif", fontSize: "1.3rem",
                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1.2, marginBottom: 3
                  }}>
                    {s.num}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#6B8070", fontWeight: 500 }}>
                    {s.label}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Timeline */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-history" style={{ color: "#E65100", marginRight: 6 }}></i>
                Updates Timeline
              </span>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                {filtered.length} update{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                <div style={{
                  width: 36, height: 36, border: "3px solid #E8EDE8",
                  borderTop: "3px solid #E65100", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                }}></div>
                Loading history...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                <i className="fas fa-history" style={{
                  fontSize: "2rem", display: "block",
                  marginBottom: "0.7rem", color: "#D4DDD4"
                }}></i>
                No updates found.
              </div>
            ) : (
              <div style={{ padding: "1.5rem 1.5rem 1.5rem 2.5rem", position: "relative" }}>
                <div style={{
                  position: "absolute", left: "1.8rem", top: 0, bottom: 0,
                  width: 2, background: "#E8EDE8"
                }} />
                {filtered.map((u, i) => (
                  <div key={u.id} style={{
                    position: "relative",
                    marginBottom: i < filtered.length - 1 ? "1.5rem" : 0
                  }}>
                    <div style={{
                      position: "absolute", left: "-1.8rem", top: 4,
                      width: 14, height: 14, borderRadius: "50%",
                      background: u.progress_percentage === 100 ? "#9C27B0" :
                        u.challenges ? "#EF5350" : "#4CAF50",
                      border: "2px solid #fff",
                      boxShadow: u.progress_percentage === 100 ? "0 0 0 2px #CE93D8" :
                        u.challenges ? "0 0 0 2px #FFCDD2" : "0 0 0 2px #A5D6A7"
                    }} />

                    <div style={{
                      background: "#F9FBF9", borderRadius: 10,
                      border: "1px solid #E8EDE8", padding: "1rem 1.1rem"
                    }}>

                      {/* Header */}
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "flex-start", marginBottom: 8, flexWrap: "wrap", gap: 6
                      }}>
                        <div>
                          <div style={{
                            fontSize: "0.82rem", fontWeight: 700,
                            color: "#0D1F0F", marginBottom: 2
                          }}>
                            {u.project?.project_name || "Project Update"}
                          </div>
                          <div style={{ fontSize: "0.68rem", color: "#9E9E9E" }}>
                            <i className="fas fa-calendar" style={{ marginRight: 3 }}></i>
                            {formatDate(u.update_date)}
                          </div>
                        </div>
                        <span style={{
                          background: u.progress_percentage === 100 ? "#F3E5F5" : "#E8F5E9",
                          color: u.progress_percentage === 100 ? "#6A1B9A" : "#1B5E20",
                          fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 12
                        }}>
                          {u.progress_percentage}% Progress
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ height: 5, background: "#E8EDE8", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{
                            height: "100%", width: `${u.progress_percentage}%`,
                            background: u.progress_percentage === 100 ? "#9C27B0" : "#4CAF50",
                            borderRadius: 3
                          }} />
                        </div>
                      </div>

                      {/* Description */}
                      <p style={{
                        fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.5,
                        margin: "0 0 8px"
                      }}>{u.update_description}</p>

                      {/* Budget Used */}
                      {u.budget_used > 0 && (
                        <div style={{
                          display: "inline-flex", alignItems: "center", gap: 5,
                          background: "#F3F6F3", padding: "3px 8px", borderRadius: 7,
                          fontSize: "0.72rem", color: "#6B8070", marginBottom: u.challenges ? 8 : 0
                        }}>
                          <i className="fas fa-money-bill-wave" style={{ color: "#4CAF50", fontSize: "0.68rem" }}></i>
                          Budget used: <strong style={{ color: "#E65100" }}>{fmt(u.budget_used)}</strong>
                        </div>
                      )}

                      {/* Challenges */}
                      {u.challenges && (
                        <div style={{
                          background: "#FFEBEE", borderLeft: "3px solid #C62828",
                          borderRadius: "0 7px 7px 0", padding: "0.5rem 0.8rem", marginTop: 8
                        }}>
                          <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#C62828", marginBottom: 2 }}>
                            <i className="fas fa-exclamation-triangle" style={{ marginRight: 3 }}></i>
                            Challenge Reported
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#C62828" }}>{u.challenges}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}