import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

const CAT_CONFIG = {
  general: { bg: "#E8F5E9", color: "#1B5E20", label: "General" },
  issue: { bg: "#FFEBEE", color: "#C62828", label: "Issue" },
  question: { bg: "#E3F2FD", color: "#1565C0", label: "Question" },
};

const STATUS_BADGE = {
  pending: { bg: "#FFF3E0", color: "#E65100", label: "Pending" },
  reviewed: { bg: "#E3F2FD", color: "#1565C0", label: "Reviewed" },
  resolved: { bg: "#E8F5E9", color: "#1B5E20", label: "Resolved" },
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
      background: s.bg, color: s.color, fontSize: "0.68rem",
      fontWeight: 700, padding: "3px 10px", borderRadius: 12, textTransform: "uppercase"
    }}>
      {status}
    </span>
  );
}

export default function ProjectDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [respondModal, setRespondModal] = useState(false);
  const [selectedFb, setSelectedFb] = useState(null);
  const [response, setResponse] = useState("");
  const [responseStatus, setResponseStatus] = useState("reviewed");
  const [respondLoading, setRespondLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeNav, setActiveNav] = useState("All Projects");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchProject(); }, [id]);

  const fetchProject = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data.project);
    } catch (err) {
      console.error("Error fetching project:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/projects/${id}`);
      navigate("/admin/projects");
    } catch (err) {
      alert("Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  const submitResponse = async () => {
    if (!response.trim()) { alert("Please write a response."); return; }
    setRespondLoading(true);
    try {
      await api.put(`/feedback/${selectedFb.id}/respond`, {
        admin_response: response,
        status: responseStatus,
        responded_by: user.id,
      });
      await fetchProject();
      setRespondModal(false);
    } catch (err) {
      alert("Failed to submit response.");
    } finally {
      setRespondLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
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

  const TABS = [
    { key: "overview", icon: "fa-info-circle", label: "Overview" },
    { key: "progress", icon: "fa-chart-line", label: "Progress Updates" },
    { key: "budget", icon: "fa-money-bill-wave", label: "Budget" },
    {
      key: "feedback", icon: "fa-comments", label: "Feedback",
      count: project?.feedback?.length || 0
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
          borderTop: "4px solid #1B5E20", borderRadius: "50%",
          animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
        }}></div>
        <div style={{ color: "#6B8070", fontSize: "0.85rem" }}>Loading project...</div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!project) return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", background: "#F3F6F3"
    }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ color: "#C62828", fontSize: "2rem", marginBottom: "1rem" }}>
          <i className="fas fa-exclamation-triangle"></i>
        </div>
        <div style={{ color: "#0D1F0F", fontWeight: 600, marginBottom: "0.5rem" }}>Project Not Found</div>
        <button onClick={() => navigate("/admin/projects")}
          style={{
            background: "#1B5E20", color: "#fff", border: "none",
            padding: "0.5rem 1.2rem", borderRadius: 7, cursor: "pointer",
            fontFamily: "'DM Sans',sans-serif"
          }}>Back to Projects</button>
      </div>
    </div>
  );

  const budget = project.budget;
  const remaining = budget ? budget.allocated_amount - budget.spent_amount : 0;
  const spentPct = budget && budget.allocated_amount > 0
    ? Math.round((budget.spent_amount / budget.allocated_amount) * 100) : 0;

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
                onClick={() => { setActiveNav(item.label); navigate(item.path); }}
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
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Project Detail
          </div>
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

        <div style={{ padding: "1.5rem" }}>
          {/* Breadcrumb */}
          <div style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem",
            color: "#6B8070", marginBottom: "1.2rem"
          }}>
            <span onClick={() => navigate("/admin/dashboard")}
              style={{ color: "#1B5E20", cursor: "pointer", fontWeight: 500 }}>Dashboard</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span onClick={() => navigate("/admin/projects")}
              style={{ color: "#1B5E20", cursor: "pointer", fontWeight: 500 }}>All Projects</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span>{project.project_name}</span>
          </div>

          {/* Hero */}
          <div style={{
            background: "linear-gradient(135deg,#0D3B1F,#1B5E20,#2E7D32)",
            borderRadius: 14, padding: "1.5rem", marginBottom: "1rem",
            position: "relative", overflow: "hidden"
          }}>
            <div style={{
              position: "absolute", top: -40, right: -40, width: 200, height: 200,
              borderRadius: "50%", background: "rgba(249,168,37,0.08)"
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "flex-start", flexWrap: "wrap", gap: "1rem"
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <Badge status={project.status} />
                    <span style={{
                      background: "rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.7)", fontSize: "0.68rem",
                      padding: "2px 8px", borderRadius: 10
                    }}>{project.project_type}</span>
                  </div>
                  <h1 style={{
                    fontFamily: "'Playfair Display',serif", color: "#fff",
                    fontSize: "1.3rem", marginBottom: 6, lineHeight: 1.25
                  }}>
                    {project.project_name}
                  </h1>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    {[
                      { icon: "fa-hospital", val: project.facility?.facility_name || "—" },
                      { icon: "fa-map-marker-alt", val: `${project.ward} Ward` },
                      {
                        icon: "fa-user", val: project.coordinator
                          ? `${project.coordinator.name} (Coordinator)` : "No Coordinator"
                      },
                    ].map(m => (
                      <span key={m.val} style={{
                        color: "rgba(255,255,255,0.65)", fontSize: "0.75rem",
                        display: "flex", alignItems: "center", gap: 4
                      }}>
                        <i className={`fas ${m.icon}`} style={{ color: "#F9A825" }}></i>{m.val}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.6rem", flexShrink: 0 }}>
                  <button onClick={() => navigate(`/admin/projects/${id}/edit`)}
                    style={{
                      background: "rgba(255,255,255,0.12)",
                      border: "1px solid rgba(255,255,255,0.2)", color: "#fff",
                      padding: "0.45rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                      fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                      display: "flex", alignItems: "center", gap: 5
                    }}>
                    <i className="fas fa-edit"></i> Edit
                  </button>
                  <button onClick={() => setDeleteModal(true)}
                    style={{
                      background: "rgba(198,40,40,0.2)",
                      border: "1px solid rgba(198,40,40,0.3)", color: "#FFCDD2",
                      padding: "0.45rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                      fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                      display: "flex", alignItems: "center", gap: 5
                    }}>
                    <i className="fas fa-trash-alt"></i> Delete
                  </button>
                </div>
              </div>

              <div style={{ marginTop: "1.2rem" }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  fontSize: "0.75rem", color: "rgba(255,255,255,0.7)", marginBottom: 6
                }}>
                  <span>Overall Progress</span>
                  <span style={{ fontWeight: 700, color: "#F9A825" }}>{project.progress}%</span>
                </div>
                <div style={{
                  height: 8, background: "rgba(255,255,255,0.15)",
                  borderRadius: 4, overflow: "hidden"
                }}>
                  <div style={{
                    height: "100%", width: `${project.progress}%`,
                    background: "linear-gradient(90deg,#F9A825,#FDD835)", borderRadius: 4
                  }} />
                </div>
              </div>

              <div style={{
                display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1,
                background: "rgba(255,255,255,0.08)", borderRadius: 8,
                overflow: "hidden", marginTop: "1rem"
              }}>
                {[
                  { val: fmt(budget?.allocated_amount || 0), label: "Total Budget", color: "#F9A825" },
                  { val: fmt(budget?.spent_amount || 0), label: "Amount Used", color: "#81C784" },
                  { val: fmt(remaining), label: "Remaining", color: "#FFD54F" },
                  { val: project.updates?.length || 0, label: "Updates", color: "#CE93D8" },
                ].map(s => (
                  <div key={s.label} style={{
                    background: "rgba(255,255,255,0.05)",
                    padding: "0.75rem", textAlign: "center"
                  }}>
                    <div style={{
                      fontFamily: "'Playfair Display',serif", fontSize: "1rem",
                      color: s.color, fontWeight: 700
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

          {/* Tabs */}
          <div style={{
            display: "flex", gap: "0.3rem", borderBottom: "2px solid #E8EDE8",
            marginBottom: "1.2rem"
          }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                style={{
                  padding: "0.6rem 1.1rem", fontSize: "0.82rem", fontWeight: 600,
                  cursor: "pointer", background: "none", border: "none",
                  color: activeTab === t.key ? "#1B5E20" : "#6B8070",
                  borderBottom: activeTab === t.key ? "2px solid #1B5E20" : "2px solid transparent",
                  marginBottom: -2, fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                <i className={`fas ${t.icon}`}></i>
                {t.label}
                {t.count > 0 && (
                  <span style={{
                    background: "#FFEBEE", color: "#C62828",
                    fontSize: "0.6rem", fontWeight: 700, padding: "1px 5px",
                    borderRadius: 8
                  }}>{t.count}</span>
                )}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem" }}>
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-info-circle" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                    Project Details
                  </span>
                </div>
                <div style={{ padding: "1rem 1.1rem" }}>
                  <div style={{
                    display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                    gap: "0.8rem", marginBottom: "1rem"
                  }}>
                    {[
                      { icon: "fa-tag", label: "Type", val: project.project_type },
                      { icon: "fa-map-marker-alt", label: "Ward", val: project.ward },
                      { icon: "fa-dollar-sign", label: "Funding", val: project.funding_source || "—" },
                      { icon: "fa-calendar-alt", label: "Start Date", val: project.start_date },
                      { icon: "fa-calendar-check", label: "End Date", val: project.end_date },
                      {
                        icon: "fa-user", label: "Coordinator",
                        val: project.coordinator?.name || "Not Assigned"
                      },
                    ].map(item => (
                      <div key={item.label} style={{
                        background: "#F3F6F3",
                        borderRadius: 9, padding: "0.75rem 0.9rem"
                      }}>
                        <div style={{ fontSize: "0.68rem", color: "#6B8070", marginBottom: 3 }}>
                          <i className={`fas ${item.icon}`} style={{
                            color: "#4CAF50",
                            marginRight: 5, fontSize: "0.72rem"
                          }}></i>
                          {item.label}
                        </div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                          {item.val}
                        </div>
                      </div>
                    ))}
                  </div>
                  {project.description && (
                    <div style={{ background: "#F3F6F3", borderRadius: 9, padding: "0.9rem" }}>
                      <div style={{
                        fontSize: "0.72rem", color: "#6B8070",
                        marginBottom: 5, fontWeight: 600
                      }}>Description</div>
                      <p style={{
                        fontSize: "0.82rem", color: "#3A4F3C",
                        lineHeight: 1.55, margin: 0
                      }}>{project.description}</p>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-chart-pie" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                    Progress Status
                  </span>
                </div>
                <div style={{ padding: "1rem 1.1rem" }}>
                  <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                    <div style={{
                      fontFamily: "'Playfair Display',serif", fontSize: "2.5rem",
                      color: "#1B5E20", fontWeight: 700
                    }}>{project.progress}%</div>
                    <div style={{ fontSize: "0.75rem", color: "#6B8070" }}>Overall Completion</div>
                  </div>
                  <div style={{
                    height: 10, background: "#E8EDE8", borderRadius: 5,
                    overflow: "hidden", marginBottom: "1rem"
                  }}>
                    <div style={{
                      height: "100%", width: `${project.progress}%`,
                      background: "linear-gradient(90deg,#4CAF50,#1B5E20)", borderRadius: 5
                    }} />
                  </div>
                  {[
                    { label: "Updates submitted", val: project.updates?.length || 0 },
                    { label: "Feedback received", val: project.feedback?.length || 0 },
                    {
                      label: "Budget used", val: `${spentPct}%`,
                      color: spentPct >= 80 ? "#E65100" : "#0D1F0F"
                    },
                  ].map(r => (
                    <div key={r.label} style={{
                      display: "flex", justifyContent: "space-between",
                      fontSize: "0.75rem", marginBottom: 6
                    }}>
                      <span style={{ color: "#6B8070" }}>{r.label}</span>
                      <span style={{ fontWeight: 600, color: r.color || "#0D1F0F" }}>{r.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PROGRESS */}
          {activeTab === "progress" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{
                padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-chart-line" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                  Progress Timeline
                </span>
                <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                  {project.updates?.length || 0} updates
                </span>
              </div>
              <div style={{ padding: "1.2rem 1.1rem 1.2rem 2.2rem", position: "relative" }}>
                <div style={{
                  position: "absolute", left: "1.7rem", top: 0, bottom: 0,
                  width: 2, background: "#E8EDE8"
                }} />
                {!project.updates?.length ? (
                  <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070" }}>
                    No progress updates yet.
                  </div>
                ) : project.updates.map((u, i) => (
                  <div key={u.id} style={{
                    position: "relative",
                    marginBottom: i < project.updates.length - 1 ? "1.3rem" : 0
                  }}>
                    <div style={{
                      position: "absolute", left: "-1.75rem", top: 4,
                      width: 14, height: 14, borderRadius: "50%",
                      background: u.progress_percentage >= 50 ? "#4CAF50" : "#1565C0",
                      border: "2px solid #fff",
                      boxShadow: u.progress_percentage >= 50 ? "0 0 0 2px #A5D6A7" : "0 0 0 2px #90CAF9"
                    }} />
                    <div style={{ fontSize: "0.68rem", color: "#9E9E9E", marginBottom: 3 }}>{u.update_date}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F" }}>
                        {u.update_description}
                      </span>
                      <span style={{
                        background: "#E8F5E9", color: "#1B5E20", fontSize: "0.68rem",
                        fontWeight: 700, padding: "2px 8px", borderRadius: 10
                      }}>
                        {u.progress_percentage}%
                      </span>
                    </div>
                    {u.challenges && (
                      <div style={{
                        background: "#FFEBEE", borderRadius: 6,
                        padding: "4px 8px", fontSize: "0.7rem", color: "#C62828",
                        marginBottom: 4, display: "inline-flex", alignItems: "center", gap: 4
                      }}>
                        <i className="fas fa-exclamation-triangle"></i>{u.challenges}
                      </div>
                    )}
                    <div style={{ fontSize: "0.7rem", color: "#1B5E20" }}>
                      <i className="fas fa-user" style={{ marginRight: 3 }}></i>
                      {u.updated_by?.name || "Unknown"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BUDGET */}
          {activeTab === "budget" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-money-bill-wave" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                  Budget Breakdown
                </span>
              </div>
              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ marginBottom: "1rem" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: "0.78rem", marginBottom: 6, fontWeight: 500
                  }}>
                    <span>Budget Utilization</span>
                    <span style={{ color: "#1B5E20", fontWeight: 700 }}>{spentPct}% used</span>
                  </div>
                  <div style={{ height: 10, background: "#E8EDE8", borderRadius: 5, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${spentPct}%`,
                      background: "linear-gradient(90deg,#4CAF50,#1B5E20)", borderRadius: 5
                    }} />
                  </div>
                </div>
                {[
                  {
                    icon: "fa-wallet", label: "Total Allocated",
                    val: fmt(budget?.allocated_amount || 0), bg: "#F3F6F3", valColor: "#0D1F0F"
                  },
                  {
                    icon: "fa-arrow-up", label: "Amount Spent",
                    val: fmt(budget?.spent_amount || 0), bg: "#F3F6F3", valColor: "#E65100"
                  },
                  {
                    icon: "fa-piggy-bank", label: "Remaining Balance",
                    val: fmt(remaining), bg: "#E8F5E9", valColor: "#1B5E20"
                  },
                ].map(r => (
                  <div key={r.label} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", padding: "0.65rem 0.9rem",
                    background: r.bg, borderRadius: 8, marginBottom: "0.5rem"
                  }}>
                    <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                      <i className={`fas ${r.icon}`} style={{ marginRight: 5, color: "#4CAF50" }}></i>
                      {r.label}
                    </span>
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: r.valColor }}>{r.val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEEDBACK */}
          {activeTab === "feedback" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{
                padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-comments" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                  Citizen Feedback
                </span>
                <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                  {project.feedback?.length || 0} feedbacks
                </span>
              </div>
              <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                {!project.feedback?.length ? (
                  <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070" }}>
                    No feedback received yet.
                  </div>
                ) : project.feedback.map(fb => (
                  <div key={fb.id} style={{
                    padding: "0.9rem", background: "#F9FBF9",
                    borderRadius: 9, border: "1px solid #E8EDE8"
                  }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "flex-start", marginBottom: 5
                    }}>
                      <div>
                        <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>
                          {fb.citizen_name || "Anonymous"}
                        </div>
                        <div style={{ color: "#F9A825", fontSize: "0.75rem" }}>
                          {"★".repeat(fb.rating || 0)}{"☆".repeat(5 - (fb.rating || 0))}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{
                          background: CAT_CONFIG[fb.category]?.bg || "#F3F6F3",
                          color: CAT_CONFIG[fb.category]?.color || "#3A4F3C",
                          fontSize: "0.65rem", fontWeight: 600, padding: "2px 8px",
                          borderRadius: 10
                        }}>
                          {CAT_CONFIG[fb.category]?.label || fb.category}
                        </span>
                        <span style={{
                          background: STATUS_BADGE[fb.status]?.bg || "#F3F6F3",
                          color: STATUS_BADGE[fb.status]?.color || "#3A4F3C",
                          fontSize: "0.65rem", fontWeight: 600, padding: "2px 8px",
                          borderRadius: 10
                        }}>
                          {STATUS_BADGE[fb.status]?.label || fb.status}
                        </span>
                      </div>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.45, marginBottom: 6 }}>
                      "{fb.comment}"
                    </p>
                    {fb.admin_response && (
                      <div style={{
                        background: "#E8F5E9", borderLeft: "3px solid #1B5E20",
                        borderRadius: "0 7px 7px 0", padding: "0.5rem 0.7rem", marginTop: 6
                      }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "#1B5E20", marginBottom: 2 }}>
                          <i className="fas fa-shield-alt" style={{ marginRight: 3 }}></i>Admin Response
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#3A4F3C" }}>{fb.admin_response}</div>
                      </div>
                    )}
                    {!fb.admin_response && (
                      <button onClick={() => { setSelectedFb(fb); setResponse(""); setRespondModal(true); }}
                        style={{
                          background: "#E8F5E9", color: "#1B5E20", border: "none",
                          padding: "4px 10px", borderRadius: 6, fontSize: "0.72rem",
                          fontWeight: 600, cursor: "pointer", marginTop: 6,
                          display: "inline-flex", alignItems: "center", gap: 4,
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-reply"></i> Respond
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RESPOND MODAL */}
      {respondModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setRespondModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 14, width: "100%", maxWidth: 440,
            boxShadow: "0 20px 60px rgba(0,0,0,0.25)", overflow: "hidden"
          }}>
            <div style={{
              padding: "1.1rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1rem",
                color: "#0D1F0F", margin: 0
              }}>
                <i className="fas fa-reply" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Respond to Feedback
              </h3>
              <button onClick={() => setRespondModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.3rem 1.4rem" }}>
              <div style={{
                background: "#F3F6F3", borderRadius: 8, padding: "0.7rem 0.9rem",
                marginBottom: "1rem", fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.45
              }}>
                <strong>Feedback:</strong> "{selectedFb?.comment}"
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{
                  display: "block", fontSize: "0.76rem", fontWeight: 600,
                  color: "#3A4F3C", marginBottom: 4
                }}>Status</label>
                <select value={responseStatus} onChange={e => setResponseStatus(e.target.value)}
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem",
                    border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                    fontFamily: "'DM Sans',sans-serif", outline: "none"
                  }}>
                  <option value="reviewed">Mark as Reviewed</option>
                  <option value="resolved">Mark as Resolved</option>
                </select>
              </div>
              <div>
                <label style={{
                  display: "block", fontSize: "0.76rem", fontWeight: 600,
                  color: "#3A4F3C", marginBottom: 4
                }}>
                  Your Response <span style={{ color: "#C62828" }}>*</span>
                </label>
                <textarea value={response} onChange={e => setResponse(e.target.value)}
                  rows={4} placeholder="Write your official response..."
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem",
                    border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                    fontFamily: "'DM Sans',sans-serif", outline: "none",
                    resize: "vertical", boxSizing: "border-box"
                  }} />
              </div>
            </div>
            <div style={{
              padding: "1rem 1.4rem", borderTop: "1px solid #E8EDE8",
              display: "flex", justifyContent: "flex-end", gap: "0.7rem"
            }}>
              <button onClick={() => setRespondModal(false)}
                style={{
                  padding: "0.5rem 1.1rem", borderRadius: 7,
                  border: "1.5px solid #D4DDD4", background: "#fff",
                  cursor: "pointer", fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif"
                }}>Cancel</button>
              <button onClick={submitResponse} disabled={respondLoading}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#1B5E20",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                {respondLoading ? "Sending..." : <><i className="fas fa-paper-plane"></i>Send Response</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setDeleteModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 14, width: "100%", maxWidth: 360,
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
              Are you sure you want to delete <strong>"{project.project_name}"</strong>?
              This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "0.7rem", justifyContent: "center" }}>
              <button onClick={() => setDeleteModal(false)}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7,
                  border: "1.5px solid #D4DDD4", background: "#fff",
                  cursor: "pointer", fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif"
                }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#C62828",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                {deleting ? "Deleting..." : <><i className="fas fa-trash-alt"></i>Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
