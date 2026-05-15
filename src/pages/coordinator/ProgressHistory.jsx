import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PROGRESS_HISTORY = [
  { id: 1, project: "Construction of Kaloleni Dispensary", projectId: 1, progress: 65, description: "Roofing structure completed for main ward building. Electrical wiring is underway.", challenges: null, budgetUsed: 78000000, date: "2024-10-01", photo: null },
  { id: 2, project: "Construction of Kaloleni Dispensary", projectId: 1, progress: 50, description: "All exterior and interior walls completed. Windows and doors installed. Plumbing 70% done.", challenges: null, budgetUsed: 60000000, date: "2024-08-15", photo: null },
  { id: 3, project: "Construction of Kaloleni Dispensary", projectId: 1, progress: 30, description: "Foundation work completed successfully. Steel columns erected.", challenges: "Rainy season delay — extended timeline by 2 weeks.", budgetUsed: 36000000, date: "2024-06-10", photo: null },
  { id: 4, project: "Vaccination Campaign — Polio Eradication", projectId: 3, progress: 48, description: "Vaccination teams deployed to 3 wards. 4,800 children vaccinated so far.", challenges: null, budgetUsed: 22000000, date: "2024-07-01", photo: null },
  { id: 5, project: "Maternal Health Program — Themi Ward", projectId: 5, progress: 30, description: "Outreach sessions conducted in 2 sub-wards. 300 expectant mothers reached.", challenges: "Funding delays affecting purchase of medical supplies.", budgetUsed: 12000000, date: "2023-12-01", photo: null },
  { id: 6, project: "Malaria Prevention Campaign", projectId: 4, progress: 100, description: "Campaign completed successfully. 12,000 mosquito nets distributed across Engutoto ward.", challenges: null, budgetUsed: 32000000, date: "2024-01-31", photo: null },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

const PROJECTS = ["All Projects", "Construction of Kaloleni Dispensary", "Vaccination Campaign — Polio Eradication", "Maternal Health Program — Themi Ward", "Malaria Prevention Campaign"];

function fmt(n) {
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

export default function ProgressHistory() {
  const navigate = useNavigate();
  const [projectF, setProjectF] = useState("All Projects");
  const [activeNav, setActiveNav] = useState("Progress History");

  const filtered = PROGRESS_HISTORY.filter(h =>
    projectF === "All Projects" || h.project === projectF
  );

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
              <div key={item.label} onClick={() => { setActiveNav(item.label); navigate(item.path); }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: activeNav === item.label ? "#FFAB76" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(230,81,0,0.12)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #E65100" : "3px solid transparent",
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
              width: 34, height: 34, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem"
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
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>Progress History</div>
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

        <div style={{ padding: "1.5rem" }}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                Progress History
              </h2>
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
                {PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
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

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-history", bg: "#FFF3E0", color: "#E65100", num: PROGRESS_HISTORY.length, label: "Total Updates" },
              { icon: "fa-project-diagram", bg: "#E8F5E9", color: "#1B5E20", num: 4, label: "Projects Updated" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: PROGRESS_HISTORY.filter(h => h.challenges).length, label: "With Challenges" },
              { icon: "fa-calendar", bg: "#E3F2FD", color: "#1565C0", num: "Oct 2024", label: "Last Update" },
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
                    fontFamily: "'Playfair Display',serif", fontSize: "1.1rem",
                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                  }}>{s.num}</div>
                  <div style={{ fontSize: "0.65rem", color: "#6B8070" }}>{s.label}</div>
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
            <div style={{ padding: "1.5rem 1.5rem 1.5rem 2.5rem", position: "relative" }}>
              <div style={{
                position: "absolute", left: "1.8rem", top: 0, bottom: 0,
                width: 2, background: "#E8EDE8"
              }} />
              {filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#6B8070" }}>
                  <i className="fas fa-history" style={{
                    fontSize: "2rem", display: "block",
                    marginBottom: "0.7rem", color: "#D4DDD4"
                  }}></i>
                  No updates found for selected project.
                </div>
              ) : filtered.map((h, i) => (
                <div key={h.id} style={{
                  position: "relative",
                  marginBottom: i < filtered.length - 1 ? "1.5rem" : 0
                }}>
                  <div style={{
                    position: "absolute", left: "-1.8rem", top: 4,
                    width: 14, height: 14, borderRadius: "50%",
                    background: h.progress === 100 ? "#9C27B0" : h.challenges ? "#EF5350" : "#4CAF50",
                    border: "2px solid #fff",
                    boxShadow: h.progress === 100 ? "0 0 0 2px #CE93D8" :
                      h.challenges ? "0 0 0 2px #FFCDD2" : "0 0 0 2px #A5D6A7"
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
                        <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0D1F0F", marginBottom: 2 }}>
                          {h.project}
                        </div>
                        <div style={{ fontSize: "0.68rem", color: "#9E9E9E" }}>
                          <i className="fas fa-calendar" style={{ marginRight: 3 }}></i>{h.date}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{
                          background: h.progress === 100 ? "#F3E5F5" : "#E8F5E9",
                          color: h.progress === 100 ? "#6A1B9A" : "#1B5E20",
                          fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 12
                        }}>
                          {h.progress}% Progress
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ marginBottom: 8 }}>
                      <div style={{ height: 5, background: "#E8EDE8", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{
                          height: "100%", width: `${h.progress}%`,
                          background: h.progress === 100 ? "#9C27B0" : "#4CAF50", borderRadius: 3
                        }} />
                      </div>
                    </div>

                    {/* Description */}
                    <p style={{
                      fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.5,
                      margin: "0 0 8px"
                    }}>{h.description}</p>

                    {/* Budget Used */}
                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 5,
                      background: "#F3F6F3", padding: "3px 8px", borderRadius: 7,
                      fontSize: "0.72rem", color: "#6B8070", marginBottom: h.challenges ? 8 : 0
                    }}>
                      <i className="fas fa-money-bill-wave" style={{ color: "#4CAF50", fontSize: "0.68rem" }}></i>
                      Budget used: <strong style={{ color: "#E65100" }}>{fmt(h.budgetUsed)}</strong>
                    </div>

                    {/* Challenges */}
                    {h.challenges && (
                      <div style={{
                        background: "#FFEBEE", borderLeft: "3px solid #C62828",
                        borderRadius: "0 7px 7px 0", padding: "0.5rem 0.8rem", marginTop: 8
                      }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#C62828", marginBottom: 2 }}>
                          <i className="fas fa-exclamation-triangle" style={{ marginRight: 3 }}></i>
                          Challenge Reported
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#C62828" }}>{h.challenges}</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
