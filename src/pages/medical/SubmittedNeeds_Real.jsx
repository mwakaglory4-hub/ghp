import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const PRIORITY_CONFIG = {
  high: { bg: "#FFEBEE", color: "#C62828", label: "High" },
  medium: { bg: "#FFF3E0", color: "#E65100", label: "Medium" },
  low: { bg: "#E8F5E9", color: "#1B5E20", label: "Low" },
};

const STATUS_CONFIG = {
  received: { bg: "#E3F2FD", color: "#1565C0", label: "Received", icon: "fa-inbox" },
  inprogress: { bg: "#FFF3E0", color: "#E65100", label: "In Progress", icon: "fa-spinner" },
  approved: { bg: "#E8F5E9", color: "#1B5E20", label: "Approved", icon: "fa-check-circle" },
  rejected: { bg: "#FFEBEE", color: "#C62828", label: "Rejected", icon: "fa-times-circle" },
};

const TYPE_CONFIG = {
  equipment: { icon: "fa-tools", label: "Equipment" },
  construction: { icon: "fa-hard-hat", label: "Construction" },
  medicine: { icon: "fa-pills", label: "Medicine" },
  other: { icon: "fa-box", label: "Other" },
};

export default function MySubmittedNeeds() {
  const navigate = useNavigate();
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusF, setStatusF] = useState("");
  const [priorityF, setPriorityF] = useState("");
  const [detailModal, setDetailModal] = useState(false);
  const [submitModal, setSubmitModal] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [activeNav, setActiveNav] = useState("My Submitted Needs");
  const [form, setForm] = useState({ title: "", type: "", description: "", quantity: "", priority: "" });

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchNeeds(); }, [statusF, priorityF]);

  const fetchNeeds = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusF) params.status = statusF;
      if (priorityF) params.priority = priorityF;
      const res = await api.get("/facility-needs", { params });
      setNeeds(res.data.needs || []);
    } catch (err) {
      console.error("Error fetching needs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!form.title.trim()) { setSubmitError("Please enter the need title."); return; }
    if (!form.type) { setSubmitError("Please select a need type."); return; }
    if (!form.description.trim()) { setSubmitError("Please add a description."); return; }
    if (!form.priority) { setSubmitError("Please select a priority level."); return; }

    setSubmitLoading(true);
    try {
      await api.post("/facility-needs", {
        need_title: form.title,
        need_type: form.type,
        description: form.description,
        quantity: form.quantity || null,
        priority: form.priority,
      });
      setSubmitted(true);
      fetchNeeds();
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Failed to submit. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const closeSubmitModal = () => {
    setSubmitModal(false);
    setSubmitted(false);
    setSubmitError("");
    setForm({ title: "", type: "", description: "", quantity: "", priority: "" });
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const stats = {
    total: needs.length,
    received: needs.filter(n => n.status === "received").length,
    inprogress: needs.filter(n => n.status === "inprogress").length,
    approved: needs.filter(n => n.status === "approved").length,
    rejected: needs.filter(n => n.status === "rejected").length,
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/medical/dashboard" }] },
    {
      section: "My Facility", items: [
        { icon: "fa-project-diagram", label: "Facility Projects", path: "/medical/projects" },
        { icon: "fa-tools", label: "Submit Facility Need", path: "/medical/needs/submit" },
        {
          icon: "fa-list-alt", label: "My Submitted Needs", path: "/medical/needs",
          badge: stats.received
        },
      ]
    },
    {
      section: "Other", items: [
        { icon: "fa-bell", label: "Notifications", path: "/medical/notifications", badge: 2 },
        { icon: "fa-user", label: "My Profile", path: "/medical/profile" },
      ]
    },
  ];

  const inputStyle = {
    width: "100%", padding: "0.62rem 0.9rem",
    border: "1.5px solid #D4DDD4", borderRadius: 8,
    fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
    outline: "none", boxSizing: "border-box", color: "#0D1F0F",
  };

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
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            My Submitted Needs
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

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
                color: "#0D1F0F", margin: 0
              }}>My Submitted Needs</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Track status of your facility needs submitted to admin
              </p>
            </div>
            <button onClick={() => setSubmitModal(true)}
              style={{
                background: "#6A1B9A", color: "#fff", border: "none",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-plus-circle"></i> Submit New Need
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-list", bg: "#F3E5F5", color: "#6A1B9A", num: stats.total, label: "Total Submitted" },
              { icon: "fa-inbox", bg: "#E3F2FD", color: "#1565C0", num: stats.received, label: "Received" },
              { icon: "fa-spinner", bg: "#FFF3E0", color: "#E65100", num: stats.inprogress, label: "In Progress" },
              { icon: "fa-check-circle", bg: "#E8F5E9", color: "#1B5E20", num: stats.approved, label: "Approved" },
              { icon: "fa-times-circle", bg: "#FFEBEE", color: "#C62828", num: stats.rejected, label: "Rejected" },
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
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#3A4F3C" }}>
              <i className="fas fa-filter" style={{ marginRight: 5, color: "#6A1B9A" }}></i>Filter:
            </span>
            <select value={statusF} onChange={e => setStatusF(e.target.value)}
              style={{
                padding: "0.5rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                background: "#fff", color: "#3A4F3C"
              }}>
              <option value="">All Status</option>
              <option value="received">Received</option>
              <option value="inprogress">In Progress</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select value={priorityF} onChange={e => setPriorityF(e.target.value)}
              style={{
                padding: "0.5rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                background: "#fff", color: "#3A4F3C"
              }}>
              <option value="">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button onClick={() => { setStatusF(""); setPriorityF(""); }}
              style={{
                padding: "0.5rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", background: "#fff",
                color: "#6B8070", cursor: "pointer", display: "flex", alignItems: "center", gap: 4
              }}>
              <i className="fas fa-times"></i> Clear
            </button>
          </div>

          {/* Needs Cards */}
          {loading ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <div style={{
                width: 36, height: 36, border: "3px solid #E8EDE8",
                borderTop: "3px solid #6A1B9A", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
              }}></div>
              Loading your submitted needs...
            </div>
          ) : needs.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <i className="fas fa-tools" style={{
                fontSize: "2rem", display: "block",
                marginBottom: "0.7rem", color: "#D4DDD4"
              }}></i>
              No submitted needs found.
              <div style={{ marginTop: "0.8rem" }}>
                <button onClick={() => setSubmitModal(true)}
                  style={{
                    background: "#6A1B9A", color: "#fff", border: "none",
                    padding: "0.5rem 1.2rem", borderRadius: 7, cursor: "pointer",
                    fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem", fontWeight: 600
                  }}>
                  Submit Your First Need
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {needs.map(n => (
                <div key={n.id} style={{
                  background: "#fff", borderRadius: 12,
                  border: n.status === "rejected" ? "1px solid #FFCDD2" :
                    n.status === "approved" ? "1px solid #A5D6A7" : "1px solid #E0E8E0",
                  overflow: "hidden"
                }}>
                  <div style={{
                    padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", gap: 8
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <span style={{
                          background: PRIORITY_CONFIG[n.priority]?.bg,
                          color: PRIORITY_CONFIG[n.priority]?.color,
                          fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px",
                          borderRadius: 12, textTransform: "uppercase"
                        }}>
                          {PRIORITY_CONFIG[n.priority]?.label} Priority
                        </span>
                        <span style={{
                          background: "#F3F6F3", color: "#3A4F3C",
                          fontSize: "0.65rem", padding: "2px 7px", borderRadius: 6,
                          display: "inline-flex", alignItems: "center", gap: 3
                        }}>
                          <i className={`fas ${TYPE_CONFIG[n.need_type]?.icon || "fa-box"}`}
                            style={{ fontSize: "0.6rem" }}></i>
                          {TYPE_CONFIG[n.need_type]?.label || n.need_type}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0D1F0F" }}>
                        {n.need_title}
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "#9E9E9E", marginTop: 3 }}>
                        <i className="fas fa-calendar" style={{ marginRight: 3 }}></i>
                        {n.created_at?.substring(0, 10) || "—"}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                      <span style={{
                        background: STATUS_CONFIG[n.status]?.bg,
                        color: STATUS_CONFIG[n.status]?.color,
                        fontSize: "0.68rem", fontWeight: 700, padding: "3px 10px", borderRadius: 12,
                        display: "inline-flex", alignItems: "center", gap: 4
                      }}>
                        <i className={`fas ${STATUS_CONFIG[n.status]?.icon}`} style={{ fontSize: "0.62rem" }}></i>
                        {STATUS_CONFIG[n.status]?.label}
                      </span>
                      <button onClick={() => { setSelectedNeed(n); setDetailModal(true); }}
                        style={{
                          background: "#F3E5F5", color: "#6A1B9A", border: "none",
                          padding: "0.3rem 0.8rem", borderRadius: 6, fontSize: "0.72rem",
                          fontWeight: 600, cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 4,
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-eye"></i> View
                      </button>
                    </div>
                  </div>
                  <div style={{ padding: "0.9rem 1.2rem" }}>
                    <p style={{
                      fontSize: "0.78rem", color: "#6B8070", lineHeight: 1.5,
                      margin: "0 0 8px",
                      display: "-webkit-box", WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical", overflow: "hidden"
                    }}>
                      {n.description}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      {n.quantity && (
                        <span style={{
                          fontSize: "0.7rem", color: "#6B8070",
                          display: "flex", alignItems: "center", gap: 4
                        }}>
                          <i className="fas fa-cubes" style={{ color: "#6A1B9A", fontSize: "0.65rem" }}></i>
                          Qty: {n.quantity}
                        </span>
                      )}
                      {n.linked_project && (
                        <span style={{
                          fontSize: "0.7rem", color: "#1B5E20",
                          display: "flex", alignItems: "center", gap: 4
                        }}>
                          <i className="fas fa-link" style={{ fontSize: "0.65rem" }}></i>
                          Linked project
                        </span>
                      )}
                    </div>
                    {n.admin_response && (
                      <div style={{
                        background: n.status === "approved" ? "#E8F5E9" : "#FFEBEE",
                        borderLeft: `3px solid ${n.status === "approved" ? "#1B5E20" : "#C62828"}`,
                        borderRadius: "0 7px 7px 0", padding: "0.6rem 0.8rem", marginTop: "0.8rem"
                      }}>
                        <div style={{
                          fontSize: "0.68rem", fontWeight: 700,
                          color: n.status === "approved" ? "#1B5E20" : "#C62828", marginBottom: 3
                        }}>
                          <i className="fas fa-reply" style={{ marginRight: 3 }}></i>Admin Response
                        </div>
                        <div style={{
                          fontSize: "0.75rem",
                          color: n.status === "approved" ? "#3A4F3C" : "#C62828",
                          lineHeight: 1.45
                        }}>{n.admin_response}</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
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
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 500,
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
                <i className="fas fa-tools" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                Need Details
              </h3>
              <button onClick={() => setDetailModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: "1rem", flexWrap: "wrap" }}>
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
                <div style={{ fontSize: "0.7rem", color: "#6B8070", marginBottom: 4, fontWeight: 600 }}>
                  Description
                </div>
                <p style={{ fontSize: "0.82rem", color: "#3A4F3C", lineHeight: 1.55, margin: 0 }}>
                  {selectedNeed.description}
                </p>
              </div>
              {selectedNeed.admin_response && (
                <div style={{
                  background: selectedNeed.status === "approved" ? "#E8F5E9" : "#FFEBEE",
                  borderLeft: `3px solid ${selectedNeed.status === "approved" ? "#1B5E20" : "#C62828"}`,
                  borderRadius: "0 9px 9px 0", padding: "0.9rem"
                }}>
                  <div style={{
                    fontSize: "0.7rem", fontWeight: 700,
                    color: selectedNeed.status === "approved" ? "#1B5E20" : "#C62828", marginBottom: 5
                  }}>
                    <i className="fas fa-reply" style={{ marginRight: 4 }}></i>Admin Response
                  </div>
                  <p style={{
                    fontSize: "0.82rem",
                    color: selectedNeed.status === "approved" ? "#3A4F3C" : "#C62828",
                    lineHeight: 1.55, margin: 0
                  }}>{selectedNeed.admin_response}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBMIT NEW NEED MODAL */}
      {submitModal && (
        <div onClick={e => { if (e.target === e.currentTarget) closeSubmitModal(); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480,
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
                <i className="fas fa-plus-circle" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                Submit Facility Need
              </h3>
              <button onClick={closeSubmitModal}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              {submitted ? (
                <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.8rem" }}>✅</div>
                  <h4 style={{ color: "#1B5E20", marginBottom: "0.4rem" }}>
                    Need Submitted Successfully!
                  </h4>
                  <p style={{ color: "#6B8070", fontSize: "0.83rem", marginBottom: "0.4rem" }}>
                    Your facility need has been submitted to Admin for review.
                  </p>
                  <p style={{ color: "#6B8070", fontSize: "0.78rem" }}>
                    📱 SMS confirmation sent to your phone.
                  </p>
                  <button onClick={closeSubmitModal}
                    style={{
                      background: "#6A1B9A", color: "#fff", border: "none",
                      padding: "0.55rem 1.4rem", borderRadius: 8, fontWeight: 600,
                      cursor: "pointer", marginTop: "1rem",
                      fontFamily: "'DM Sans',sans-serif"
                    }}>Close</button>
                </div>
              ) : (
                <>
                  {submitError && (
                    <div style={{
                      background: "#FFEBEE", border: "1px solid #FFCDD2",
                      borderLeft: "4px solid #C62828", borderRadius: 8,
                      padding: "0.65rem 0.9rem", marginBottom: "1rem",
                      fontSize: "0.82rem", color: "#C62828"
                    }}>
                      {submitError}
                    </div>
                  )}
                  {[
                    {
                      label: "Need Title", required: true, content:
                        <input value={form.title}
                          onChange={e => setForm({ ...form, title: e.target.value })}
                          placeholder="e.g. Procurement of Dialysis Machine"
                          style={inputStyle} />
                    },
                    {
                      label: "Need Type", required: true, content:
                        <select value={form.type}
                          onChange={e => setForm({ ...form, type: e.target.value })}
                          style={inputStyle}>
                          <option value="">-- Select Type --</option>
                          <option value="equipment">Medical Equipment</option>
                          <option value="construction">Construction / Renovation</option>
                          <option value="medicine">Medicine & Pharmaceuticals</option>
                          <option value="other">Other</option>
                        </select>
                    },
                    {
                      label: "Description", required: true, content:
                        <textarea value={form.description}
                          onChange={e => setForm({ ...form, description: e.target.value })}
                          rows={3} placeholder="Describe the need in detail..."
                          style={{ ...inputStyle, resize: "vertical" }} />
                    },
                    {
                      label: "Quantity Needed", required: false, content:
                        <input value={form.quantity}
                          onChange={e => setForm({ ...form, quantity: e.target.value })}
                          placeholder="e.g. 2 units, 500 bottles"
                          style={inputStyle} />
                    },
                  ].map(f => (
                    <div key={f.label} style={{ marginBottom: "1rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 4
                      }}>
                        {f.label}
                        {f.required && <span style={{ color: "#C62828" }}> *</span>}
                        {!f.required && <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>}
                      </label>
                      {f.content}
                    </div>
                  ))}

                  {/* Priority */}
                  <div style={{ marginBottom: "1.2rem" }}>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>
                      Priority Level <span style={{ color: "#C62828" }}>*</span>
                    </label>
                    <div style={{ display: "flex", gap: "0.6rem" }}>
                      {[
                        { key: "high", label: "🔴 High", bg: "#FFEBEE", color: "#C62828", border: "#C62828" },
                        { key: "medium", label: "🟡 Medium", bg: "#FFF3E0", color: "#E65100", border: "#E65100" },
                        { key: "low", label: "🟢 Low", bg: "#E8F5E9", color: "#1B5E20", border: "#1B5E20" },
                      ].map(p => (
                        <button key={p.key} onClick={() => setForm({ ...form, priority: p.key })}
                          style={{
                            flex: 1, padding: "0.5rem", borderRadius: 8, cursor: "pointer",
                            fontFamily: "'DM Sans',sans-serif", fontSize: "0.75rem", fontWeight: 600,
                            border: form.priority === p.key ? `1.5px solid ${p.border}` : "1.5px solid #E8EDE8",
                            background: form.priority === p.key ? p.bg : "#fff",
                            color: form.priority === p.key ? p.color : "#6B8070"
                          }}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.7rem" }}>
                    <button onClick={closeSubmitModal}
                      style={{
                        padding: "0.5rem 1.1rem", borderRadius: 7,
                        border: "1.5px solid #D4DDD4", background: "#fff",
                        cursor: "pointer", fontSize: "0.83rem",
                        fontFamily: "'DM Sans',sans-serif"
                      }}>Cancel</button>
                    <button onClick={handleSubmit} disabled={submitLoading}
                      style={{
                        padding: "0.5rem 1.2rem", borderRadius: 7, background: "#6A1B9A",
                        color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                        fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                        display: "flex", alignItems: "center", gap: 5
                      }}>
                      {submitLoading ? "Submitting..." :
                        <><i className="fas fa-paper-plane"></i>Submit Need</>}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}