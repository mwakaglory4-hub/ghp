import { useState } from "react";
import { useNavigate } from "react-router-dom";

const FACILITY_PROJECTS = [
  { id: 1, name: "Procurement of X-Ray Equipment", type: "Equipment", status: "completed", progress: 100, budget: 85000000, end: "2024-03-30" },
  { id: 2, name: "Medical Equipment — ICU Upgrade", type: "Equipment", status: "planned", progress: 0, budget: 200000000, end: "2025-06-30" },
  { id: 3, name: "Vaccination Campaign — Polio Eradication", type: "Campaign", status: "ongoing", progress: 48, budget: 45000000, end: "2024-09-30" },
];

const MY_NEEDS = [
  { id: 1, title: "ICU Equipment", type: "Equipment", priority: "high", status: "received", response: null },
  { id: 2, title: "Lab Renovation", type: "Construction", priority: "medium", status: "inprogress", response: null },
  { id: 3, title: "Medicine Supply", type: "Medicine", priority: "low", status: "approved", response: "Your medicine supply request has been approved. Delivery scheduled for next week." },
];

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

const NEED_STATUS = {
  received: { bg: "#E3F2FD", color: "#1565C0", label: "Received" },
  inprogress: { bg: "#FFF3E0", color: "#E65100", label: "In Progress" },
  approved: { bg: "#E8F5E9", color: "#1B5E20", label: "Approved" },
  rejected: { bg: "#FFEBEE", color: "#C62828", label: "Rejected" },
};

function Badge({ status }) {
  const s = STATUS_COLOR[status];
  return <span style={{
    background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
    padding: "2px 8px", borderRadius: 12, textTransform: "uppercase"
  }}>{status}</span>;
}

function NeedBadge({ status }) {
  const s = NEED_STATUS[status];
  return <span style={{
    background: s.bg, color: s.color, fontSize: "0.62rem", fontWeight: 700,
    padding: "2px 8px", borderRadius: 12, textTransform: "uppercase"
  }}>{s.label}</span>;
}

function formatTsh(n) {
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

export default function MedicalDashboard() {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [priority, setPriority] = useState("");
  const [form, setForm] = useState({ title: "", type: "", desc: "", qty: "" });

  const handleSubmit = () => {
    if (!form.title) return alert("Please enter a need title.");
    if (!form.type) return alert("Please select a need type.");
    if (!form.desc) return alert("Please add a description.");
    if (!priority) return alert("Please select a priority level.");
    setSubmitted(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSubmitted(false);
    setPriority("");
    setForm({ title: "", type: "", desc: "", qty: "" });
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/medical/dashboard" }] },
    {
      section: "My Facility", items: [
        { icon: "fa-project-diagram", label: "Facility Projects", path: "/medical/projects" },
        { icon: "fa-tools", label: "Submit Facility Need", path: "/medical/submit-need" },
        { icon: "fa-list-alt", label: "My Submitted Needs", path: "/medical/needs-status", badge: 2 },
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
            display: "flex", alignItems: "center", justifyContent: "center", color: "#0D3B1F", fontSize: "0.9rem"
          }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{ color: "#fff", fontFamily: "Playfair Display,serif", fontSize: "0.82rem", fontWeight: 700 }}>Arusha Health</div>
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
              <div key={item.label} onClick={() => navigate(item.path)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem",
                  padding: "0.6rem 1.2rem",
                  color: window.location.pathname === item.path ? "#CE93D8" : "rgba(255,255,255,0.6)",
                  background: window.location.pathname === item.path ? "rgba(106,27,154,0.15)" : "transparent",
                  borderLeft: window.location.pathname === item.path ? "3px solid #6A1B9A" : "3px solid transparent",
                  fontSize: "0.8rem", fontWeight: 500, cursor: "pointer"
                }}>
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

        <div style={{ marginTop: "auto", padding: "1rem 1.2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", background: "#6A1B9A",
              display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>AH</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>Dr. Amina Hassan</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>medical@arusha.go.tz</div>
            </div>
          </div>
          <button onClick={() => navigate("/login")}
            style={{
              display: "flex", alignItems: "center", gap: 6, width: "100%",
              padding: "0.45rem 0.75rem", background: "rgba(198,40,40,0.12)",
              border: "1px solid rgba(198,40,40,0.22)", borderRadius: 7, color: "#EF9A9A",
              fontFamily: "DM Sans,sans-serif", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer"
            }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "Playfair Display,serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Medical Officer Dashboard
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
                borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid #fff"
              }}>2</span>
            </button>
            <div style={{
              display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
              borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#6A1B9A",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>AH</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>Dr. Amina Hassan</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "1.5rem" }}>

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.3rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "Playfair Display,serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                My Facility Dashboard
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                <i className="fas fa-hospital" style={{ color: "#6A1B9A", marginRight: 4 }}></i>
                Mount Meru Regional Hospital — Kati Ward
              </p>
            </div>
            <button onClick={() => setModalOpen(true)}
              style={{
                background: "#6A1B9A", color: "#fff", border: "none", padding: "0.48rem 1.1rem",
                borderRadius: 7, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6, fontFamily: "DM Sans,sans-serif"
              }}>
              <i className="fas fa-plus-circle"></i> Submit Facility Need
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))",
            gap: "1rem", marginBottom: "1.3rem"
          }}>
            {[
              { icon: "fa-project-diagram", bg: "#F3E5F5", color: "#6A1B9A", num: 3, label: "Facility Projects" },
              { icon: "fa-spinner", bg: "#E8F5E9", color: "#1B5E20", num: 2, label: "Ongoing" },
              { icon: "fa-check-circle", bg: "#F3E5F5", color: "#6A1B9A", num: 1, label: "Completed" },
              { icon: "fa-tools", bg: "#FFF3E0", color: "#E65100", num: 3, label: "Needs Submitted" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 12, padding: "1.1rem 1.2rem",
                border: "1px solid #E0E8E0", display: "flex", alignItems: "center", gap: "0.9rem"
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10, background: s.bg, color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem"
                }}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <div style={{ fontFamily: "Playfair Display,serif", fontSize: "1.5rem", fontWeight: 700, color: "#0D1F0F", lineHeight: 1 }}>{s.num}</div>
                  <div style={{ fontSize: "0.7rem", color: "#6B8070", marginTop: 2 }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", marginBottom: "1rem" }}>
            <div style={{
              padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-project-diagram" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                My Facility Projects
              </span>
            </div>
            <div style={{ padding: "1rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
              {FACILITY_PROJECTS.map(p => (
                <div key={p.id} style={{ padding: "0.9rem", borderRadius: 10, border: "1px solid #E8EDE8" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                    gap: 8, marginBottom: 7
                  }}>
                    <span style={{ fontSize: "0.83rem", fontWeight: 600, color: "#0D1F0F" }}>{p.name}</span>
                    <Badge status={p.status} />
                  </div>
                  <div style={{ display: "flex", gap: 10, marginBottom: 7, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.7rem", color: "#6B8070", display: "flex", alignItems: "center", gap: 4 }}>
                      <i className="fas fa-tag" style={{ color: "#4CAF50", fontSize: "0.65rem" }}></i>{p.type}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "#6B8070" }}>{formatTsh(p.budget)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", marginBottom: 4, fontWeight: 500 }}>
                    <span>Progress</span><span>{p.progress}%</span>
                  </div>
                  <div style={{ height: 6, background: "#E8EDE8", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${p.progress}%`,
                      background: STATUS_COLOR[p.status].bar, borderRadius: 3
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Needs Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0" }}>
            <div style={{
              padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-tools" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                My Submitted Needs
              </span>
              <button onClick={() => setModalOpen(true)}
                style={{
                  background: "#6A1B9A", color: "#fff", border: "none", padding: "0.3rem 0.7rem",
                  borderRadius: 6, fontSize: "0.72rem", fontWeight: 600, cursor: "pointer"
                }}>
                + New
              </button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                <thead>
                  <tr style={{ background: "#F3F6F3" }}>
                    {["Need Title", "Type", "Priority", "Status", "Admin Response"].map(h => (
                      <th key={h} style={{
                        padding: "0.55rem 0.8rem", textAlign: "left", fontWeight: 600,
                        color: "#6B8070", fontSize: "0.68rem", textTransform: "uppercase",
                        letterSpacing: "0.04em", borderBottom: "2px solid #E0E8E0"
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MY_NEEDS.map(n => (
                    <tr key={n.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                      <td style={{ padding: "0.6rem 0.8rem", fontWeight: 600 }}>{n.title}</td>
                      <td style={{ padding: "0.6rem 0.8rem", color: "#6B8070" }}>{n.type}</td>
                      <td style={{ padding: "0.6rem 0.8rem" }}>
                        <span style={{
                          background: n.priority === "high" ? "#FFEBEE" : n.priority === "medium" ? "#FFF3E0" : "#E8F5E9",
                          color: n.priority === "high" ? "#C62828" : n.priority === "medium" ? "#E65100" : "#1B5E20",
                          fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px", borderRadius: 12, textTransform: "uppercase"
                        }}>{n.priority}</span>
                      </td>
                      <td style={{ padding: "0.6rem 0.8rem" }}><NeedBadge status={n.status} /></td>
                      <td style={{ padding: "0.6rem 0.8rem", fontSize: "0.73rem", color: n.response ? "#1B5E20" : "#9E9E9E" }}>
                        {n.response ? `"${n.response.substring(0, 50)}..."` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL ── */}
      {modalOpen && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              padding: "1.2rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{ fontFamily: "Playfair Display,serif", fontSize: "1.05rem", color: "#0D1F0F", margin: 0 }}>
                <i className="fas fa-tools" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                Submit Facility Need
              </h3>
              <button onClick={closeModal} style={{
                background: "none", border: "none",
                fontSize: "1.3rem", cursor: "pointer", color: "#6B8070"
              }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              {submitted ? (
                <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.8rem" }}>✅</div>
                  <h4 style={{ color: "#1B5E20", marginBottom: "0.4rem" }}>Need Submitted Successfully!</h4>
                  <p style={{ color: "#6B8070", fontSize: "0.83rem" }}>Admin will review and respond shortly.</p>
                  <p style={{ color: "#6B8070", fontSize: "0.78rem", marginTop: "0.4rem" }}>📱 SMS confirmation sent.</p>
                  <button onClick={closeModal} style={{
                    background: "#6A1B9A", color: "#fff", border: "none",
                    padding: "0.55rem 1.4rem", borderRadius: 8, fontWeight: 600, cursor: "pointer",
                    marginTop: "1rem", fontFamily: "DM Sans,sans-serif"
                  }}>Close</button>
                </div>
              ) : (
                <>
                  {[
                    { label: "Facility", content: <input className="form-input" defaultValue="Mount Meru Regional Hospital" readOnly style={{ width: "100%", padding: "0.6rem", border: "1.5px solid #D4DDD4", borderRadius: 8, background: "#F3F6F3", color: "#6B8070", fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif", boxSizing: "border-box" }} /> },
                    { label: "Need Title *", content: <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Procurement of Dialysis Machine" style={{ width: "100%", padding: "0.6rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif", outline: "none", boxSizing: "border-box" }} /> },
                    { label: "Need Type *", content: <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ width: "100%", padding: "0.6rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif", outline: "none", background: "#fff" }}><option value="">-- Select Type --</option><option value="equipment">Medical Equipment</option><option value="construction">Construction / Renovation</option><option value="medicine">Medicine & Pharmaceuticals</option><option value="other">Other</option></select> },
                    { label: "Description *", content: <textarea value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} rows={3} placeholder="Describe the need in detail..." style={{ width: "100%", padding: "0.6rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif", outline: "none", resize: "vertical", boxSizing: "border-box" }} /> },
                  ].map(f => (
                    <div key={f.label} style={{ marginBottom: "1rem" }}>
                      <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 4 }}>{f.label}</label>
                      {f.content}
                    </div>
                  ))}
                  <div style={{ marginBottom: "1rem" }}>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 4 }}>Priority Level *</label>
                    <div style={{ display: "flex", gap: "0.6rem" }}>
                      {[
                        { key: "high", label: "🔴 High", bg: "#FFEBEE", color: "#C62828", border: "#C62828" },
                        { key: "medium", label: "🟡 Medium", bg: "#FFF3E0", color: "#E65100", border: "#E65100" },
                        { key: "low", label: "🟢 Low", bg: "#E8F5E9", color: "#1B5E20", border: "#1B5E20" },
                      ].map(p => (
                        <button key={p.key} onClick={() => setPriority(p.key)}
                          style={{
                            flex: 1, padding: "0.5rem", borderRadius: 8, cursor: "pointer",
                            fontFamily: "DM Sans,sans-serif", fontSize: "0.75rem", fontWeight: 600,
                            border: priority === p.key ? `1.5px solid ${p.border}` : "1.5px solid #E8EDE8",
                            background: priority === p.key ? p.bg : "#fff",
                            color: priority === p.key ? p.color : "#6B8070"
                          }}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.7rem", marginTop: "0.5rem" }}>
                    <button onClick={closeModal} style={{
                      padding: "0.5rem 1.1rem", borderRadius: 7,
                      border: "1.5px solid #D4DDD4", background: "#fff", cursor: "pointer",
                      fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif"
                    }}>Cancel</button>
                    <button onClick={handleSubmit} style={{
                      padding: "0.5rem 1.2rem", borderRadius: 7,
                      background: "#6A1B9A", color: "#fff", border: "none", cursor: "pointer",
                      fontWeight: 600, fontSize: "0.83rem", fontFamily: "DM Sans,sans-serif"
                    }}>
                      <i className="fas fa-paper-plane" style={{ marginRight: 5 }}></i>Submit Need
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
