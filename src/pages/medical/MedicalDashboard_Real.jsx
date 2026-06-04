import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

const PRIORITY_CONFIG = {
  high: { bg: "#FFEBEE", color: "#C62828", label: "High" },
  medium: { bg: "#FFF3E0", color: "#E65100", label: "Medium" },
  low: { bg: "#E8F5E9", color: "#1B5E20", label: "Low" },
};

const STATUS_NEED = {
  received: { bg: "#E3F2FD", color: "#1565C0", label: "Received" },
  inprogress: { bg: "#FFF3E0", color: "#E65100", label: "In Progress" },
  approved: { bg: "#E8F5E9", color: "#1B5E20", label: "Approved" },
  rejected: { bg: "#FFEBEE", color: "#C62828", label: "Rejected" },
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

export default function MedicalDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [facility, setFacility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [projectsRes, needsRes, notifsRes, facilityRes] = await Promise.all([
        api.get("/projects"),
        api.get("/facility-needs"),
        api.get("/notifications"),
        user.facility_id ? api.get(`/facilities/${user.facility_id}`) : Promise.resolve(null),
      ]);
      setProjects(projectsRes.data.projects || []);
      setNeeds(needsRes.data.needs || []);
      setNotifications(notifsRes.data.notifications || []);
      if (facilityRes) setFacility(facilityRes.data.facility || null);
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
    navigate("/login");
  };

  const stats = {
    projects: projects.length,
    ongoing: projects.filter(p => p.status === "ongoing").length,
    completed: projects.filter(p => p.status === "completed").length,
    needs: needs.length,
    pending: needs.filter(n => n.status === "received").length,
    approved: needs.filter(n => n.status === "approved").length,
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const totalBudget = projects.reduce((a, p) => a + parseFloat(p.budget || 0), 0);
  const avgProgress = projects.length
    ? Math.round(projects.reduce((a, p) => a + (p.progress || 0), 0) / projects.length) : 0;

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/medical/dashboard" }] },
    {
      section: "My Facility", items: [
        { icon: "fa-project-diagram", label: "Facility Projects", path: "/medical/projects" },
        { icon: "fa-tools", label: "Submit Facility Need", path: "/medical/needs/submit" },
        { icon: "fa-list-alt", label: "My Submitted Needs", path: "/medical/needs", badge: stats.pending },
      ]
    },
    {
      section: "Other", items: [
        { icon: "fa-bell", label: "Notifications", path: "/medical/notifications", badge: unreadCount },
        { icon: "fa-user", label: "My Profile", path: "/medical/profile" },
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
          borderTop: "4px solid #6A1B9A", borderRadius: "50%",
          animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
        }}></div>
        <div style={{ color: "#6B8070", fontSize: "0.85rem" }}>Loading dashboard...</div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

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
          🩺 Medical Officer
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

      {/* MAIN */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Medical Officer Dashboard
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

        <div style={{ padding: "1.5rem" }}>

          {/* Welcome Banner */}
          <div style={{
            background: "linear-gradient(135deg,#4A148C,#6A1B9A,#9C27B0)",
            borderRadius: 14, padding: "1.3rem 1.5rem", marginBottom: "1.2rem",
            position: "relative", overflow: "hidden"
          }}>
            <div style={{
              position: "absolute", top: -30, right: -30, width: 150, height: 150,
              borderRadius: "50%", background: "rgba(255,255,255,0.06)"
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.8rem", marginBottom: 4 }}>
                Welcome back,
              </div>
              <div style={{
                color: "#fff", fontFamily: "'Playfair Display',serif",
                fontSize: "1.3rem", fontWeight: 700, marginBottom: 6
              }}>
                {user.name} 👋
              </div>
              {facility && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 6,
                  background: "rgba(255,255,255,0.12)", borderRadius: 8,
                  padding: "0.4rem 0.8rem", marginBottom: "0.8rem",
                  width: "fit-content"
                }}>
                  <i className="fas fa-hospital" style={{ color: "#CE93D8", fontSize: "0.82rem" }}></i>
                  <span style={{ color: "#fff", fontSize: "0.8rem", fontWeight: 600 }}>
                    {facility.facility_name}
                  </span>
                  <span style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.72rem" }}>
                    — {facility.ward} Ward
                  </span>
                </div>
              )}
              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                {[
                  { val: stats.projects, label: "Total Projects", icon: "fa-project-diagram" },
                  { val: stats.ongoing, label: "Ongoing Projects", icon: "fa-spinner" },
                  { val: stats.needs, label: "Submitted Needs", icon: "fa-tools" },
                  { val: unreadCount, label: "Unread Notifications", icon: "fa-bell" },
                ].map(s => (
                  <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <i className={`fas ${s.icon}`}
                      style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem" }}></i>
                    <div>
                      <div style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", lineHeight: 1 }}>
                        {s.val}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.65rem" }}>
                        {s.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#F3E5F5", color: "#6A1B9A", num: stats.projects, label: "Total Projects" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
              { icon: "fa-tools", bg: "#FFF3E0", color: "#E65100", num: stats.needs, label: "Needs Submitted" },
              { icon: "fa-check", bg: "#E8F5E9", color: "#1B5E20", num: stats.approved, label: "Needs Approved" },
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

          {/* Facility Info */}
          {facility && (
            <div style={{
              background: "linear-gradient(135deg,#4A148C,#6A1B9A)",
              borderRadius: 12, padding: "1rem 1.3rem", marginBottom: "1.2rem"
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", flexWrap: "wrap", gap: "1rem"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, background: "rgba(255,255,255,0.15)",
                    borderRadius: 10, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "1.1rem", color: "#fff"
                  }}>
                    <i className="fas fa-hospital"></i>
                  </div>
                  <div>
                    <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem" }}>
                      {facility.facility_name}
                    </div>
                    <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.72rem", marginTop: 2 }}>
                      {facility.ward} Ward · {facility.facility_type?.replace("_", " ")}
                      {facility.phone && ` · ${facility.phone}`}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "1.5rem" }}>
                  {[
                    { val: stats.projects, label: "Projects", color: "#F9A825" },
                    { val: fmt(totalBudget), label: "Budget", color: "#81C784" },
                    { val: `${avgProgress}%`, label: "Avg Progress", color: "#CE93D8" },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: "center" }}>
                      <div style={{
                        fontFamily: "'Playfair Display',serif",
                        fontSize: "1rem", color: s.color, fontWeight: 700
                      }}>{s.val}</div>
                      <div style={{
                        fontSize: "0.62rem", color: "rgba(255,255,255,0.5)",
                        textTransform: "uppercase"
                      }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem" }}>

            {/* Projects List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

              {/* Recent Projects */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{
                  padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                  display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-project-diagram" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                    Facility Projects
                  </span>
                  <span onClick={() => navigate("/medical/projects")}
                    style={{ fontSize: "0.72rem", color: "#6A1B9A", cursor: "pointer", fontWeight: 600 }}>
                    View All →
                  </span>
                </div>
                <div>
                  {projects.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070", fontSize: "0.82rem" }}>
                      No projects found for your facility.
                    </div>
                  ) : projects.slice(0, 4).map(p => (
                    <div key={p.id} style={{
                      padding: "0.8rem 1.1rem",
                      borderBottom: "1px solid #F3F6F3",
                      display: "flex", alignItems: "center", gap: 10
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5 }}>
                          <Badge status={p.status} />
                          <span style={{ fontSize: "0.68rem", color: "#9E9E9E" }}>{p.project_type}</span>
                        </div>
                        <div style={{
                          fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                        }}>
                          {p.project_name}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                          <div style={{
                            height: 4, background: "#E8EDE8", borderRadius: 2,
                            overflow: "hidden", width: 80
                          }}>
                            <div style={{
                              height: "100%", width: `${p.progress || 0}%`,
                              background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 2
                            }} />
                          </div>
                          <span style={{
                            fontSize: "0.68rem", color: "#6B8070",
                            fontWeight: 600
                          }}>{p.progress || 0}%</span>
                        </div>
                      </div>
                      <div style={{ flexShrink: 0 }}>
                        <div style={{
                          fontSize: "0.75rem", fontWeight: 600,
                          color: "#6A1B9A"
                        }}>{fmt(p.budget)}</div>
                        <div style={{ fontSize: "0.65rem", color: "#9E9E9E", marginTop: 2 }}>
                          Ends: {p.end_date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Needs */}
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{
                  padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                  display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-tools" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                    My Submitted Needs
                  </span>
                  <span onClick={() => navigate("/medical/needs")}
                    style={{ fontSize: "0.72rem", color: "#6A1B9A", cursor: "pointer", fontWeight: 600 }}>
                    View All →
                  </span>
                </div>
                <div>
                  {needs.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070", fontSize: "0.82rem" }}>
                      No needs submitted yet.
                      <div style={{ marginTop: "0.7rem" }}>
                        <button onClick={() => navigate("/medical/needs/submit")}
                          style={{
                            background: "#6A1B9A", color: "#fff", border: "none",
                            padding: "0.4rem 1rem", borderRadius: 7, cursor: "pointer",
                            fontFamily: "'DM Sans',sans-serif", fontSize: "0.78rem", fontWeight: 600
                          }}>
                          Submit First Need
                        </button>
                      </div>
                    </div>
                  ) : needs.slice(0, 3).map(n => (
                    <div key={n.id} style={{
                      padding: "0.75rem 1.1rem",
                      borderBottom: "1px solid #F3F6F3",
                      display: "flex", justifyContent: "space-between",
                      alignItems: "center", gap: 8
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                        }}>
                          {n.need_title}
                        </div>
                        <div style={{ fontSize: "0.68rem", color: "#9E9E9E", marginTop: 2 }}>
                          {n.created_at?.substring(0, 10) || "—"}
                        </div>
                      </div>
                      <div style={{
                        display: "flex", flexDirection: "column",
                        alignItems: "flex-end", gap: 3, flexShrink: 0
                      }}>
                        <span style={{
                          background: PRIORITY_CONFIG[n.priority]?.bg,
                          color: PRIORITY_CONFIG[n.priority]?.color,
                          fontSize: "0.62rem", fontWeight: 700, padding: "1px 6px", borderRadius: 8
                        }}>
                          {PRIORITY_CONFIG[n.priority]?.label}
                        </span>
                        <span style={{
                          background: STATUS_NEED[n.status]?.bg,
                          color: STATUS_NEED[n.status]?.color,
                          fontSize: "0.62rem", fontWeight: 600, padding: "1px 6px", borderRadius: 8
                        }}>
                          {STATUS_NEED[n.status]?.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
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
                  <i className="fas fa-bolt" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                  Quick Actions
                </div>
                {[
                  { label: "Submit Facility Need", icon: "fa-tools", path: "/medical/needs/submit", bg: "#6A1B9A" },
                  { label: "My Submitted Needs", icon: "fa-list-alt", path: "/medical/needs", bg: "#1B5E20" },
                  { label: "View Facility Projects", icon: "fa-project-diagram", path: "/medical/projects", bg: "#1565C0" },
                  { label: "Notifications", icon: "fa-bell", path: "/medical/notifications", bg: "#E65100" },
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
                    <i className="fas fa-bell" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span style={{
                      background: "#C62828", color: "#fff", fontSize: "0.62rem",
                      fontWeight: 700, padding: "1px 6px", borderRadius: 8
                    }}>
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div>
                  {notifications.slice(0, 4).map(n => (
                    <div key={n.id} style={{
                      padding: "0.65rem 1.1rem",
                      borderBottom: "1px solid #F9F9F9",
                      background: n.is_read ? "#fff" : "#F5F0FF",
                      display: "flex", gap: 8
                    }}>
                      <div style={{
                        width: 8, height: 8, borderRadius: "50%",
                        flexShrink: 0, marginTop: 5,
                        background: n.color === "red" ? "#C62828" : n.color === "yellow" ? "#E65100" :
                          n.color === "green" ? "#1B5E20" : "#6A1B9A"
                      }} />
                      <div>
                        <div style={{
                          fontSize: "0.75rem",
                          fontWeight: n.is_read ? 400 : 600, color: "#0D1F0F"
                        }}>{n.title}</div>
                        <div style={{ fontSize: "0.65rem", color: "#9E9E9E", marginTop: 1 }}>
                          {n.created_at?.substring(0, 10) || "—"}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div onClick={() => navigate("/medical/notifications")}
                    style={{
                      padding: "0.6rem 1.1rem", textAlign: "center",
                      fontSize: "0.74rem", color: "#6A1B9A", fontWeight: 600, cursor: "pointer"
                    }}>
                    View All →
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}