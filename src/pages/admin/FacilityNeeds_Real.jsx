import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const PRIORITY_CONFIG = {
  high: { bg: "#FFEBEE", color: "#C62828", label: "High" },
  medium: { bg: "#FFF3E0", color: "#E65100", label: "Medium" },
  low: { bg: "#E8F5E9", color: "#1B5E20", label: "Low" },
};

const STATUS_CONFIG = {
  received: { bg: "#E3F2FD", color: "#1565C0", label: "Received" },
  inprogress: { bg: "#FFF3E0", color: "#E65100", label: "In Progress" },
  approved: { bg: "#E8F5E9", color: "#1B5E20", label: "Approved" },
  rejected: { bg: "#FFEBEE", color: "#C62828", label: "Rejected" },
};

const TYPE_CONFIG = {
  equipment: { icon: "fa-tools", label: "Equipment" },
  construction: { icon: "fa-hard-hat", label: "Construction" },
  medicine: { icon: "fa-pills", label: "Medicine" },
  other: { icon: "fa-box", label: "Other" },
};

export default function FacilityNeeds() {
  const navigate = useNavigate();
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priorityF, setPriorityF] = useState("");
  const [statusF, setStatusF] = useState("");
  const [typeF, setTypeF] = useState("");
  const [respondModal, setRespondModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [response, setResponse] = useState("");
  const [newStatus, setNewStatus] = useState("inprogress");
  const [respondLoading, setRespondLoading] = useState(false);
  const [activeNav, setActiveNav] = useState("Facility Needs");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchNeeds(); }, [statusF, priorityF, typeF]);

  const fetchNeeds = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusF) params.status = statusF;
      if (priorityF) params.priority = priorityF;
      if (typeF) params.type = typeF;
      if (search) params.search = search;
      const res = await api.get("/facility-needs", { params });
      setNeeds(res.data.needs || []);
    } catch (err) {
      console.error("Error fetching needs:", err);
    } finally {
      setLoading(false);
    }
  };

  const openRespond = (need) => {
    setSelectedNeed(need);
    setResponse(need.admin_response || "");
    setNewStatus(need.status === "received" ? "inprogress" : need.status);
    setRespondModal(true);
  };

  const submitResponse = async () => {
    if (!response.trim()) { alert("Please write a response."); return; }
    setRespondLoading(true);
    try {
      await api.put(`/facility-needs/${selectedNeed.id}/respond`, {
        admin_response: response,
        status: newStatus,
        responded_by: user.id,
      });
      await fetchNeeds();
      setRespondModal(false);
      setDetailModal(false);
    } catch (err) {
      alert("Failed to submit response.");
      console.error(err);
    } finally {
      setRespondLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const filtered = needs.filter(n =>
    !search ||
    n.need_title?.toLowerCase().includes(search.toLowerCase()) ||
    n.facility?.facility_name?.toLowerCase().includes(search.toLowerCase()) ||
    n.submitted_by?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: needs.length,
    received: needs.filter(n => n.status === "received").length,
    inprogress: needs.filter(n => n.status === "inprogress").length,
    approved: needs.filter(n => n.status === "approved").length,
    rejected: needs.filter(n => n.status === "rejected").length,
    high: needs.filter(n => n.priority === "high").length,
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
        {
          icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs",
          badge: stats.received
        },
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

      {/* MAIN (Nimeongeza width 100% na overflow ya kuficha black space) */}
      <div style={{ flex: 1, marginLeft: 240, width: "calc(100% - 240px)", display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyBetween: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Facility Needs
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
          <div style={{ marginBottom: "1.2rem" }}>
            <h2 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
              color: "#0D1F0F", margin: 0
            }}>Facility Needs</h2>
            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
              Review and respond to facility needs submitted by Medical Officers
            </p>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-list", bg: "#E8F5E9", color: "#1B5E20", num: stats.total, label: "Total Needs" },
              { icon: "fa-inbox", bg: "#E3F2FD", color: "#1565C0", num: stats.received, label: "Received" },
              { icon: "fa-spinner", bg: "#FFF3E0", color: "#E65100", num: stats.inprogress, label: "In Progress" },
              { icon: "fa-check-circle", bg: "#E8F5E9", color: "#1B5E20", num: stats.approved, label: "Approved" },
              { icon: "fa-times-circle", bg: "#FFEBEE", color: "#C62828", num: stats.rejected, label: "Rejected" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.high, label: "High Priority" },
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

          {/* Filters */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            padding: "1rem 1.2rem", marginBottom: "1rem",
            display: "flex", flexWrap: "wrap", gap: "0.8rem", alignItems: "center"
          }}>
            <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
              <i className="fas fa-search" style={{
                position: "absolute", left: 12, top: "50%",
                transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.82rem"
              }}></i>
              <input value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && fetchNeeds()}
                placeholder="Search by title, facility or officer..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                }} />
            </div>
            {[
              {
                val: priorityF, set: setPriorityF, opts: [["", "All Priorities"],
                ["high", "High"], ["medium", "Medium"], ["low", "Low"]]
              },
              {
                val: statusF, set: setStatusF, opts: [["", "All Status"], ["received", "Received"],
                ["inprogress", "In Progress"], ["approved", "Approved"], ["rejected", "Rejected"]]
              },
              {
                val: typeF, set: setTypeF, opts: [["", "All Types"], ["equipment", "Equipment"],
                ["construction", "Construction"], ["medicine", "Medicine"], ["other", "Other"]]
              },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)}
                style={{
                  padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                  fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                  background: "#fff", color: "#3A4F3C"
                }}>
                {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
          </div>

          {/* Table (Nimehakikisha hapa inajaa 100%) */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden", width: "100%" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-tools" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Facility Needs List
              </span>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                {filtered.length} need{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                <div style={{
                  width: 36, height: 36, border: "3px solid #E8EDE8",
                  borderTop: "3px solid #1B5E20", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                }}></div>
                Loading needs...
              </div>
            ) : (
              <div style={{ overflowX: "auto", width: "100%" }}>
                <table style={{ width: "100%", minWidth: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                  <thead>
                    <tr style={{ background: "#F3F6F3" }}>
                      {["#", "Need Title", "Type", "Facility", "Submitted By",
                        "Priority", "Status", "Date", "Actions"].map(h => (
                          <th key={h} style={{
                            padding: "0.75rem 0.9rem", textAlign: "left",
                            fontWeight: 700,
                            color: "#000000", // Imesafishwa kuwa PURE BLACK hapa rfk
                            fontSize: "0.75rem",
                            textTransform: "uppercase", letterSpacing: "0.04em",
                            borderBottom: "2px solid #E0E8E0", whiteSpace: "nowrap"
                          }}>{h}</th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={9} style={{
                        textAlign: "center",
                        padding: "3rem", color: "#6B8070"
                      }}>
                        <i className="fas fa-tools" style={{
                          fontSize: "1.5rem",
                          display: "block", marginBottom: "0.5rem", color: "#D4DDD4"
                        }}></i>
                        No facility needs found.
                      </td></tr>
                    ) : filtered.map((n, i) => (
                      <tr key={n.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                        <td style={{
                          padding: "0.75rem 0.9rem", color: "#000000", // Imesafishwa kuwa PURE BLACK
                          fontSize: "0.75rem"
                        }}>{i + 1}</td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <div style={{ fontWeight: 700, fontSize: "0.8rem", color: "#000000" }}>{n.need_title}</div> {/* Pure Black */}
                          {n.linked_project && (
                            <div style={{ fontSize: "0.65rem", color: "#1B5E20", marginTop: 2 }}>
                              <i className="fas fa-link" style={{ marginRight: 3 }}></i>
                              {n.linked_project?.project_name}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <span style={{
                            background: "#F3F6F3", color: "#000000", // Pure Black kwenye maandishi ya aina
                            fontSize: "0.7rem", padding: "2px 7px", borderRadius: 6,
                            display: "inline-flex", alignItems: "center", gap: 3, fontWeight: 600
                          }}>
                            <i className={`fas ${TYPE_CONFIG[n.need_type]?.icon || "fa-box"}`}
                              style={{ fontSize: "0.65rem" }}></i>
                            {TYPE_CONFIG[n.need_type]?.label || n.need_type}
                          </span>
                        </td>
                        <td style={{
                          padding: "0.75rem 0.9rem", fontSize: "0.75rem",
                          color: "#000000", maxWidth: 150, fontWeight: 500 // Pure Black
                        }}>
                          {n.facility?.facility_name || "—"}
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.75rem", color: "#000000", fontWeight: 500 }}> {/* Pure Black */}
                          {n.submitted_by?.name || "—"}
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <span style={{
                            background: PRIORITY_CONFIG[n.priority]?.bg || "#F3F6F3",
                            color: PRIORITY_CONFIG[n.priority]?.color || "#3A4F3C",
                            fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px",
                            borderRadius: 12, textTransform: "uppercase"
                          }}>
                            {PRIORITY_CONFIG[n.priority]?.label || n.priority}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <span style={{
                            background: STATUS_CONFIG[n.status]?.bg || "#F3F6F3",
                            color: STATUS_CONFIG[n.status]?.color || "#3A4F3C",
                            fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px",
                            borderRadius: 12, textTransform: "uppercase"
                          }}>
                            {STATUS_CONFIG[n.status]?.label || n.status}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.72rem", color: "#000000" }}> {/* Pure Black */}
                          {n.created_at?.substring(0, 10) || "—"}
                        </td>
                        <td style={{ padding: "0.75rem 0.9rem" }}>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button onClick={() => { setSelectedNeed(n); setDetailModal(true); }}
                              style={{
                                background: "#E8F5E9", color: "#1B5E20", border: "none",
                                padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                fontWeight: 600, cursor: "pointer"
                              }}>
                              <i className="fas fa-eye"></i>
                            </button>
                            {n.status !== "approved" && n.status !== "rejected" && (
                              <button onClick={() => openRespond(n)}
                                style={{
                                  background: "#E3F2FD", color: "#1565C0", border: "none",
                                  padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                  fontWeight: 600, cursor: "pointer"
                                }}>
                                <i className="fas fa-reply"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {detailModal && selectedNeed && (
        <div onClick={e => { if (e.target === e.currentTarget) setDetailModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 520,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              padding: "1.2rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.05rem",
                color: "#0D1F0F", margin: 0
              }}>
                <i className="fas fa-tools" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Facility Need Details
              </h3>
              <button onClick={() => setDetailModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
                <span style={{
                  background: PRIORITY_CONFIG[selectedNeed.priority]?.bg,
                  color: PRIORITY_CONFIG[selectedNeed.priority]?.color,
                  fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: 12
                }}>
                  {PRIORITY_CONFIG[selectedNeed.priority]?.label} Priority
                </span>
                <span style={{
                  background: STATUS_CONFIG[selectedNeed.status]?.bg,
                  color: STATUS_CONFIG[selectedNeed.status]?.color,
                  fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: 12
                }}>
                  {STATUS_CONFIG[selectedNeed.status]?.label}
                </span>
              </div>
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                gap: "0.8rem", marginBottom: "1rem"
              }}>
                {[
                  { label: "Need Title", val: selectedNeed.need_title },
                  { label: "Type", val: TYPE_CONFIG[selectedNeed.need_type]?.label || selectedNeed.need_type },
                  { label: "Facility", val: selectedNeed.facility?.facility_name || "—" },
                  { label: "Submitted By", val: selectedNeed.submitted_by?.name || "—" },
                  { label: "Quantity", val: selectedNeed.quantity || "—" },
                  { label: "Date Submitted", val: selectedNeed.created_at?.substring(0, 10) || "—" },
                ].map(item => (
                  <div key={item.label} style={{
                    background: "#F3F6F3",
                    borderRadius: 9, padding: "0.65rem 0.9rem"
                  }}>
                    <div style={{ fontSize: "0.68rem", color: "#6B8070", marginBottom: 2 }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: "0.83rem", fontWeight: 600, color: "#0D1F0F" }}>
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{
                background: "#F3F6F3", borderRadius: 9,
                padding: "0.9rem", marginBottom: "1rem"
              }}>
                <div style={{
                  fontSize: "0.72rem", color: "#6B8070",
                  marginBottom: 5, fontWeight: 600
                }}>Description</div>
                <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>
                  {selectedNeed.description}
                </p>
              </div>
              {selectedNeed.admin_response && (
                <div style={{
                  background: "#E8F5E9", borderLeft: "3px solid #1B5E20",
                  borderRadius: "0 9px 9px 0", padding: "0.9rem"
                }}>
                  <div style={{
                    fontSize: "0.72rem", color: "#1B5E20",
                    fontWeight: 600, marginBottom: 5
                  }}>
                    <i className="fas fa-reply" style={{ marginRight: 4 }}></i>Admin Response
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>
                    {selectedNeed.admin_response}
                  </p>
                </div>
              )}
              {selectedNeed.status !== "approved" && selectedNeed.status !== "rejected" && (
                <button onClick={() => { setDetailModal(false); openRespond(selectedNeed); }}
                  style={{
                    marginTop: "1rem", width: "100%", background: "#1B5E20",
                    color: "#fff", border: "none", padding: "0.7rem", borderRadius: 9,
                    fontWeight: 600, fontSize: "0.88rem", cursor: "pointer",
                    fontFamily: "'DM Sans',sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                  }}>
                  <i className="fas fa-reply"></i> Respond to this Need
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESPOND MODAL */}
      {respondModal && selectedNeed && (
        <div onClick={e => { if (e.target === e.currentTarget) setRespondModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 460,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              padding: "1.2rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.05rem",
                color: "#0D1F0F", margin: 0
              }}>
                <i className="fas fa-reply" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                Respond to Facility Need
              </h3>
              <button onClick={() => setRespondModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              <div style={{
                background: "#F3F6F3", borderRadius: 8,
                padding: "0.75rem", marginBottom: "1rem"
              }}>
                <div style={{ fontSize: "0.7rem", color: "#6B8070", marginBottom: 2, fontWeight: 600 }}>
                  Need: {selectedNeed.need_title}
                </div>
                <div style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                  From: {selectedNeed.submitted_by?.name} — {selectedNeed.facility?.facility_name}
                </div>
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{
                  display: "block", fontSize: "0.76rem", fontWeight: 600,
                  color: "#3A4F3C", marginBottom: 4
                }}>Update Status</label>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                  style={{
                    width: "100%", padding: "0.6rem 0.85rem",
                    border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                    fontFamily: "'DM Sans',sans-serif", outline: "none"
                  }}>
                  <option value="inprogress">In Progress</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{
                  display: "block", fontSize: "0.76rem", fontWeight: 600,
                  color: "#3A4F3C", marginBottom: 4
                }}>
                  Response <span style={{ color: "#C62828" }}>*</span>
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
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                <button onClick={() => setRespondModal(false)}
                  style={{
                    padding: "0.55rem 1rem", border: "1px solid #D4DDD4", background: "#fff",
                    borderRadius: 8, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer",
                    fontFamily: "'DM Sans',sans-serif", color: "#6B8070"
                  }}>Cancel</button>
                <button onClick={submitResponse} disabled={respondLoading}
                  style={{
                    padding: "0.55rem 1.2rem", border: "none", background: "#1B5E20",
                    color: "#fff", borderRadius: 8, fontSize: "0.82rem", fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                    display: "flex", alignItems: "center", gap: 5
                  }}>
                  {respondLoading ? "Submitting..." : "Submit Response"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}