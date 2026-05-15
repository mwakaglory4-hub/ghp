import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const PROJECT = {
  id: 1,
  name: "Construction of Kaloleni Dispensary",
  type: "Construction",
  facility: "Kaloleni Health Center",
  ward: "Kaloleni",
  status: "ongoing",
  progress: 65,
  budget: 120000000,
  spent: 78000000,
  funding: "Government of Tanzania",
  coordinator: "Sarah Kimaro",
  startDate: "2024-01-15",
  endDate: "2024-12-31",
  description: "Construction of a new dispensary to serve over 8,000 residents in Kaloleni ward, featuring a maternity unit, outpatient department, laboratory, and pharmacy section.",
};

const PROGRESS_UPDATES = [
  { id: 1, date: "October 01, 2024", title: "Roofing completed", pct: 65, desc: "The roofing structure has been completed for the main ward building. Electrical wiring is underway.", challenge: null, by: "Sarah Kimaro" },
  { id: 2, date: "August 15, 2024", title: "Walls completed", pct: 50, desc: "All exterior and interior walls have been completed. Windows and doors have been installed.", challenge: null, by: "Sarah Kimaro" },
  { id: 3, date: "June 10, 2024", title: "Foundation & columns done", pct: 30, desc: "Foundation work completed successfully. Steel columns erected.", challenge: "Rainy season delay — extended timeline by 2 weeks.", by: "Sarah Kimaro" },
  { id: 4, date: "January 15, 2024", title: "Project Started", pct: 0, desc: "Project officially kicked off. Site clearing and excavation work commenced.", challenge: null, by: "System Admin" },
];

const FEEDBACKS = [
  { id: 1, name: "Anonymous", rating: 5, category: "general", comment: "The construction is progressing well. We are happy to see the government investing in our community.", time: "2 hours ago", status: "pending", response: null },
  { id: 2, name: "John Mwangi", rating: 2, category: "issue", comment: "There is a lot of dust coming from the construction site affecting nearby homes and a primary school.", time: "1 day ago", status: "reviewed", response: "Thank you for raising this concern. We have instructed the contractor to water the site regularly and erect dust barriers." },
  { id: 3, name: "Anonymous", rating: 4, category: "question", comment: "When will the dispensary be open for patients? Will it have a maternity ward?", time: "3 days ago", status: "resolved", response: "The dispensary is expected to open in January 2025. Yes, it will include a maternity unit. Thank you for your patience." },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C" },
};

const CAT_COLOR = {
  general: { bg: "#E8F5E9", color: "#1B5E20", label: "General" },
  issue: { bg: "#FFEBEE", color: "#C62828", label: "Issue" },
  question: { bg: "#E3F2FD", color: "#1565C0", label: "Question" },
};

const STATUS_BADGE = {
  pending: { bg: "#FFF3E0", color: "#E65100", label: "Pending" },
  reviewed: { bg: "#FFEBEE", color: "#C62828", label: "Reviewed" },
  resolved: { bg: "#E8F5E9", color: "#1B5E20", label: "Resolved" },
};

function fmt(n) {
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

export default function ProjectDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [respondModal, setRespondModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [response, setResponse] = useState("");
  const [responseStatus, setResponseStatus] = useState("reviewed");
  const [activeNav, setActiveNav] = useState("All Projects");

  const remaining = PROJECT.budget - PROJECT.spent;
  const spentPct = Math.round((PROJECT.spent / PROJECT.budget) * 100);

  const openRespond = (fb) => {
    setSelectedFeedback(fb);
    setResponse("");
    setRespondModal(true);
  };

  const submitResponse = () => {
    if (!response.trim()) { alert("Please write a response."); return; }
    alert("Response sent successfully!");
    setRespondModal(false);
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
    { key: "feedback", icon: "fa-comments", label: "Citizen Feedback", count: FEEDBACKS.length },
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
        <div style={{ marginTop: "auto", padding: "1rem 1.2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: "#1B5E20",
              display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>SA</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>System Admin</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>admin@arusha.go.tz</div>
            </div>
          </div>
          <button onClick={() => navigate("/login")}
            style={{
              display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "0.45rem 0.75rem",
              background: "rgba(198,40,40,0.12)", border: "1px solid rgba(198,40,40,0.22)",
              borderRadius: 7, color: "#EF9A9A", fontFamily: "'DM Sans',sans-serif",
              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer"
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
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>Project Detail</div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            <button style={{
              background: "#F3F6F3", border: "none", width: 36, height: 36, borderRadius: 9,
              cursor: "pointer", color: "#3A4F3C", fontSize: "0.9rem", display: "flex",
              alignItems: "center", justifyContent: "center", position: "relative"
            }}>
              <i className="fas fa-bell"></i>
              <span style={{
                position: "absolute", top: -3, right: -3, background: "#C62828",
                color: "#fff", fontSize: "0.55rem", fontWeight: 700, width: 15, height: 15,
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", border: "2px solid #fff"
              }}>5</span>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#1B5E20",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>SA</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>System Admin</span>
            </div>
          </div>
        </div>

        <div style={{ padding: "1.5rem" }}>

          {/* Breadcrumb */}
          <div style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem",
            color: "#6B8070", marginBottom: "1.2rem"
          }}>
            <span onClick={() => navigate("/admin/dashboard")} style={{ color: "#1B5E20", cursor: "pointer", fontWeight: 500 }}>Dashboard</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span onClick={() => navigate("/admin/projects")} style={{ color: "#1B5E20", cursor: "pointer", fontWeight: 500 }}>All Projects</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span>{PROJECT.name}</span>
          </div>

          {/* Project Hero */}
          <div style={{
            background: "linear-gradient(135deg,#0D3B1F,#1B5E20,#2E7D32)", borderRadius: 14,
            padding: "1.5rem", marginBottom: "1rem", position: "relative", overflow: "hidden"
          }}>
            <div style={{
              position: "absolute", top: -40, right: -40, width: 200, height: 200,
              borderRadius: "50%", background: "rgba(249,168,37,0.08)"
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                flexWrap: "wrap", gap: "1rem"
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span style={{
                      background: STATUS_COLOR[PROJECT.status].bg, color: STATUS_COLOR[PROJECT.status].color,
                      fontSize: "0.68rem", fontWeight: 700, padding: "3px 10px", borderRadius: 12,
                      textTransform: "uppercase"
                    }}>{PROJECT.status}</span>
                    <span style={{
                      background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)",
                      fontSize: "0.68rem", padding: "2px 8px", borderRadius: 10
                    }}>{PROJECT.type}</span>
                  </div>
                  <h1 style={{
                    fontFamily: "'Playfair Display',serif", color: "#fff",
                    fontSize: "1.3rem", marginBottom: 6, lineHeight: 1.25
                  }}>{PROJECT.name}</h1>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    {[
                      { icon: "fa-hospital", val: PROJECT.facility },
                      { icon: "fa-map-marker-alt", val: `${PROJECT.ward} Ward` },
                      { icon: "fa-user", val: `${PROJECT.coordinator} (Coordinator)` },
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
                  <button onClick={() => navigate(`/admin/projects/${PROJECT.id}/edit`)}
                    style={{
                      background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)",
                      color: "#fff", padding: "0.45rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                      fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
                      fontFamily: "'DM Sans',sans-serif"
                    }}>
                    <i className="fas fa-edit"></i> Edit
                  </button>
                  <button style={{
                    background: "rgba(198,40,40,0.2)", border: "1px solid rgba(198,40,40,0.3)",
                    color: "#FFCDD2", padding: "0.45rem 0.9rem", borderRadius: 7, fontSize: "0.78rem",
                    fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
                    fontFamily: "'DM Sans',sans-serif"
                  }}>
                    <i className="fas fa-trash-alt"></i> Delete
                  </button>
                </div>
              </div>

              {/* Progress */}
              <div style={{ marginTop: "1.2rem" }}>
                <div style={{
                  display: "flex", justifyContent: "space-between", fontSize: "0.75rem",
                  color: "rgba(255,255,255,0.7)", marginBottom: 6
                }}>
                  <span>Overall Progress</span>
                  <span style={{ fontWeight: 700, color: "#F9A825" }}>{PROJECT.progress}%</span>
                </div>
                <div style={{ height: 8, background: "rgba(255,255,255,0.15)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${PROJECT.progress}%`,
                    background: "linear-gradient(90deg,#F9A825,#FDD835)", borderRadius: 4
                  }} />
                </div>
              </div>

              {/* Quick stats */}
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1,
                background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden", marginTop: "1rem"
              }}>
                {[
                  { val: fmt(PROJECT.budget), label: "Total Budget", color: "#F9A825" },
                  { val: fmt(PROJECT.spent), label: "Amount Used", color: "#81C784" },
                  { val: fmt(remaining), label: "Remaining", color: "#FFD54F" },
                  { val: "12 months", label: "Duration", color: "#CE93D8" },
                ].map(s => (
                  <div key={s.label} style={{ background: "rgba(255,255,255,0.05)", padding: "0.75rem", textAlign: "center" }}>
                    <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: s.color, fontWeight: 700 }}>{s.val}</div>
                    <div style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: "0.3rem", borderBottom: "2px solid #E8EDE8", marginBottom: "1.2rem" }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                style={{
                  padding: "0.6rem 1.1rem", fontSize: "0.82rem", fontWeight: 600,
                  cursor: "pointer", background: "none", border: "none",
                  color: activeTab === t.key ? "#1B5E20" : "#6B8070",
                  borderBottom: activeTab === t.key ? "2px solid #1B5E20" : "2px solid transparent",
                  marginBottom: -2, transition: "all 0.2s", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                <i className={`fas ${t.icon}`}></i>
                {t.label}
                {t.count && (
                  <span style={{
                    background: "#FFEBEE", color: "#C62828", fontSize: "0.6rem",
                    fontWeight: 700, padding: "1px 5px", borderRadius: 8
                  }}>{t.count}</span>
                )}
              </button>
            ))}
          </div>

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem" }}>
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-info-circle" style={{ color: "#1B5E20", marginRight: 6 }}></i>Project Details
                  </span>
                </div>
                <div style={{ padding: "1rem 1.1rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.8rem", marginBottom: "1rem" }}>
                    {[
                      { icon: "fa-tag", label: "Type", val: PROJECT.type },
                      { icon: "fa-map-marker-alt", label: "Ward", val: PROJECT.ward },
                      { icon: "fa-dollar-sign", label: "Funding", val: PROJECT.funding },
                      { icon: "fa-calendar-alt", label: "Start Date", val: PROJECT.startDate },
                      { icon: "fa-calendar-check", label: "End Date", val: PROJECT.endDate },
                      { icon: "fa-user", label: "Coordinator", val: PROJECT.coordinator },
                    ].map(item => (
                      <div key={item.label} style={{ background: "#F3F6F3", borderRadius: 9, padding: "0.75rem 0.9rem" }}>
                        <div style={{ fontSize: "0.68rem", color: "#6B8070", marginBottom: 3 }}>
                          <i className={`fas ${item.icon}`} style={{ color: "#4CAF50", marginRight: 5, fontSize: "0.72rem" }}></i>
                          {item.label}
                        </div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>{item.val}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: "0.9rem", background: "#F3F6F3", borderRadius: 9 }}>
                    <div style={{ fontSize: "0.72rem", color: "#6B8070", marginBottom: 5, fontWeight: 600 }}>Description</div>
                    <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>{PROJECT.description}</p>
                  </div>
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-chart-pie" style={{ color: "#1B5E20", marginRight: 6 }}></i>Progress Status
                  </span>
                </div>
                <div style={{ padding: "1rem 1.1rem" }}>
                  <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                    <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "2.5rem", color: "#1B5E20", fontWeight: 700 }}>{PROJECT.progress}%</div>
                    <div style={{ fontSize: "0.75rem", color: "#6B8070" }}>Overall Completion</div>
                  </div>
                  <div style={{ height: 10, background: "#E8EDE8", borderRadius: 5, overflow: "hidden", marginBottom: "1rem" }}>
                    <div style={{ height: "100%", width: `${PROJECT.progress}%`, background: "linear-gradient(90deg,#4CAF50,#1B5E20)", borderRadius: 5 }} />
                  </div>
                  {[
                    { label: "Updates submitted", val: "4" },
                    { label: "Last updated", val: "Oct 01, 2024" },
                    { label: "Days remaining", val: "91 days", color: "#E65100" },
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

          {/* TAB: PROGRESS */}
          {activeTab === "progress" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{
                padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-chart-line" style={{ color: "#1B5E20", marginRight: 6 }}></i>Progress Timeline
                </span>
                <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>{PROGRESS_UPDATES.length} updates</span>
              </div>
              <div style={{ padding: "1.2rem 1.1rem 1.2rem 2.2rem", position: "relative" }}>
                <div style={{ position: "absolute", left: "1.7rem", top: 0, bottom: 0, width: 2, background: "#E8EDE8" }} />
                {PROGRESS_UPDATES.map((u, i) => (
                  <div key={u.id} style={{ position: "relative", marginBottom: i < PROGRESS_UPDATES.length - 1 ? "1.3rem" : 0 }}>
                    <div style={{
                      position: "absolute", left: "-1.75rem", top: 4, width: 14, height: 14,
                      borderRadius: "50%", background: u.pct >= 50 ? "#4CAF50" : "#1565C0",
                      border: "2px solid #fff", boxShadow: u.pct >= 50 ? "0 0 0 2px #A5D6A7" : "0 0 0 2px #90CAF9"
                    }} />
                    <div style={{ fontSize: "0.68rem", color: "#9E9E9E", marginBottom: 3 }}>{u.date}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F" }}>{u.title}</span>
                      <span style={{
                        background: "#E8F5E9", color: "#1B5E20", fontSize: "0.68rem",
                        fontWeight: 700, padding: "2px 8px", borderRadius: 10
                      }}>{u.pct}%</span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#6B8070", lineHeight: 1.45, marginBottom: 4 }}>{u.desc}</div>
                    {u.challenge && (
                      <div style={{
                        background: "#FFEBEE", borderRadius: 6, padding: "4px 8px",
                        fontSize: "0.7rem", color: "#C62828", display: "inline-flex",
                        alignItems: "center", gap: 4, marginBottom: 4
                      }}>
                        <i className="fas fa-exclamation-triangle"></i>Challenge: {u.challenge}
                      </div>
                    )}
                    <div style={{ fontSize: "0.7rem", color: "#1B5E20" }}>
                      <i className="fas fa-user" style={{ marginRight: 3 }}></i>Updated by: {u.by}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: BUDGET */}
          {activeTab === "budget" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-money-bill-wave" style={{ color: "#1B5E20", marginRight: 6 }}></i>Budget Breakdown
                </span>
              </div>
              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ marginBottom: "1rem" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between", fontSize: "0.78rem",
                    marginBottom: 6, fontWeight: 500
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
                  { icon: "fa-wallet", label: "Total Allocated Budget", val: fmt(PROJECT.budget), valColor: "#0D1F0F", bg: "#F3F6F3" },
                  { icon: "fa-arrow-up", label: "Amount Spent", val: fmt(PROJECT.spent), valColor: "#E65100", bg: "#F3F6F3" },
                  { icon: "fa-piggy-bank", label: "Remaining Balance", val: fmt(remaining), valColor: "#1B5E20", bg: "#E8F5E9", border: "1px solid #A5D6A7" },
                ].map(r => (
                  <div key={r.label} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", padding: "0.65rem 0.9rem",
                    background: r.bg, borderRadius: 8, marginBottom: "0.5rem",
                    border: r.border || "none"
                  }}>
                    <span style={{ fontSize: "0.75rem", color: r.valColor === "#1B5E20" ? "#1B5E20" : "#6B8070", fontWeight: r.valColor === "#1B5E20" ? 600 : 400 }}>
                      <i className={`fas ${r.icon}`} style={{ marginRight: 5, color: "#4CAF50" }}></i>{r.label}
                    </span>
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: r.valColor }}>{r.val}</span>
                  </div>
                ))}
                <div style={{
                  background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 8,
                  padding: "0.7rem 0.9rem", marginTop: "0.8rem",
                  display: "flex", alignItems: "center", gap: 7
                }}>
                  <i className="fas fa-info-circle" style={{ color: "#F9A825" }}></i>
                  <span style={{ fontSize: "0.78rem", color: "#7B5E00" }}>
                    At current spending rate, the project is on track to complete within the allocated budget.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB: FEEDBACK */}
          {activeTab === "feedback" && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{
                padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                  <i className="fas fa-comments" style={{ color: "#1B5E20", marginRight: 6 }}></i>Citizen Feedback
                </span>
                <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>{FEEDBACKS.length} feedbacks</span>
              </div>
              <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                {FEEDBACKS.map(fb => (
                  <div key={fb.id} style={{
                    padding: "0.9rem", background: "#F9FBF9",
                    borderRadius: 9, border: "1px solid #E8EDE8"
                  }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "flex-start", marginBottom: 5
                    }}>
                      <div>
                        <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{fb.name}</div>
                        <div style={{ color: "#F9A825", fontSize: "0.75rem" }}>{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{
                          background: CAT_COLOR[fb.category].bg, color: CAT_COLOR[fb.category].color,
                          fontSize: "0.65rem", fontWeight: 600, padding: "2px 8px", borderRadius: 10
                        }}>
                          {CAT_COLOR[fb.category].label}
                        </span>
                        <span style={{
                          background: STATUS_BADGE[fb.status].bg, color: STATUS_BADGE[fb.status].color,
                          fontSize: "0.65rem", fontWeight: 600, padding: "2px 8px", borderRadius: 10
                        }}>
                          {STATUS_BADGE[fb.status].label}
                        </span>
                      </div>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.45, marginBottom: 6 }}>"{fb.comment}"</p>
                    <div style={{ fontSize: "0.65rem", color: "#9E9E9E", marginBottom: fb.response ? 6 : 0 }}>{fb.time}</div>
                    {fb.response && (
                      <div style={{
                        background: "#E8F5E9", borderLeft: "3px solid #1B5E20",
                        borderRadius: "0 7px 7px 0", padding: "0.5rem 0.7rem", marginTop: 6
                      }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "#1B5E20", marginBottom: 2 }}>
                          <i className="fas fa-shield-alt" style={{ marginRight: 3 }}></i>Admin Response
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#3A4F3C", lineHeight: 1.4 }}>{fb.response}</div>
                      </div>
                    )}
                    {!fb.response && (
                      <button onClick={() => openRespond(fb)}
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
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F", margin: 0 }}>
                <i className="fas fa-reply" style={{ color: "#1B5E20", marginRight: 6 }}></i>Respond to Feedback
              </h3>
              <button onClick={() => setRespondModal(false)}
                style={{ background: "none", border: "none", fontSize: "1.3rem", cursor: "pointer", color: "#6B8070" }}>×</button>
            </div>
            <div style={{ padding: "1.3rem 1.4rem" }}>
              <div style={{
                background: "#F3F6F3", borderRadius: 8, padding: "0.7rem 0.9rem",
                marginBottom: "1rem", fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.45
              }}>
                <strong>Feedback:</strong> "{selectedFeedback?.comment}"
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 4 }}>Status</label>
                <select value={responseStatus} onChange={e => setResponseStatus(e.target.value)}
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem", border: "1.5px solid #D4DDD4",
                    borderRadius: 8, fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif", outline: "none"
                  }}>
                  <option value="reviewed">Mark as Reviewed</option>
                  <option value="resolved">Mark as Resolved</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 4 }}>
                  Your Response <span style={{ color: "#C62828" }}>*</span>
                </label>
                <textarea value={response} onChange={e => setResponse(e.target.value)}
                  rows={4} placeholder="Write your official response here..."
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem", border: "1.5px solid #D4DDD4",
                    borderRadius: 8, fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                    outline: "none", resize: "vertical", boxSizing: "border-box"
                  }} />
              </div>
            </div>
            <div style={{
              padding: "1rem 1.4rem", borderTop: "1px solid #E8EDE8",
              display: "flex", justifyContent: "flex-end", gap: "0.7rem"
            }}>
              <button onClick={() => setRespondModal(false)}
                style={{
                  padding: "0.5rem 1.1rem", borderRadius: 7, border: "1.5px solid #D4DDD4",
                  background: "#fff", cursor: "pointer", fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif"
                }}>
                Cancel
              </button>
              <button onClick={submitResponse}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#1B5E20",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                <i className="fas fa-paper-plane"></i> Send Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
