import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Tooltip, Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const PROJECTS = [
  { id: 1, name: "Construction of Kaloleni Dispensary", type: "Construction", ward: "Kaloleni", status: "ongoing", progress: 65, budget: 120000000, end: "2024-12-31" },
  { id: 2, name: "Procurement of X-Ray Equipment", type: "Equipment", ward: "Kati", status: "completed", progress: 100, budget: 85000000, end: "2024-03-30" },
  { id: 3, name: "Vaccination Campaign — Polio", type: "Campaign", ward: "Ngarenaro", status: "ongoing", progress: 48, budget: 45000000, end: "2024-09-30" },
  { id: 4, name: "Renovation of Sekei Health Center", type: "Renovation", ward: "Sekei", status: "planned", progress: 0, budget: 60000000, end: "2025-03-31" },
  { id: 5, name: "Maternal Health Program", type: "Campaign", ward: "Themi", status: "overdue", progress: 30, budget: 28000000, end: "2024-02-28" },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

function Badge({ status }) {
  const s = STATUS_COLOR[status];
  return <span style={{
    background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
    padding: "2px 8px", borderRadius: 12, textTransform: "uppercase", letterSpacing: "0.04em"
  }}>
    {status}
  </span>;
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
          fontFamily: "Playfair Display,serif", fontSize: "1.5rem",
          fontWeight: 700, color: "#0D1F0F", lineHeight: 1
        }}>{num}</div>
        <div style={{ fontSize: "0.7rem", color: "#6B8070", marginTop: 2 }}>{label}</div>
        {trend && <div style={{
          fontSize: "0.65rem", fontWeight: 600, marginTop: 3,
          color: trendUp ? "#1B5E20" : "#C62828"
        }}>{trend}</div>}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef();

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const stats = {
    total: PROJECTS.length,
    ongoing: PROJECTS.filter(p => p.status === "ongoing").length,
    completed: PROJECTS.filter(p => p.status === "completed").length,
    overdue: PROJECTS.filter(p => p.status === "overdue").length,
    budget: PROJECTS.reduce((a, p) => a + p.budget, 0),
  };

  const barData = {
    labels: ["Planned", "Ongoing", "Completed", "Overdue"],
    datasets: [{
      label: "Projects",
      data: [
        PROJECTS.filter(p => p.status === "planned").length,
        PROJECTS.filter(p => p.status === "ongoing").length,
        PROJECTS.filter(p => p.status === "completed").length,
        PROJECTS.filter(p => p.status === "overdue").length,
      ],
      backgroundColor: ["#BBDEFB", "#A5D6A7", "#CE93D8", "#EF9A9A"],
      borderColor: ["#1565C0", "#1B5E20", "#6A1B9A", "#C62828"],
      borderWidth: 2, borderRadius: 6,
    }]
  };

  const pieData = {
    labels: ["Construction", "Equipment", "Campaign", "Renovation"],
    datasets: [{
      data: [3, 2, 2, 1],
      backgroundColor: ["#A5D6A7", "#BBDEFB", "#FFE082", "#CE93D8"],
      borderColor: ["#1B5E20", "#1565C0", "#F9A825", "#6A1B9A"],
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
    <div style={{
      display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif",
      background: "#F3F6F3"
    }}>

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
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#0D3B1F", fontSize: "0.9rem", flexShrink: 0
          }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{ color: "#fff", fontFamily: "Playfair Display,serif", fontSize: "0.82rem", fontWeight: 700 }}>Arusha Health</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.58rem", letterSpacing: "0.04em" }}>Monitoring System</div>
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
              <div key={item.label}
                onClick={() => navigate(item.path)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem",
                  padding: "0.6rem 1.2rem",
                  color: window.location.pathname === item.path ? "#F9A825" : "rgba(255,255,255,0.6)",
                  background: window.location.pathname === item.path ? "rgba(249,168,37,0.1)" : "transparent",
                  borderLeft: window.location.pathname === item.path ? "3px solid #F9A825" : "3px solid transparent",
                  fontSize: "0.8rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s"
                }}
                onMouseEnter={e => { if (window.location.pathname !== item.path) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                onMouseLeave={e => { if (window.location.pathname !== item.path) e.currentTarget.style.background = "transparent"; }}>
                <i className={`fas ${item.icon}`} style={{ width: 15, fontSize: "0.8rem" }}></i>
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

        <div style={{
          marginTop: "auto", padding: "1rem 1.2rem",
          borderTop: "1px solid rgba(255,255,255,0.08)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: "#1B5E20",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem", flexShrink: 0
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
              border: "1px solid rgba(198,40,40,0.22)", borderRadius: 7,
              color: "#EF9A9A", fontFamily: "DM Sans,sans-serif", fontSize: "0.75rem",
              fontWeight: 600, cursor: "pointer"
            }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0",
          padding: "0 1.6rem", height: 58, display: "flex", alignItems: "center",
          justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "Playfair Display,serif", fontSize: "1rem", color: "#0D1F0F" }}>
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
                <span style={{
                  position: "absolute", top: -3, right: -3, background: "#C62828",
                  color: "#fff", fontSize: "0.55rem", fontWeight: 700, width: 15, height: 15,
                  borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  border: "2px solid #fff"
                }}>5</span>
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
                    <span style={{ color: "#1B5E20", cursor: "pointer", fontSize: "0.72rem" }}>Mark all read</span>
                  </div>
                  {[
                    { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", msg: "Maternal Health Program is overdue", time: "2 hrs ago", unread: true },
                    { icon: "fa-clock", bg: "#FFF3E0", color: "#E65100", msg: "Elerai Dispensary deadline in 7 days", time: "5 hrs ago", unread: true },
                    { icon: "fa-comment", bg: "#E3F2FD", color: "#1565C0", msg: "New citizen feedback on Kaloleni", time: "1 day ago", unread: true },
                    { icon: "fa-check-circle", bg: "#E8F5E9", color: "#1B5E20", msg: "Malaria Campaign completed", time: "2 days ago", unread: false },
                    { icon: "fa-tools", bg: "#F3E5F5", color: "#6A1B9A", msg: "New facility need from Mt. Meru", time: "3 days ago", unread: false },
                  ].map((n, i) => (
                    <div key={i} style={{
                      padding: "0.65rem 1rem", borderBottom: "1px solid #F9F9F9",
                      display: "flex", gap: 8, background: n.unread ? "#F0F7F0" : "#fff",
                      cursor: "pointer"
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: 8, background: n.bg,
                        color: n.color, display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.72rem", flexShrink: 0
                      }}>
                        <i className={`fas ${n.icon}`}></i>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.74rem", color: "#0D1F0F", lineHeight: 1.35 }}>{n.msg}</div>
                        <div style={{ fontSize: "0.64rem", color: "#9E9E9E", marginTop: 2 }}>{n.time}</div>
                      </div>
                    </div>
                  ))}
                  <div style={{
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
              }}>SA</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>System Admin</span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: "1.5rem" }}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.3rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "Playfair Display,serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                Dashboard Overview
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Welcome back, System Admin — Here's what's happening today
              </p>
            </div>
            <button onClick={() => navigate("/admin/projects/add")}
              style={{
                background: "#1B5E20", color: "#fff", border: "none", padding: "0.48rem 1.1rem",
                borderRadius: 7, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6, fontFamily: "DM Sans,sans-serif"
              }}>
              <i className="fas fa-plus"></i> Add New Project
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))",
            gap: "1rem", marginBottom: "1.3rem"
          }}>
            <StatCard icon="fa-project-diagram" iconBg="#E8F5E9" iconColor="#1B5E20" num={stats.total} label="Total Projects" trend="↑ 2 this month" trendUp />
            <StatCard icon="fa-spinner" iconBg="#E3F2FD" iconColor="#1565C0" num={stats.ongoing} label="Ongoing" trend="Active" />
            <StatCard icon="fa-check-circle" iconBg="#F3E5F5" iconColor="#6A1B9A" num={stats.completed} label="Completed" trend="↑ 1 this month" trendUp />
            <StatCard icon="fa-exclamation-triangle" iconBg="#FFEBEE" iconColor="#C62828" num={stats.overdue} label="Overdue" trend="⚠ Needs attention" />
            <StatCard icon="fa-money-bill-wave" iconBg="#FFF8E1" iconColor="#F9A825" num="665M" label="Total Budget (TSh)" trend="Allocated" />
            <StatCard icon="fa-users" iconBg="#E8F5E9" iconColor="#1B5E20" num={6} label="System Users" trend="All active" trendUp />
          </div>

          {/* Charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            {[
              { title: "Projects by Status", chart: <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } }, x: { grid: { display: false } } } }} /> },
              { title: "Projects by Type", chart: <Doughnut data={pieData} options={{ responsive: true, plugins: { legend: { position: "bottom" } }, cutout: "65%" }} /> },
            ].map(c => (
              <div key={c.title} style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>{c.title}</span>
                </div>
                <div style={{ padding: "1rem" }}>{c.chart}</div>
              </div>
            ))}
          </div>

          {/* Recent Projects Table */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            overflow: "hidden", marginBottom: "1rem"
          }}>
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
                  {PROJECTS.map(p => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                      <td style={{ padding: "0.65rem 0.8rem" }}>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                      </td>
                      <td style={{ padding: "0.65rem 0.8rem", color: "#6B8070" }}>{p.type}</td>
                      <td style={{ padding: "0.65rem 0.8rem", color: "#6B8070" }}>{p.ward}</td>
                      <td style={{ padding: "0.65rem 0.8rem" }}><Badge status={p.status} /></td>
                      <td style={{ padding: "0.65rem 0.8rem" }}>
                        <div style={{ height: 5, background: "#E8EDE8", borderRadius: 3, overflow: "hidden", width: 80 }}>
                          <div style={{ height: "100%", width: `${p.progress}%`, background: STATUS_COLOR[p.status].bar, borderRadius: 3 }} />
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "#6B8070", marginTop: 2 }}>{p.progress}%</div>
                      </td>
                      <td style={{ padding: "0.65rem 0.8rem", color: p.status === "overdue" ? "#C62828" : "#6B8070", fontSize: "0.75rem" }}>{p.end}</td>
                      <td style={{ padding: "0.65rem 0.8rem" }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          <button style={{ background: "#E8F5E9", color: "#1B5E20", border: "none", padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem", fontWeight: 600, cursor: "pointer" }}>View</button>
                          <button style={{ background: "#E3F2FD", color: "#1565C0", border: "none", padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem", fontWeight: 600, cursor: "pointer" }}>Edit</button>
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
    </div>
  );
}
