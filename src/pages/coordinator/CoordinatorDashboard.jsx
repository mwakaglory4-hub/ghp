import { useState } from "react";
import { useNavigate } from "react-router-dom";

const MY_PROJECTS = [
  { id: 1, name: "Maternal Health Program — Themi Ward", type: "Campaign", facility: "Themi Community Clinic", ward: "Themi", status: "overdue", progress: 30, budget: 28000000, end: "2024-02-28" },
  { id: 2, name: "Construction of Elerai Dispensary", type: "Construction", facility: "Elerai Dispensary", ward: "Elerai", status: "ongoing", progress: 82, budget: 95000000, end: "2024-10-31" },
  { id: 3, name: "Construction of Kaloleni Dispensary", type: "Construction", facility: "Kaloleni Health Center", ward: "Kaloleni", status: "ongoing", progress: 65, budget: 120000000, end: "2024-12-31" },
  { id: 4, name: "Vaccination Campaign — Polio Eradication", type: "Campaign", facility: "Arusha District Hospital", ward: "Ngarenaro", status: "ongoing", progress: 48, budget: 45000000, end: "2024-09-30" },
  { id: 5, name: "Malaria Prevention Campaign", type: "Campaign", facility: "Arusha District Hospital", ward: "Engutoto", status: "completed", progress: 100, budget: 32000000, end: "2024-01-31" },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

function formatTsh(n) {
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

function Badge({ status }) {
  const s = STATUS_COLOR[status];
  return (
    <span style={{
      background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
      padding: "2px 8px", borderRadius: 12, textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap"
    }}>
      {status}
    </span>
  );
}

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(MY_PROJECTS[0]);
  const [progress, setProgress] = useState(30);
  const [desc, setDesc] = useState("");
  const [challenges, setChallenges] = useState("");
  const [budgetUsed, setBudgetUsed] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");

  const openModal = (project) => {
    setSelectedProject(project);
    setProgress(project.progress);
    setDesc("");
    setChallenges("");
    setBudgetUsed("");
    setSubmitted(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (!desc.trim()) { alert("Please add a description of work done."); return; }
    setSubmitted(true);
  };

  const stats = {
    total: MY_PROJECTS.length,
    ongoing: MY_PROJECTS.filter(p => p.status === "ongoing").length,
    completed: MY_PROJECTS.filter(p => p.status === "completed").length,
    overdue: MY_PROJECTS.filter(p => p.status === "overdue").length,
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", route: "/coordinator/dashboard" }] },
    {
      section: "My Projects", items: [
        { icon: "fa-project-diagram", label: "My Projects", route: "/coordinator/projects" },
        { icon: "fa-chart-line", label: "Update Progress", route: "/coordinator/update-progress" },
        { icon: "fa-history", label: "Progress History", route: "/coordinator/progress-history" },
      ]
    },
    {
      section: "Other", items: [
        { icon: "fa-bell", label: "Notifications", badge: 3, route: "/coordinator/notifications" },
        { icon: "fa-user", label: "My Profile" },
      ]
    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3" }}>

      {/* ── SIDEBAR ── */}
      <div style={{
        width: 240, background: "#0D3B1F", display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100, overflowY: "auto"
      }}>

        {/* Brand */}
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
            <div style={{ color: "#fff", fontFamily: "'Playfair Display',serif", fontSize: "0.82rem", fontWeight: 700 }}>
              Arusha Health
            </div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.58rem" }}>Monitoring System</div>
          </div>
        </div>

        {/* Role badge */}
        <div style={{
          margin: "0.7rem 1rem", padding: "0.32rem 0.7rem",
          background: "rgba(230,81,0,0.15)", border: "1px solid rgba(230,81,0,0.3)",
          borderRadius: 6, fontSize: "0.65rem", color: "#FFAB76", fontWeight: 600,
          letterSpacing: "0.06em", textTransform: "uppercase", textAlign: "center"
        }}>
          📋 Project Coordinator
        </div>

        {/* Nav Items */}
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
                  if (item.route) {
                    navigate(item.route);
                  }
                }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem",
                  padding: "0.6rem 1.2rem",
                  color: activeNav === item.label ? "#FFAB76" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(230,81,0,0.12)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #E65100" : "3px solid transparent",
                  fontSize: "0.8rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s"
                }}
                onMouseEnter={e => { if (activeNav !== item.label) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                onMouseLeave={e => { if (activeNav !== item.label) e.currentTarget.style.background = "transparent"; }}>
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

        {/* Sidebar Footer */}
        <div style={{ marginTop: "auto", padding: "1rem 1.2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem", flexShrink: 0
            }}>SK</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>Sarah Kimaro</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>coordinator@arusha.go.tz</div>
            </div>
          </div>
          <button onClick={() => navigate("/login")}
            style={{
              display: "flex", alignItems: "center", gap: 6, width: "100%",
              padding: "0.45rem 0.75rem", background: "rgba(198,40,40,0.12)",
              border: "1px solid rgba(198,40,40,0.22)", borderRadius: 7,
              color: "#EF9A9A", fontFamily: "'DM Sans',sans-serif",
              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer"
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
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Coordinator Dashboard
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            <button style={{
              background: "#F3F6F3", border: "none", width: 36, height: 36,
              borderRadius: 9, cursor: "pointer", color: "#3A4F3C", fontSize: "0.9rem",
              display: "flex", alignItems: "center", justifyContent: "center", position: "relative"
            }}>
              <i className="fas fa-bell"></i>
              <span style={{
                position: "absolute", top: -3, right: -3, background: "#C62828",
                color: "#fff", fontSize: "0.55rem", fontWeight: 700, width: 15, height: 15,
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", border: "2px solid #fff"
              }}>3</span>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#E65100",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>SK</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>Sarah Kimaro</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "1.5rem" }}>

          {/* Page Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.3rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                My Dashboard
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Welcome back, Sarah — You have {stats.ongoing} active projects
              </p>
            </div>
            <button onClick={() => openModal(MY_PROJECTS[0])}
              style={{
                background: "#E65100", color: "#fff", border: "none",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem",
                fontWeight: 600, cursor: "pointer", display: "flex",
                alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-chart-line"></i> Update Progress
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))",
            gap: "1rem", marginBottom: "1.3rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#FFF3E0", color: "#E65100", num: stats.total, label: "My Projects" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: stats.ongoing, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: stats.completed, label: "Completed" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.overdue, label: "Overdue ⚠" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 12,
                padding: "1.1rem 1.2rem", border: "1px solid #E0E8E0",
                display: "flex", alignItems: "center", gap: "0.9rem"
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10, background: s.bg,
                  color: s.color, display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: "1rem", flexShrink: 0
                }}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <div style={{
                    fontFamily: "'Playfair Display',serif", fontSize: "1.5rem",
                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                  }}>{s.num}</div>
                  <div style={{ fontSize: "0.7rem", color: "#6B8070", marginTop: 2 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Alerts */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.3rem" }}>
            <div style={{
              background: "#FFEBEE", borderLeft: "4px solid #C62828", borderRadius: 8,
              padding: "0.7rem 1rem", display: "flex", alignItems: "flex-start",
              gap: 8, fontSize: "0.8rem", color: "#C62828"
            }}>
              <i className="fas fa-exclamation-circle" style={{ marginTop: 2, flexShrink: 0 }}></i>
              <div><strong>Overdue!</strong> Maternal Health Program ended 3 months ago — update required immediately</div>
            </div>
            <div style={{
              background: "#FFF3E0", borderLeft: "4px solid #E65100", borderRadius: 8,
              padding: "0.7rem 1rem", display: "flex", alignItems: "flex-start",
              gap: 8, fontSize: "0.8rem", color: "#E65100"
            }}>
              <i className="fas fa-clock" style={{ marginTop: 2, flexShrink: 0 }}></i>
              <div><strong>7 Days Left!</strong> Elerai Dispensary ends on 2024-10-31 — currently at 82%</div>
            </div>
          </div>

          {/* Projects List */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-project-diagram" style={{ color: "#E65100", marginRight: 6 }}></i>
                My Projects
              </span>
            </div>
            <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
              {MY_PROJECTS.map(p => (
                <div key={p.id}
                  style={{
                    padding: "1rem", borderRadius: 10,
                    border: p.status === "overdue" ? "1px solid #FFCDD2" : p.end === "2024-10-31" ? "1px solid #FFE0B2" : "1px solid #E8EDE8",
                    background: p.status === "overdue" ? "#FFFAFA" : p.end === "2024-10-31" ? "#FFFDF8" : "#fff",
                    transition: "all 0.2s"
                  }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", gap: 8, marginBottom: 8
                  }}>
                    <span style={{
                      fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F",
                      lineHeight: 1.3, flex: 1
                    }}>{p.name}</span>
                    <Badge status={p.status} />
                  </div>
                  <div style={{ display: "flex", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.72rem", color: "#6B8070", display: "flex", alignItems: "center", gap: 4 }}>
                      <i className="fas fa-hospital" style={{ color: "#4CAF50", fontSize: "0.68rem" }}></i>
                      {p.facility}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "#6B8070", display: "flex", alignItems: "center", gap: 4 }}>
                      <i className="fas fa-map-marker-alt" style={{ color: "#4CAF50", fontSize: "0.68rem" }}></i>
                      {p.ward} Ward
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                      {formatTsh(p.budget)}
                    </span>
                  </div>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: "0.72rem", marginBottom: 4, fontWeight: 500, color: "#555"
                  }}>
                    <span>Progress</span>
                    <span>{p.progress}%</span>
                  </div>
                  <div style={{
                    height: 6, background: "#E8EDE8", borderRadius: 3,
                    overflow: "hidden", marginBottom: 8
                  }}>
                    <div style={{
                      height: "100%", width: `${p.progress}%`,
                      background: STATUS_COLOR[p.status].bar, borderRadius: 3
                    }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{
                      fontSize: "0.7rem",
                      color: p.status === "overdue" ? "#C62828" : p.status === "completed" ? "#6A1B9A" : "#6B8070"
                    }}>
                      <i className="fas fa-calendar" style={{ marginRight: 4 }}></i>
                      {p.status === "completed" ? `Completed: ${p.end}` : `Ends: ${p.end}`}
                    </span>
                    {p.status !== "completed" && (
                      <button onClick={() => openModal(p)}
                        style={{
                          background: "#E65100", color: "#fff", border: "none",
                          padding: "0.3rem 0.75rem", borderRadius: 6, fontSize: "0.72rem",
                          fontWeight: 600, cursor: "pointer", display: "flex",
                          alignItems: "center", gap: 4, fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-edit"></i> Update
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Summary */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            overflow: "hidden", marginTop: "1rem"
          }}>
            <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-chart-bar" style={{ color: "#E65100", marginRight: 6 }}></i>
                My Progress Summary
              </span>
            </div>
            <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
              {MY_PROJECTS.map(p => (
                <div key={p.id}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: "0.75rem", marginBottom: 4, fontWeight: 500,
                    color: p.status === "overdue" ? "#C62828" : "#0D1F0F"
                  }}>
                    <span>{p.name.length > 40 ? p.name.substring(0, 40) + "..." : p.name}</span>
                    <span>{p.progress}% {p.status === "completed" ? "✅" : p.status === "overdue" ? "⚠" : ""}</span>
                  </div>
                  <div style={{ height: 7, background: "#E8EDE8", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${p.progress}%`,
                      background: STATUS_COLOR[p.status].bar, borderRadius: 4
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── UPDATE PROGRESS MODAL ── */}
      {modalOpen && (
        <div onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>

            {/* Modal Header */}
            <div style={{
              padding: "1.2rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.05rem",
                color: "#0D1F0F", margin: 0
              }}>
                <i className="fas fa-chart-line" style={{ color: "#E65100", marginRight: 6 }}></i>
                Update Project Progress
              </h3>
              <button onClick={closeModal}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "1.4rem" }}>
              {submitted ? (
                <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.8rem" }}>✅</div>
                  <h4 style={{ color: "#1B5E20", marginBottom: "0.5rem" }}>Progress Updated!</h4>
                  <p style={{ color: "#6B8070", fontSize: "0.83rem" }}>
                    Progress report submitted successfully. Admin has been notified.
                  </p>
                  <p style={{ color: "#6B8070", fontSize: "0.78rem", marginTop: "0.4rem" }}>
                    📱 SMS notification sent to Admin.
                  </p>
                  <button onClick={closeModal}
                    style={{
                      background: "#E65100", color: "#fff", border: "none",
                      padding: "0.55rem 1.4rem", borderRadius: 8, fontWeight: 600,
                      cursor: "pointer", marginTop: "1rem", fontFamily: "'DM Sans',sans-serif"
                    }}>
                    Close
                  </button>
                </div>
              ) : (
                <>
                  {/* Project Select */}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>Project</label>
                    <select
                      value={selectedProject.id}
                      onChange={e => {
                        const p = MY_PROJECTS.find(p => p.id === parseInt(e.target.value));
                        setSelectedProject(p);
                        setProgress(p.progress);
                      }}
                      style={{
                        width: "100%", padding: "0.6rem 0.85rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", outline: "none",
                        background: "#fff", boxSizing: "border-box"
                      }}>
                      {MY_PROJECTS.filter(p => p.status !== "completed").map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Progress Slider */}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>Progress Percentage</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <input type="range" min="0" max="100" value={progress}
                        onChange={e => setProgress(parseInt(e.target.value))}
                        style={{ flex: 1, accentColor: "#E65100" }} />
                      <span style={{
                        width: 40, textAlign: "center", fontWeight: 700,
                        color: "#E65100", fontSize: "0.9rem"
                      }}>{progress}%</span>
                    </div>
                    <div style={{
                      height: 6, background: "#E8EDE8", borderRadius: 3,
                      overflow: "hidden", marginTop: 6
                    }}>
                      <div style={{
                        height: "100%", width: `${progress}%`,
                        background: "#E65100", borderRadius: 3, transition: "width 0.3s"
                      }} />
                    </div>
                  </div>

                  {/* Budget Used */}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>Budget Used (TSh)</label>
                    <input type="number" value={budgetUsed}
                      onChange={e => setBudgetUsed(e.target.value)}
                      placeholder="e.g. 15000000"
                      style={{
                        width: "100%", padding: "0.6rem 0.85rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", outline: "none",
                        boxSizing: "border-box"
                      }} />
                  </div>

                  {/* Description */}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>
                      Update Description <span style={{ color: "#C62828" }}>*</span>
                    </label>
                    <textarea value={desc} onChange={e => setDesc(e.target.value)}
                      rows={3} placeholder="Describe work done this period..."
                      style={{
                        width: "100%", padding: "0.6rem 0.85rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", outline: "none",
                        resize: "vertical", boxSizing: "border-box"
                      }} />
                  </div>

                  {/* Challenges */}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>
                      Challenges Faced
                      <span style={{ color: "#6B8070", fontWeight: 400 }}> (Optional)</span>
                    </label>
                    <textarea value={challenges} onChange={e => setChallenges(e.target.value)}
                      rows={2} placeholder="Any challenges or delays encountered..."
                      style={{
                        width: "100%", padding: "0.6rem 0.85rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", outline: "none",
                        resize: "vertical", boxSizing: "border-box"
                      }} />
                  </div>

                  {/* Upload Photo */}
                  <div style={{ marginBottom: "1.2rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>
                      Upload Photo
                      <span style={{ color: "#6B8070", fontWeight: 400 }}> (Optional)</span>
                    </label>
                    <input type="file" accept="image/*"
                      style={{
                        width: "100%", padding: "0.4rem 0.85rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", boxSizing: "border-box"
                      }} />
                  </div>

                  {/* Buttons */}
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.7rem" }}>
                    <button onClick={closeModal}
                      style={{
                        padding: "0.5rem 1.1rem", borderRadius: 7,
                        border: "1.5px solid #D4DDD4", background: "#fff",
                        cursor: "pointer", fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif"
                      }}>Cancel</button>
                    <button onClick={handleSubmit}
                      style={{
                        padding: "0.5rem 1.2rem", borderRadius: 7,
                        background: "#E65100", color: "#fff", border: "none",
                        cursor: "pointer", fontWeight: 600, fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif", display: "flex",
                        alignItems: "center", gap: 6
                      }}>
                      <i className="fas fa-save"></i> Save Update
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
