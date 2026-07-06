import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
      textTransform: "uppercase"
    }}>{status}</span>
  );
}

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const location = useLocation(); // Inasaidia kusoma URL ya sasa
  const [projects, setProjects] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Set active nav item based on URL path automatically
  useEffect(() => {
    if (location.pathname === "/coordinator/profile") {
      setActiveNav("My Profile");
    } else if (location.pathname === "/coordinator/dashboard") {
      setActiveNav("Dashboard");
    }
  }, [location.pathname]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [projectsRes, updatesRes, notifsRes] = await Promise.all([
        api.get("/projects"),
        api.get("/project-updates/my"),
        api.get("/notifications"),
      ]);
      setProjects(projectsRes.data.projects || []);
      setUpdates(updatesRes.data.updates || []);
      setNotifications(notifsRes.data.notifications || []);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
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

  const stats = {
    total: projects?.length || 0,
    ongoing: projects?.filter(p => p.status === "ongoing").length || 0,
    completed: projects?.filter(p => p.status === "completed").length || 0,
    overdue: projects?.filter(p => p.status === "overdue").length || 0,
    planned: projects?.filter(p => p.status === "planned").length || 0,
    updates: updates?.length || 0,
  };

  const unreadCount = notifications?.filter(n => !n.is_read).length || 0;
  const isProfileView = location.pathname === "/coordinator/profile";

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
        { icon: "fa-bell", label: "Notifications", path: "/coordinator/notifications", badge: unreadCount },
        { icon: "fa-user", label: "My Profile", path: "/coordinator/profile" },
      ]
    },
  ];

  if (loading) return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", background: "#F3F6F3"
    }}>
      <div style={{ textAlign: "center" }}>
        <div style={{
          width: 40, height: 40, border: "4px solid #E8EDE8",
          borderTop: "4px solid #E65100", borderRadius: "50%",
          animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
        }}></div>
        <div style={{ color: "#6B8070", fontSize: "0.85rem" }}>Loading dashboard...</div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", width: "100%", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3", boxSizing: "border-box" }}>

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
                onClick={() => {
                  setActiveNav(item.label);
                  navigate(item.path);
                }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: location.pathname === item.path ? "#FFAB76" : "rgba(255,255,255,0.6)",
                  background: location.pathname === item.path ? "rgba(230,81,0,0.12)" : "transparent",
                  borderLeft: location.pathname === item.path ? "3px solid #E65100" : "3px solid transparent",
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

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column", width: "calc(100% - 240px)", boxSizing: "border-box" }}>
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50, width: "100%", boxSizing: "border-box"
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            {isProfileView ? "My Profile" : "Coordinator Dashboard"}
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

        <div style={{ padding: "1.5rem", width: "100%", boxSizing: "border-box" }}>

          {isProfileView ? (

            /* VIEW YA PROFILE YA COORDINATOR */
            <div style={{ maxWidth: 650, margin: "0 auto", background: "#fff", borderRadius: 16, border: "1px solid #E0E8E0", boxShadow: "0 4px 20px rgba(0,0,0,0.02)", overflow: "hidden" }}>
              <div style={{ background: "linear-gradient(135deg, #0D3B1F, #1B5E20)", padding: "2rem", textAlign: "center", color: "#fff", position: "relative" }}>
                <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#E65100", border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", fontWeight: 700, margin: "0 auto 0.8rem", boxShadow: "0 4px 10px rgba(0,0,0,0.15)" }}>
                  {user.name?.charAt(0) || "C"}
                </div>
                <h3 style={{ margin: 0, fontFamily: "'Playfair Display',serif", fontSize: "1.4rem" }}>{user.name || "Project Coordinator"}</h3>
                <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "#FFAB76", fontWeight: 600, textTransform: "uppercase" }}>System Coordinator</p>
              </div>
              <div style={{ padding: "1.5rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.5rem" }}>
                  <div style={{ background: "#F9FBF9", padding: "0.8rem 1rem", borderRadius: 10, border: "1px solid #EAF0EA" }}>
                    <label style={{ fontSize: "0.68rem", color: "#6B8070", display: "block", textTransform: "uppercase", fontWeight: 600, marginBottom: 3 }}>Full Name</label>
                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name || "N/A"}</span>
                  </div>
                  <div style={{ background: "#F9FBF9", padding: "0.8rem 1rem", borderRadius: 10, border: "1px solid #EAF0EA" }}>
                    <label style={{ fontSize: "0.68rem", color: "#6B8070", display: "block", textTransform: "uppercase", fontWeight: 600, marginBottom: 3 }}>Email Address</label>
                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>{user.email || "N/A"}</span>
                  </div>
                  <div style={{ background: "#F9FBF9", padding: "0.8rem 1rem", borderRadius: 10, border: "1px solid #EAF0EA" }}>
                    <label style={{ fontSize: "0.68rem", color: "#6B8070", display: "block", textTransform: "uppercase", fontWeight: 600, marginBottom: 3 }}>Assigned Role</label>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1B5E20" }}>PROJECT COORDINATOR</span>
                  </div>
                  <div style={{ background: "#F9FBF9", padding: "0.8rem 1rem", borderRadius: 10, border: "1px solid #EAF0EA" }}>
                    <label style={{ fontSize: "0.68rem", color: "#6B8070", display: "block", textTransform: "uppercase", fontWeight: 600, marginBottom: 3 }}>Account Created</label>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>{user.created_at?.substring(0, 10) || "Active"}</span>
                  </div>
                </div>
                <button onClick={() => navigate("/coordinator/dashboard")} style={{ background: "#F3F6F3", color: "#0D3B1F", border: "none", width: "100%", padding: "0.65rem", borderRadius: 8, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <i className="fas fa-arrow-left"></i> Back to Dashboard
                </button>
              </div>
            </div>

          ) : (

            /* VIEW YA DASHBOARD YA KAWAIDA */
            <>
              {/* Welcome Banner */}
              <div style={{
                background: "linear-gradient(135deg,#BF360C,#E65100,#FF8A65)",
                borderRadius: 14, padding: "1.5rem", marginBottom: "1.5rem",
                position: "relative", overflow: "hidden", width: "100%", boxSizing: "border-box"
              }}>
                <div style={{
                  position: "absolute", top: -30, right: -30, width: 150, height: 150,
                  borderRadius: "50%", background: "rgba(255,255,255,0.06)"
                }} />
                <div style={{ position: "relative", zIndex: 1 }}>
                  <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.82rem", marginBottom: 4 }}>
                    Welcome back,
                  </div>
                  <div style={{
                    color: "#fff", fontFamily: "'Playfair Display',serif",
                    fontSize: "1.4rem", fontWeight: 700, marginBottom: "1.2rem"
                  }}>
                    {user.name} 👋
                  </div>

                  {/* Grid iliyoboreshwa ya kadi ndogo */}
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: "0.8rem",
                    width: "100%"
                  }}>
                    {[
                      { val: stats.ongoing, label: "Active Projects", icon: "fa-spinner", color: "#1B5E20", bg: "#E8F5E9" },
                      { val: stats.overdue, label: "Overdue", icon: "fa-exclamation-triangle", color: "#C62828", bg: "#FFEBEE" },
                      { val: stats.updates, label: "Updates Submitted", icon: "fa-history", color: "#E65100", bg: "#FFF3E0" },
                      { val: unreadCount, label: "Unread Notifications", icon: "fa-bell", color: "#1565C0", bg: "#E3F2FD" },
                    ].map(s => (
                      <div key={s.label} style={{
                        background: "rgba(255, 255, 255, 0.95)",
                        borderRadius: 10,
                        padding: "0.85rem 0.6rem",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                        border: "1px solid rgba(255,255,255,0.5)"
                      }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: "50%", background: s.bg, color: s.color,
                          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", marginBottom: 6
                        }}>
                          <i className={`fas ${s.icon}`}></i>
                        </div>
                        <div style={{ color: "#0D1F0F", fontWeight: 800, fontSize: "1.25rem", lineHeight: 1.1, marginBottom: 2 }}>
                          {s.val}
                        </div>
                        <div style={{ color: "#5F7463", fontSize: "0.7rem", fontWeight: 600 }}>
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Stats za Chini */}
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "0.8rem", marginBottom: "1.2rem", width: "100%"
              }}>
                {[
                  { icon: "fa-project-diagram", bg: "#FFF3E0", color: "#E65100", num: stats.total, label: "Total Projects" },
                  { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
                  { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
                  { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.overdue, label: "Overdue" },
                  { icon: "fa-history", bg: "#E3F2FD", color: "#1565C0", num: stats.updates, label: "My Updates" },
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
                  marginBottom: "1.2rem", display: "flex", justifyContent: "space-between",
                  alignItems: "center", flexWrap: "wrap", gap: 8, width: "100%", boxSizing: "border-box"
                }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 8,
                    fontSize: "0.82rem", color: "#C62828"
                  }}>
                    <i className="fas fa-exclamation-triangle"></i>
                    <span>You have <strong>{stats.overdue}</strong> overdue project{stats.overdue !== 1 ? "s" : ""} requiring immediate attention!</span>
                  </div>
                  <button onClick={() => navigate("/coordinator/projects")}
                    style={{
                      background: "#C62828", color: "#fff", border: "none",
                      padding: "0.38rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                      fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif"
                    }}>
                    View Now →
                  </button>
                </div>
              )}

              {/* MAIN GRID WORKSPACE */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem", width: "100%" }}>

                {/* Recent Projects */}
                <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                  <div style={{
                    padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}>
                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                      <i className="fas fa-project-diagram" style={{ color: "#E65100", marginRight: 6 }}></i>
                      My Projects
                    </span>
                    <span onClick={() => navigate("/coordinator/projects")}
                      style={{ fontSize: "0.72rem", color: "#E65100", cursor: "pointer", fontWeight: 600 }}>
                      View All →
                    </span>
                  </div>
                  <div style={{ padding: "0.5rem 0" }}>
                    {projects.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070", fontSize: "0.82rem" }}>
                        No projects assigned yet.
                      </div>
                    ) : projects.slice(0, 5).map(p => (
                      <div key={p.id} style={{
                        padding: "0.75rem 1.1rem",
                        borderBottom: "1px solid #F3F6F3",
                        display: "flex", alignItems: "center", gap: 10
                      }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                          }}>
                            {p.project_name}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                            <Badge status={p.status} />
                            <div style={{
                              height: 4, background: "#E8EDE8", borderRadius: 2,
                              overflow: "hidden", width: 60
                            }}>
                              <div style={{
                                height: "100%", width: `${p.progress || 0}%`,
                                background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 2
                              }} />
                            </div>
                            <span style={{ fontSize: "0.68rem", color: "#6B8070" }}>{p.progress || 0}%</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                          {p.status !== "completed" && (
                            <button onClick={() => navigate("/coordinator/update-progress")}
                              style={{
                                background: "#FFF3E0", color: "#E65100", border: "none",
                                padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                fontWeight: 600, cursor: "pointer"
                              }}>
                              Update
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Panel */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                  {/* Quick Actions */}
                  <div style={{
                    background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
                    padding: "1rem 1.1rem"
                  }}>
                    <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F", marginBottom: "0.8rem" }}>
                      <i className="fas fa-bolt" style={{ color: "#E65100", marginRight: 6 }}></i>
                      Quick Actions
                    </div>
                    {[
                      { label: "Update Progress", icon: "fa-chart-line", path: "/coordinator/update-progress", bg: "#E65100" },
                      { label: "View My Projects", icon: "fa-project-diagram", path: "/coordinator/projects", bg: "#1B5E20" },
                      { label: "Progress History", icon: "fa-history", path: "/coordinator/progress-history", bg: "#1565C0" },
                      { label: "Notifications", icon: "fa-bell", path: "/coordinator/notifications", bg: "#6A1B9A" },
                    ].map(a => (
                      <button key={a.label} onClick={() => navigate(a.path)}
                        style={{
                          display: "flex", alignItems: "center", gap: 8, width: "100%",
                          padding: "0.6rem 0.8rem", background: "#F3F6F3", border: "none",
                          borderRadius: 8, cursor: "pointer", fontSize: "0.8rem",
                          color: "#0D1F0F", fontFamily: "'DM Sans',sans-serif",
                          marginBottom: 6, textAlign: "left", fontWeight: 500
                        }}>
                        <div style={{
                          width: 28, height: 28, background: a.bg, borderRadius: 7,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#fff", fontSize: "0.75rem", flexShrink: 0
                        }}>
                          <i className={`fas ${a.icon}`}></i>
                        </div>
                        {a.label}
                      </button>
                    ))}
                  </div>

                  {/* Recent Notifications */}
                  <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                    <div style={{
                      padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                      display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                        <i className="fas fa-bell" style={{ color: "#E65100", marginRight: 6 }}></i>
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span style={{
                          background: "#C62828", color: "#fff", fontSize: "0.62rem",
                          fontWeight: 700, padding: "1px 6px", borderRadius: 8
                        }}>{unreadCount} new</span>
                      )}
                    </div>
                    <div>
                      {notifications.slice(0, 4).map(n => (
                        <div key={n.id} style={{
                          padding: "0.65rem 1.1rem",
                          borderBottom: "1px solid #F9F9F9",
                          background: n.is_read ? "#fff" : "#FFF8F0",
                          display: "flex", gap: 8
                        }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: "50%", flexShrink: 0, marginTop: 5,
                            background: n.color === "red" ? "#C62828" : n.color === "yellow" ? "#E65100" :
                              n.color === "green" ? "#1B5E20" : "#1565C0"
                          }} />
                          <div>
                            <div style={{
                              fontSize: "0.75rem", fontWeight: n.is_read ? 400 : 600,
                              color: "#0D1F0F"
                            }}>{n.title}</div>
                            <div style={{ fontSize: "0.65rem", color: "#9E9E9E", marginTop: 1 }}>
                              {n.created_at?.substring(0, 10) || "—"}
                            </div>
                          </div>
                        </div>
                      ))}
                      <div onClick={() => navigate("/coordinator/notifications")}
                        style={{
                          padding: "0.6rem 1.1rem", textAlign: "center",
                          fontSize: "0.74rem", color: "#E65100", fontWeight: 600, cursor: "pointer"
                        }}>
                        View All →
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}