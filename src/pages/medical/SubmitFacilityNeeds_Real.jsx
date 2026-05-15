import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const NEED_TYPES = [
  { value: "equipment", label: "Medical Equipment", icon: "fa-tools", desc: "Ventilators, monitors, surgical tools" },
  { value: "construction", label: "Construction/Renovation", icon: "fa-hard-hat", desc: "Building works, repairs, renovations" },
  { value: "medicine", label: "Medicine & Pharmaceuticals", icon: "fa-pills", desc: "Drugs, vaccines, medical supplies" },
  { value: "other", label: "Other", icon: "fa-box", desc: "Any other facility need" },
];

export default function SubmitFacilityNeed() {
  const navigate = useNavigate();
  const [facility, setFacility] = useState(null);
  const [recentNeeds, setRecentNeeds] = useState([]);
  const [form, setForm] = useState({ title: "", type: "", description: "", quantity: "", priority: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeNav, setActiveNav] = useState("Submit Facility Need");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [facilityRes, needsRes] = await Promise.all([
        user.facility_id ? api.get(`/facilities/${user.facility_id}`) : Promise.resolve(null),
        api.get("/facility-needs"),
      ]);
      if (facilityRes) setFacility(facilityRes.data.facility);
      setRecentNeeds((needsRes.data.needs || []).slice(0, 3));
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async () => {
    setError("");
    if (!form.title.trim()) { setError("Please enter the need title."); return; }
    if (!form.type) { setError("Please select a need type."); return; }
    if (!form.description.trim()) { setError("Please add a description."); return; }
    if (!form.priority) { setError("Please select a priority level."); return; }

    setLoading(true);
    try {
      await api.post("/facility-needs", {
        need_title: form.title,
        need_type: form.type,
        description: form.description,
        quantity: form.quantity || null,
        priority: form.priority,
      });
      setSubmitted(true);
      fetchData(); // Refresh recent needs
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to submit. Please try again.");
      }
      console.error("Error submitting need:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ title: "", type: "", description: "", quantity: "", priority: "" });
    setSubmitted(false);
    setError("");
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const STATUS_CONFIG = {
    received: { bg: "#E3F2FD", color: "#1565C0", label: "Received" },
    inprogress: { bg: "#FFF3E0", color: "#E65100", label: "In Progress" },
    approved: { bg: "#E8F5E9", color: "#1B5E20", label: "Approved" },
    rejected: { bg: "#FFEBEE", color: "#C62828", label: "Rejected" },
  };

  const PRIORITY_CONFIG = {
    high: { bg: "#FFEBEE", color: "#C62828", label: "High" },
    medium: { bg: "#FFF3E0", color: "#E65100", label: "Medium" },
    low: { bg: "#E8F5E9", color: "#1B5E20", label: "Low" },
  };

  const inputStyle = {
    width: "100%", padding: "0.62rem 0.9rem",
    border: "1.5px solid #D4DDD4", borderRadius: 8,
    fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
    outline: "none", boxSizing: "border-box", color: "#0D1F0F",
    transition: "border-color 0.2s",
  };

  const NAVITEMS = [
    { section: "Main", items: [{ icon: "fa-tachometer-alt", label: "Dashboard", path: "/medical/dashboard" }] },
    {
      section: "My Facility", items: [
        { icon: "fa-project-diagram", label: "Facility Projects", path: "/medical/projects" },
        { icon: "fa-tools", label: "Submit Facility Need", path: "/medical/needs/submit" },
        { icon: "fa-list-alt", label: "My Submitted Needs", path: "/medical/needs" },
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
            Submit Facility Need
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
          <div style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem",
            color: "#6B8070", marginBottom: "1.2rem"
          }}>
            <span onClick={() => navigate("/medical/dashboard")}
              style={{ color: "#6A1B9A", cursor: "pointer", fontWeight: 500 }}>Dashboard</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span>Submit Facility Need</span>
          </div>

          <div style={{ marginBottom: "1.2rem" }}>
            <h2 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
              color: "#0D1F0F", margin: 0
            }}>Submit Facility Need</h2>
            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
              Submit a request for equipment, construction, medicine or other facility needs
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.2rem" }}>

            {/* FORM */}
            <div>
              {submitted ? (
                <div style={{
                  background: "linear-gradient(135deg,#4A148C,#6A1B9A)",
                  borderRadius: 14, padding: "2.5rem 2rem", textAlign: "center"
                }}>
                  <div style={{
                    width: 70, height: 70, background: "#F9A825", borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 1.2rem", fontSize: "1.8rem", color: "#4A148C"
                  }}>
                    <i className="fas fa-check"></i>
                  </div>
                  <h3 style={{
                    color: "#fff", fontFamily: "'Playfair Display',serif",
                    fontSize: "1.2rem", marginBottom: "0.5rem"
                  }}>Need Submitted Successfully!</h3>
                  <p style={{
                    color: "rgba(255,255,255,0.65)", fontSize: "0.85rem",
                    marginBottom: "0.4rem"
                  }}>
                    Your facility need has been submitted to Admin for review.
                  </p>
                  <p style={{
                    color: "rgba(255,255,255,0.5)", fontSize: "0.78rem",
                    marginBottom: "1.5rem"
                  }}>
                    📱 SMS confirmation sent to your phone.
                  </p>
                  <div style={{ display: "flex", gap: "0.8rem", justifyContent: "center" }}>
                    <button onClick={handleReset}
                      style={{
                        background: "rgba(255,255,255,0.1)",
                        border: "1px solid rgba(255,255,255,0.2)", color: "#fff",
                        padding: "0.55rem 1.2rem", borderRadius: 8, fontWeight: 600,
                        cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem"
                      }}>
                      <i className="fas fa-plus" style={{ marginRight: 5 }}></i>Submit Another
                    </button>
                    <button onClick={() => navigate("/medical/needs")}
                      style={{
                        background: "#F9A825", border: "none", color: "#4A148C",
                        padding: "0.55rem 1.2rem", borderRadius: 8, fontWeight: 700,
                        cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem"
                      }}>
                      <i className="fas fa-list" style={{ marginRight: 5 }}></i>View My Needs
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  background: "#fff", borderRadius: 14,
                  border: "1px solid #E0E8E0", overflow: "hidden"
                }}>
                  <div style={{
                    padding: "1.1rem 1.4rem", borderBottom: "1px solid #F0F4F0",
                    display: "flex", alignItems: "center", gap: 10
                  }}>
                    <div style={{
                      width: 38, height: 38, background: "#F3E5F5", borderRadius: 9,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#6A1B9A", fontSize: "1rem"
                    }}>
                      <i className="fas fa-tools"></i>
                    </div>
                    <div>
                      <div style={{
                        fontFamily: "'Playfair Display',serif",
                        fontSize: "1rem", color: "#0D1F0F"
                      }}>Facility Need Form</div>
                      <div style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                        Fields marked * are required
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: "1.4rem" }}>

                    {/* Error */}
                    {error && (
                      <div style={{
                        background: "#FFEBEE", border: "1px solid #FFCDD2",
                        borderLeft: "4px solid #C62828", borderRadius: 8,
                        padding: "0.7rem 0.9rem", marginBottom: "1rem",
                        fontSize: "0.82rem", color: "#C62828",
                        display: "flex", alignItems: "center", gap: 6
                      }}>
                        <i className="fas fa-exclamation-circle"></i>{error}
                      </div>
                    )}

                    {/* Facility (readonly) */}
                    <div style={{ marginBottom: "1.2rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 4
                      }}>Your Facility</label>
                      <input value={facility?.facility_name || "Loading..."} readOnly
                        style={{ ...inputStyle, background: "#F3F6F3", color: "#6B8070" }} />
                    </div>

                    {/* Need Title */}
                    <div style={{ marginBottom: "1.2rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 4
                      }}>
                        Need Title <span style={{ color: "#C62828" }}>*</span>
                      </label>
                      <input value={form.title} onChange={e => update("title", e.target.value)}
                        placeholder="e.g. Procurement of Dialysis Machine"
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = "#6A1B9A"}
                        onBlur={e => e.target.style.borderColor = "#D4DDD4"} />
                    </div>

                    {/* Need Type */}
                    <div style={{ marginBottom: "1.2rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 8
                      }}>
                        Need Type <span style={{ color: "#C62828" }}>*</span>
                      </label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
                        {NEED_TYPES.map(t => (
                          <button key={t.value} onClick={() => update("type", t.value)}
                            style={{
                              padding: "0.8rem", borderRadius: 9, cursor: "pointer",
                              fontFamily: "'DM Sans',sans-serif", textAlign: "left",
                              border: form.type === t.value ? "2px solid #6A1B9A" : "1.5px solid #E8EDE8",
                              background: form.type === t.value ? "#F3E5F5" : "#F9FBF9"
                            }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                              <i className={`fas ${t.icon}`} style={{
                                color: form.type === t.value ? "#6A1B9A" : "#9E9E9E", fontSize: "0.9rem"
                              }}></i>
                              <span style={{
                                fontSize: "0.8rem", fontWeight: 600,
                                color: form.type === t.value ? "#6A1B9A" : "#0D1F0F"
                              }}>{t.label}</span>
                            </div>
                            <div style={{ fontSize: "0.68rem", color: "#9E9E9E", lineHeight: 1.3 }}>
                              {t.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div style={{ marginBottom: "1.2rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 4
                      }}>
                        Description <span style={{ color: "#C62828" }}>*</span>
                      </label>
                      <textarea value={form.description}
                        onChange={e => update("description", e.target.value.substring(0, 500))}
                        rows={4} placeholder="Describe the need in detail..."
                        style={{ ...inputStyle, resize: "vertical", minHeight: 100 }}
                        onFocus={e => e.target.style.borderColor = "#6A1B9A"}
                        onBlur={e => e.target.style.borderColor = "#D4DDD4"} />
                      <div style={{
                        fontSize: "0.67rem", color: "#9E9E9E",
                        textAlign: "right", marginTop: 2
                      }}>
                        {form.description.length} / 500
                      </div>
                    </div>

                    {/* Quantity */}
                    <div style={{ marginBottom: "1.2rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 4
                      }}>
                        Quantity Needed
                        <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>
                      </label>
                      <input value={form.quantity} onChange={e => update("quantity", e.target.value)}
                        placeholder="e.g. 2 units, 500 bottles, 1 service"
                        style={inputStyle}
                        onFocus={e => e.target.style.borderColor = "#6A1B9A"}
                        onBlur={e => e.target.style.borderColor = "#D4DDD4"} />
                    </div>

                    {/* Priority */}
                    <div style={{ marginBottom: "1.4rem" }}>
                      <label style={{
                        display: "block", fontSize: "0.76rem", fontWeight: 600,
                        color: "#3A4F3C", marginBottom: 8
                      }}>
                        Priority Level <span style={{ color: "#C62828" }}>*</span>
                      </label>
                      <div style={{ display: "flex", gap: "0.7rem" }}>
                        {[
                          { key: "high", label: "🔴 High", desc: "Urgent — affects patient care", bg: "#FFEBEE", color: "#C62828", border: "#C62828" },
                          { key: "medium", label: "🟡 Medium", desc: "Important but not urgent", bg: "#FFF3E0", color: "#E65100", border: "#E65100" },
                          { key: "low", label: "🟢 Low", desc: "Can wait for next cycle", bg: "#E8F5E9", color: "#1B5E20", border: "#1B5E20" },
                        ].map(p => (
                          <button key={p.key} onClick={() => update("priority", p.key)}
                            style={{
                              flex: 1, padding: "0.75rem 0.5rem", borderRadius: 9,
                              cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "center",
                              border: form.priority === p.key ? `2px solid ${p.border}` : "1.5px solid #E8EDE8",
                              background: form.priority === p.key ? p.bg : "#F9FBF9"
                            }}>
                            <div style={{
                              fontSize: "0.82rem", fontWeight: 700,
                              color: form.priority === p.key ? p.color : "#0D1F0F", marginBottom: 3
                            }}>
                              {p.label}
                            </div>
                            <div style={{ fontSize: "0.65rem", color: "#9E9E9E", lineHeight: 1.3 }}>
                              {p.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Buttons */}
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "center", flexWrap: "wrap", gap: "0.7rem"
                    }}>
                      <button onClick={handleReset}
                        style={{
                          background: "#fff", border: "1.5px solid #D4DDD4", color: "#6B8070",
                          padding: "0.55rem 1.1rem", borderRadius: 8, fontSize: "0.83rem",
                          fontWeight: 600, cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 5,
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-redo"></i> Reset
                      </button>
                      <button onClick={handleSubmit} disabled={loading}
                        style={{
                          background: loading ? "#CE93D8" : "#6A1B9A", color: "#fff",
                          border: "none", padding: "0.6rem 1.5rem", borderRadius: 8,
                          fontSize: "0.88rem", fontWeight: 700,
                          cursor: loading ? "not-allowed" : "pointer",
                          display: "flex", alignItems: "center", gap: 6,
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                        {loading ? (
                          <><div style={{
                            width: 16, height: 16,
                            border: "2px solid rgba(255,255,255,0.4)",
                            borderTop: "2px solid #fff", borderRadius: "50%",
                            animation: "spin 0.8s linear infinite"
                          }}></div>Submitting...</>
                        ) : (
                          <><i className="fas fa-paper-plane"></i> Submit Need</>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

              {/* Guidelines */}
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid #E0E8E0", overflow: "hidden"
              }}>
                <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-info-circle" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                    Submission Guidelines
                  </span>
                </div>
                <div style={{ padding: "1rem 1.1rem" }}>
                  {[
                    "Be specific about what you need and why",
                    "Include quantity and specifications where possible",
                    "Choose the correct priority level",
                    "Admin will review within 3-5 working days",
                    "You will receive SMS when status changes",
                  ].map((g, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "flex-start", gap: 8,
                      marginBottom: 8, fontSize: "0.78rem", color: "#3A4F3C"
                    }}>
                      <i className="fas fa-check" style={{ color: "#1B5E20", marginTop: 2, flexShrink: 0 }}></i>
                      <span>{g}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Needs */}
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid #E0E8E0", overflow: "hidden"
              }}>
                <div style={{
                  padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0",
                  display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                    <i className="fas fa-history" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                    Recent Submissions
                  </span>
                  <span onClick={() => navigate("/medical/needs")}
                    style={{ fontSize: "0.72rem", color: "#6A1B9A", cursor: "pointer", fontWeight: 600 }}>
                    View All →
                  </span>
                </div>
                <div style={{ padding: "0.8rem 1.1rem" }}>
                  {recentNeeds.length === 0 ? (
                    <div style={{
                      textAlign: "center", padding: "1rem", color: "#9E9E9E",
                      fontSize: "0.78rem"
                    }}>No recent submissions</div>
                  ) : recentNeeds.map(n => (
                    <div key={n.id} style={{
                      padding: "0.65rem 0",
                      borderBottom: "1px solid #F3F6F3",
                      display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}>
                      <div>
                        <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>
                          {n.need_title}
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "#9E9E9E", marginTop: 1 }}>
                          {n.created_at?.substring(0, 10) || "—"}
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
                        <span style={{
                          background: "#E3F2FD", color: "#1565C0",
                          fontSize: "0.6rem", fontWeight: 700, padding: "1px 6px", borderRadius: 8
                        }}>
                          {n.status}
                        </span>
                        <span style={{
                          background: "#FFEBEE", color: "#C62828",
                          fontSize: "0.6rem", fontWeight: 600, padding: "1px 6px", borderRadius: 8
                        }}>
                          {n.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid #E0E8E0", padding: "1rem 1.1rem"
              }}>
                <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: "0.8rem" }}>
                  <i className="fas fa-link" style={{ marginRight: 5, color: "#6A1B9A" }}></i>
                  Quick Links
                </div>
                {[
                  { label: "My Submitted Needs", icon: "fa-list-alt", path: "/medical/needs" },
                  { label: "Facility Projects", icon: "fa-project-diagram", path: "/medical/projects" },
                  { label: "Go to Dashboard", icon: "fa-tachometer-alt", path: "/medical/dashboard" },
                ].map(l => (
                  <button key={l.label} onClick={() => navigate(l.path)}
                    style={{
                      display: "flex", alignItems: "center", gap: 7, width: "100%",
                      padding: "0.5rem 0.7rem", background: "#F3F6F3", border: "none",
                      borderRadius: 8, cursor: "pointer", fontSize: "0.78rem",
                      color: "#3A4F3C", fontFamily: "'DM Sans',sans-serif",
                      marginBottom: 6, textAlign: "left"
                    }}>
                    <i className={`fas ${l.icon}`} style={{
                      color: "#6A1B9A",
                      width: 14, fontSize: "0.8rem"
                    }}></i>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}