import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Tooltip, Legend
} from "chart.js";
import api from "../../api/axios";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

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
      background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
      padding: "2px 8px", borderRadius: 12, textTransform: "uppercase"
    }}>
      {status}
    </span>
  );
}

function StatCard({ icon, iconBg, iconColor, num, label, trend, trendUp }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 12, padding: "1.1rem 1.2rem",
      border: "1px solid #E0E8E0", display: "flex", alignItems: "center", gap: "0.9rem"
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10, background: iconBg,
        color: iconColor, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "1rem", flexShrink: 0
      }}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <div style={{
          fontFamily: "'Playfair Display',serif", fontSize: "1.5rem",
          fontWeight: 700, color: "#0D1F0F", lineHeight: 1
        }}>{num}</div>
        <div style={{ fontSize: "0.7rem", color: "#6B8070", marginTop: 2 }}>{label}</div>
        {trend && (
          <div style={{
            fontSize: "0.65rem", fontWeight: 600, marginTop: 3,
            color: trendUp ? "#1B5E20" : "#C62828"
          }}>{trend}</div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    total: 0, planned: 0, ongoing: 0, completed: 0, overdue: 0, total_budget: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const notifRef = useRef();

  // Get current user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchDashboardData();

    // Close notif dropdown on outside click
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      const [projectsRes, statsRes, notifsRes, usersRes] = await Promise.all([
        api.get("/projects"),
        api.get("/projects/stats"),
        api.get("/notifications"),
        api.get("/users"),
      ]);

      setProjects(projectsRes.data.projects || []);
      setStats(statsRes.data.stats || {});
      setNotifications(notifsRes.data.notifications || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/");
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/notifications/mark-all-read");
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Error marking notifications:", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const barData = {
    labels: ["Planned", "Ongoing", "Completed", "Overdue"],
    datasets: [{
      label: "Projects",
      data: [stats.planned, stats.ongoing, stats.completed, stats.overdue],
      backgroundColor: ["#BBDEFB", "#A5D6A7", "#CE93D8", "#EF9A9A"],
      borderColor: ["#1565C0", "#1B5E20", "#6A1B9A", "#C62828"],
      borderWidth: 2, borderRadius: 6,
    }]
  };

  const pieData = {
    labels: ["Construction", "Equipment", "Campaign", "Renovation", "Other"],
    datasets: [{
      data: [
        projects.filter(p => p.project_type === "construction").length,
        projects.filter(p => p.project_type === "equipment").length,
        projects.filter(p => p.project_type === "campaign").length,
        projects.filter(p => p.project_type === "renovation").length,
        projects.filter(p => p.project_type === "other").length,
      ],
      backgroundColor: ["#A5D6A7", "#BBDEFB", "#FFE082", "#CE93D8", "#FFCCBC"],
      borderColor: ["#1B5E20", "#1565C0", "#F9A825", "#6A1B9A", "#E65100"],
      borderWidth: 2,
    }]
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
        { icon: "fa-bell", label: "Notifications", path: "/admin/notifications", badge: unreadCount },
        { icon: "fa-cog", label: "My Profile", path: "/admin/settings" },
      ]
    },
  ];

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        minHeight: "100vh", background: "#F3F6F3", fontFamily: "'DM Sans',sans-serif"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 50, height: 50, border: "4px solid #E8EDE8",
            borderTop: "4px solid #1B5E20", borderRadius: "50%",
            animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
          }}></div>
          <div style={{ color: "#6B8070", fontSize: "0.88rem" }}>Loading dashboard...</div>
        </div>
        <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      </div>
    );
  }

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
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Admin Dashboard
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            {/* Notification bell */}
            <div style={{ position: "relative" }} ref={notifRef}>
              <button onClick={() => setNotifOpen(!notifOpen)}
                style={{
                  background: "#F3F6F3", border: "none", width: 36, height: 36,
                  borderRadius: 9, cursor: "pointer", color: "#3A4F3C", fontSize: "0.9rem",
                  display: "flex", alignItems: "center", justifyContent: "center", position: "relative"
                }}>
                <i className="fas fa-bell"></i>
                {unreadCount > 0 && (
                  <span style={{
                    position: "absolute", top: -3, right: -3, background: "#C62828",
                    color: "#fff", fontSize: "0.55rem", fontWeight: 700, width: 15, height: 15,
                    borderRadius: "50%", display: "flex", alignItems: "center",
                    justifyContent: "center", border: "2px solid #fff"
                  }}>{unreadCount}</span>
                )}
              </button>
              {notifOpen && (
                <div style={{
                  position: "absolute", top: "calc(100% + 8px)", right: 0,
                  width: 300, background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.12)", zIndex: 200
                }}>
                  <div style={{
                    padding: "0.8rem 1rem", borderBottom: "1px solid #F0F4F0",
                    display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 600
                  }}>
                    <span>Notifications</span>
                    <span onClick={markAllRead}
                      style={{ color: "#1B5E20", cursor: "pointer", fontSize: "0.72rem" }}>
                      Mark all read
                    </span>
                  </div>
                  {notifications.slice(0, 5).map((n, i) => (
                    <div key={i} style={{
                      padding: "0.65rem 1rem", borderBottom: "1px solid #F9F9F9",
                      display: "flex", gap: 8, background: n.is_read ? "#fff" : "#F0F7F0",
                      cursor: "pointer"
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: 8,
                        background: n.color === "red" ? "#FFEBEE" : n.color === "yellow" ? "#FFF3E0" : n.color === "green" ? "#E8F5E9" : "#E3F2FD",
                        color: n.color === "red" ? "#C62828" : n.color === "yellow" ? "#E65100" : n.color === "green" ? "#1B5E20" : "#1565C0",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.72rem", flexShrink: 0
                      }}>
                        <i className="fas fa-bell"></i>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.74rem", color: "#0D1F0F", lineHeight: 1.35 }}>{n.message}</div>
                        <div style={{ fontSize: "0.64rem", color: "#9E9E9E", marginTop: 2 }}>{n.created_at}</div>
                      </div>
                    </div>
                  ))}
                  <div onClick={() => navigate("/admin/notifications")}
                    style={{
                      padding: "0.6rem 1rem", textAlign: "center", fontSize: "0.74rem",
                      color: "#1B5E20", fontWeight: 600, cursor: "pointer"
                    }}>
                    View All Notifications →
                  </div>
                </div>
              )}
            </div>
            {/* Admin chip */}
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

        {/* Content */}
        <div style={{ padding: "1.5rem" }}>

          {/* Page header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.3rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                Dashboard Overview
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Welcome back, {user.name} — Here's what's happening today
              </p>
            </div>
            <button onClick={() => navigate("/admin/projects/add")}
              style={{
                background: "#1B5E20", color: "#fff", border: "none", padding: "0.48rem 1.1rem",
                borderRadius: 7, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-plus"></i> Add New Project
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))",
            gap: "1rem", marginBottom: "1.3rem"
          }}>
            <StatCard icon="fa-project-diagram" iconBg="#E8F5E9" iconColor="#1B5E20"
              num={stats.total} label="Total Projects" trend="All projects" trendUp />
            <StatCard icon="fa-spinner" iconBg="#E3F2FD" iconColor="#1565C0"
              num={stats.ongoing} label="Ongoing" trend="Active" />
            <StatCard icon="fa-check-circle" iconBg="#F3E5F5" iconColor="#6A1B9A"
              num={stats.completed} label="Completed" trend="Done" trendUp />
            <StatCard icon="fa-exclamation-triangle" iconBg="#FFEBEE" iconColor="#C62828"
              num={stats.overdue} label="Overdue" trend="⚠ Needs attention" />
            <StatCard icon="fa-money-bill-wave" iconBg="#FFF8E1" iconColor="#F9A825"
              num={fmt(stats.total_budget)} label="Total Budget" trend="Allocated" />
            <StatCard icon="fa-users" iconBg="#E8F5E9" iconColor="#1B5E20"
              num={users.length} label="System Users" trend="All active" trendUp />
          </div>

          {/* Charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            {[
              {
                title: "Projects by Status", chart:
                  <Bar data={barData} options={{
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } }, x: { grid: { display: false } } }
                  }} />
              },
              {
                title: "Projects by Type", chart:
                  <Doughnut data={pieData} options={{
                    responsive: true,
                    plugins: { legend: { position: "bottom" } }, cutout: "65%"
                  }} />
              },
            ].map(c => (
              <div key={c.title} style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid #E0E8E0", overflow: "hidden"
              }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>{c.title}</span>
                </div>
                <div style={{ padding: "1rem" }}>{c.chart}</div>
              </div>
            ))}
          </div>

          {/* Recent Projects Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-list" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Recent Projects
              </span>
              <span onClick={() => navigate("/admin/projects")}
                style={{ fontSize: "0.72rem", color: "#1B5E20", cursor: "pointer", fontWeight: 600 }}>
                View All →
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                <thead>
                  <tr style={{ background: "#F3F6F3" }}>
                    {["Project", "Type", "Ward", "Status", "Progress", "End Date", "Actions"].map(h => (
                      <th key={h} style={{
                        padding: "0.6rem 0.8rem", textAlign: "left", fontWeight: 600,
                        color: "#6B8070", fontSize: "0.7rem", textTransform: "uppercase",
                        letterSpacing: "0.04em", borderBottom: "2px solid #E0E8E0"
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {projects.slice(0, 5).map(p => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                      <td style={{ padding: "0.65rem 0.8rem", fontWeight: 600 }}>{p.project_name}</td>
                      <td style={{ padding: "0.65rem 0.8rem", color: "#6B8070" }}>{p.project_type}</td>
                      <td style={{ padding: "0.65rem 0.8rem", color: "#6B8070" }}>{p.ward}</td>
                      <td style={{ padding: "0.65rem 0.8rem" }}><Badge status={p.status} /></td>
                      <td style={{ padding: "0.65rem 0.8rem" }}>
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
                        padding: "0.65rem 0.8rem", color: p.status === "overdue" ? "#C62828" : "#6B8070",
                        fontSize: "0.75rem"
                      }}>{p.end_date}</td>
                      <td style={{ padding: "0.65rem 0.8rem" }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button onClick={() => navigate(`/admin/projects/${p.id}`)}
                            style={{
                              background: "#E8F5E9", color: "#1B5E20", border: "none",
                              padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                              fontWeight: 600, cursor: "pointer"
                            }}>View</button>
                          <button onClick={() => navigate(`/admin/projects/${p.id}/edit`)}
                            style={{
                              background: "#E3F2FD", color: "#1565C0", border: "none",
                              padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                              fontWeight: 600, cursor: "pointer"
                            }}>Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

