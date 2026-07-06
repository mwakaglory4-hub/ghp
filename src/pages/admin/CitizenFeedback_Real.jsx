import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const CAT_CONFIG = {
  general: { bg: "#E8F5E9", color: "#1B5E20", label: "General" },
  issue: { bg: "#FFEBEE", color: "#C62828", label: "Issue" },
  question: { bg: "#E3F2FD", color: "#1565C0", label: "Question" },
};

const STATUS_CONFIG = {
  pending: { bg: "#FFF3E0", color: "#E65100", label: "Pending" },
  reviewed: { bg: "#E3F2FD", color: "#1565C0", label: "Reviewed" },
  resolved: { bg: "#E8F5E9", color: "#1B5E20", label: "Resolved" },
};

function Stars({ n }) {
  return (
    <span style={{ color: "#F9A825", fontSize: "0.72rem" }}>
      {"★".repeat(n || 0)}{"☆".repeat(5 - (n || 0))}
    </span>
  );
}

export default function CitizenFeedback() {
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
    resolved: 0,
    issues: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState("");
  const [catF, setCatF] = useState("");
  const [ratingF, setRatingF] = useState("");
  const [respondModal, setRespondModal] = useState(false);
  const [selectedFb, setSelectedFb] = useState(null);
  const [response, setResponse] = useState("");
  const [responseStatus, setResponseStatus] = useState("reviewed");
  const [respondLoading, setRespondLoading] = useState(false);
  const [activeNav, setActiveNav] = useState("Citizen Feedback");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ✨ IMEREKEBISHWA: Sasa inasikiliza pia mabadiliko ya "search" ili kuvuta data sahihi
  useEffect(() => {
    fetchFeedbacks();
  }, [statusF, catF, ratingF, search]);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusF) params.status = statusF;
      if (catF) params.category = catF;
      if (ratingF) params.rating = ratingF;
      if (search) params.search = search;

      const res = await api.get("/feedback", { params });
      const fetched = res.data.feedback || [];
      setFeedback(fetched);

      const summaryFromBackend = res.data.summary || {};
      setSummary({
        total: summaryFromBackend.total ?? fetched.length,
        pending: summaryFromBackend.pending ?? fetched.filter(f => f.status === "pending").length,
        reviewed: summaryFromBackend.reviewed ?? fetched.filter(f => f.status === "reviewed").length,
        resolved: summaryFromBackend.resolved ?? fetched.filter(f => f.status === "resolved").length,
        issues: summaryFromBackend.issues ?? fetched.filter(f => f.category === "issue").length,
      });
    } catch (err) {
      console.error("Error fetching feedback:", err);
      setFeedback([]);
      setSummary({ total: 0, pending: 0, reviewed: 0, resolved: 0, issues: 0 });
    } finally {
      setLoading(false);
    }
  };

  const openRespond = (fb) => {
    setSelectedFb(fb);
    setResponse(fb.admin_response || "");
    setResponseStatus("reviewed");
    setRespondModal(true);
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
      await fetchFeedbacks();
      setRespondModal(false);
    } catch (err) {
      alert("Failed to submit response.");
      console.error(err);
    } finally {
      setRespondLoading(false);
    }
  };

  const deleteFeedback = async (id) => {
    if (!window.confirm("Delete this feedback?")) return;
    try {
      await api.delete(`/feedback/${id}`);
      setFeedback(prev => prev.filter(fb => fb.id !== id));
    } catch (err) {
      alert("Failed to delete feedback.");
    }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // ✨ IMEREKEBISHWA UI ULINZI (Optional Chaining): Kuzuia krashi kama baadhi ya data ni null au tupu
  const filtered = feedback.filter(fb => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    const commentMatch = fb.comment?.toLowerCase().includes(searchLower) || false;
    const projectMatch = fb.project?.project_name?.toLowerCase().includes(searchLower) || false;
    const citizenMatch = fb.citizen_name?.toLowerCase().includes(searchLower) || false;
    return commentMatch || projectMatch || citizenMatch;
  });

  const stats = {
    total: summary.total,
    pending: summary.pending,
    reviewed: summary.reviewed,
    resolved: summary.resolved,
    issues: summary.issues,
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
        {
          icon: "fa-comments", label: "Citizen Feedback", path: "/admin/feedback",
          badge: stats.pending
        },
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

      {/* MAIN */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyWontent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Citizen Feedback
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
            }}>Citizen Feedback</h2>
            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
              Review and respond to feedback submitted by citizens
            </p>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-comments", bg: "#E8F5E9", color: "#1B5E20", num: stats.total, label: "Total" },
              { icon: "fa-clock", bg: "#FFF3E0", color: "#E65100", num: stats.pending, label: "Pending" },
              { icon: "fa-eye", bg: "#E3F2FD", color: "#1565C0", num: stats.reviewed, label: "Reviewed" },
              { icon: "fa-check-circle", bg: "#E8F5E9", color: "#1B5E20", num: stats.resolved, label: "Resolved" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: stats.issues, label: "Issues" },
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
                placeholder="Search feedback or project..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                }} />
            </div>
            {[
              {
                val: statusF, set: setStatusF, opts: [["", "All Status"], ["pending", "Pending"],
                ["reviewed", "Reviewed"], ["resolved", "Resolved"]]
              },
              {
                val: catF, set: setCatF, opts: [["", "All Categories"], ["general", "General"],
                ["issue", "Issue"], ["question", "Question"]]
              },
              {
                val: ratingF, set: setRatingF, opts: [["", "All Ratings"], ["5", "⭐ 5 Stars"],
                ["4", "⭐ 4 Stars"], ["3", "⭐ 3 Stars"], ["2", "⭐ 2 Stars"], ["1", "⭐ 1 Star"]]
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

          <p style={{ fontSize: "0.8rem", color: "#6B8070", marginBottom: "1rem" }}>
            Showing <strong style={{ color: "#1B5E20" }}>{filtered.length}</strong> feedback{filtered.length !== 1 ? "s" : ""}
          </p>

          {/* Feedback Grid */}
          {loading ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <div style={{
                width: 36, height: 36, border: "3px solid #E8EDE8",
                borderTop: "3px solid #1B5E20", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
              }}></div>
              Loading feedback...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <i className="fas fa-comments" style={{
                fontSize: "2rem", display: "block",
                marginBottom: "0.7rem", color: "#D4DDD4"
              }}></i>
              No feedback found.
            </div>
          ) : (
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))",
              gap: "1rem"
            }}>
              {filtered.map(fb => (
                <div key={fb.id} style={{
                  background: "#fff", borderRadius: 12,
                  border: "1px solid #E0E8E0", overflow: "hidden"
                }}>
                  <div style={{
                    padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", gap: 8
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F" }}>
                        {fb.citizen_name || "Anonymous"}
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "#6B8070", marginTop: 2 }}>
                        <i className="fas fa-project-diagram" style={{
                          marginRight: 3,
                          color: "#4CAF50", fontSize: "0.65rem"
                        }}></i>
                        {fb.project?.project_name || "General/Unknown Project"}
                      </div>
                      <Stars n={fb.rating} />
                    </div>
                    <div style={{
                      display: "flex", flexDirection: "column",
                      alignItems: "flex-end", gap: 4
                    }}>
                      <span style={{
                        background: CAT_CONFIG[fb.category]?.bg || "#F3F6F3",
                        color: CAT_CONFIG[fb.category]?.color || "#3A4F3C",
                        fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px",
                        borderRadius: 12, textTransform: "uppercase"
                      }}>
                        {CAT_CONFIG[fb.category]?.label || fb.category}
                      </span>
                      <span style={{
                        background: STATUS_CONFIG[fb.status]?.bg || "#F3F6F3",
                        color: STATUS_CONFIG[fb.status]?.color || "#3A4F3C",
                        fontSize: "0.62rem", fontWeight: 600, padding: "2px 8px", borderRadius: 10
                      }}>
                        {STATUS_CONFIG[fb.status]?.label || fb.status}
                      </span>
                    </div>
                  </div>
                  <div style={{ padding: "0.9rem 1.1rem" }}>
                    <p style={{ fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.5, marginBottom: 8 }}>
                      "{fb.comment}"
                    </p>
                    <div style={{ fontSize: "0.65rem", color: "#9E9E9E" }}>
                      <i className="fas fa-clock" style={{ marginRight: 3 }}></i>
                      {fb.created_at?.substring(0, 10) || "—"}
                    </div>
                    {fb.admin_response && (
                      <div style={{
                        background: "#E8F5E9", borderLeft: "3px solid #1B5E20",
                        borderRadius: "0 7px 7px 0", padding: "0.5rem 0.7rem", marginTop: 8
                      }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "#1B5E20", marginBottom: 2 }}>
                          <i className="fas fa-shield-alt" style={{ marginRight: 3 }}></i>Admin Response
                        </div>
                        <div style={{ fontSize: "0.73rem", color: "#3A4F3C", lineHeight: 1.4 }}>
                          {fb.admin_response}
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{
                    padding: "0.7rem 1.1rem", borderTop: "1px solid #F0F4F0",
                    display: "flex", justifyContent: "flex-end", gap: "0.5rem"
                  }}>
                    {fb.status !== "resolved" && (
                      <button onClick={() => openRespond(fb)}
                        style={{
                          background: "#E8F5E9", color: "#1B5E20", border: "none",
                          padding: "0.3rem 0.8rem", borderRadius: 6, fontSize: "0.72rem",
                          fontWeight: 600, cursor: "pointer",
                          display: "inline-flex", alignItems: "center", gap: 4,
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-reply"></i> Respond
                      </button>
                    )}
                    <button onClick={() => deleteFeedback(fb.id)}
                      style={{
                        background: "#FFEBEE", color: "#C62828", border: "none",
                        padding: "0.3rem 0.8rem", borderRadius: 6, fontSize: "0.72rem",
                        fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif"
                      }}>
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              ))}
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
                Respond to Feedback
              </h3>
              <button onClick={() => setRespondModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              <div style={{
                background: "#F3F6F3", borderRadius: 8, padding: "0.75rem",
                marginBottom: "1rem"
              }}>
                <div style={{ fontSize: "0.7rem", color: "#6B8070", marginBottom: 3, fontWeight: 600 }}>
                  From: {selectedFb?.citizen_name || "Anonymous"}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#3A4F3C", lineHeight: 1.45 }}>
                  "{selectedFb?.comment}"
                </div>
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{
                  display: "block", fontSize: "0.76rem", fontWeight: 600,
                  color: "#3A4F3C", marginBottom: 4
                }}>Update Status</label>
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
                  rows={4} placeholder="Write your official response here..."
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
                  border: "1.5px solid #D4DDD4", background: "#ff0101",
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
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}