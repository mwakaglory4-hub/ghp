import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

function fmt(n) {
  if (!n) return "TSh 0";
  if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
  return `TSh ${n.toLocaleString()}`;
}

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

export default function UpdateProgress() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [progress, setProgress] = useState(0);
  const [budgetUsed, setBudgetUsed] = useState("");
  const [desc, setDesc] = useState("");
  const [challenges, setChallenges] = useState("");
  const [updateDate, setUpdateDate] = useState(new Date().toISOString().split("T")[0]);
  const [photo, setPhoto] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeNav, setActiveNav] = useState("Update Progress");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await api.get("/projects");
      const active = (res.data.projects || []).filter(p =>
        p.status !== "completed"
      );
      setProjects(active);
      if (active.length > 0) {
        setSelectedId(active[0].id);
        setSelectedProject(active[0]);
        setProgress(active[0].progress || 0);
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleProjectChange = (id) => {
    const p = projects.find(p => p.id === parseInt(id));
    if (p) {
      setSelectedId(parseInt(id));
      setSelectedProject(p);
      setProgress(p.progress || 0);
      setBudgetUsed("");
      setDesc("");
      setChallenges("");
      setPhoto(null);
      setSubmitted(false);
      setError("");
    }
  };

  const handleSubmit = async () => {
    setError("");
    if (!desc.trim()) { setError("Please add a description of work done."); return; }
    if (progress < (selectedProject?.progress || 0)) {
      setError(`Progress cannot be less than current progress (${selectedProject?.progress}%).`);
      return;
    }
    if (!updateDate) { setError("Please select an update date."); return; }

    setLoading(true);
    try {
      await api.post("/project-updates", {
        project_id: selectedProject.id,
        progress_percentage: progress,
        update_description: desc,
        challenges: challenges || null,
        budget_used: budgetUsed ? parseFloat(budgetUsed) : null,
        updated_by: user.id,
        update_date: updateDate,
      });
      setSubmitted(true);
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to submit update. Please try again.");
      }
      console.error("Error submitting update:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setProgress(selectedProject?.progress || 0);
    setBudgetUsed("");
    setDesc("");
    setChallenges("");
    setPhoto(null);
    setUpdateDate(new Date().toISOString().split("T")[0]);
    setSubmitted(false);
    setError("");
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const inputStyle = {
    width: "100%", padding: "0.62rem 0.9rem",
    border: "1.5px solid #D4DDD4", borderRadius: 8,
    fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
    outline: "none", boxSizing: "border-box", color: "#0D1F0F",
  };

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
        { icon: "fa-user", label: "My Profile", path: "/coordinator/profile" },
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
              <div key={item.label}
                onClick={() => { setActiveNav(item.label); navigate(item.path); }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: activeNav === item.label ? "#FFAB76" : "rgba(255,255,255,0.6)",
                  background: activeNav === item.label ? "rgba(230,81,0,0.12)" : "transparent",
                  borderLeft: activeNav === item.label ? "3px solid #E65100" : "3px solid transparent",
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
              width: 34, height: 34, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: "0.8rem"
            }}>
              {user.name?.charAt(0) || "C"}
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

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            Update Progress
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3",
            borderRadius: 20, padding: "0.3rem 0.9rem 0.3rem 0.4rem"
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: "#E65100",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: "0.7rem", fontWeight: 700
            }}>
              {user.name?.charAt(0) || "C"}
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
            <span onClick={() => navigate("/coordinator/dashboard")}
              style={{ color: "#E65100", cursor: "pointer", fontWeight: 500 }}>Dashboard</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span onClick={() => navigate("/coordinator/projects")}
              style={{ color: "#E65100", cursor: "pointer", fontWeight: 500 }}>My Projects</span>
            <i className="fas fa-chevron-right" style={{ fontSize: "0.65rem" }}></i>
            <span>Update Progress</span>
          </div>

          <div style={{ marginBottom: "1.2rem" }}>
            <h2 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
              color: "#0D1F0F", margin: 0
            }}>Update Project Progress</h2>
            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
              Submit a progress report for your assigned project
            </p>
          </div>

          {loadingProjects ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <div style={{
                width: 36, height: 36, border: "3px solid #E8EDE8",
                borderTop: "3px solid #E65100", borderRadius: "50%",
                animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
              }}></div>
              Loading your projects...
            </div>
          ) : projects.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "3rem", background: "#fff",
              borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070"
            }}>
              <i className="fas fa-project-diagram" style={{
                fontSize: "2rem", display: "block",
                marginBottom: "0.7rem", color: "#D4DDD4"
              }}></i>
              No active projects assigned to you.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.2rem" }}>

              {/* FORM */}
              <div>
                {submitted ? (
                  <div style={{
                    background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
                    borderRadius: 14, padding: "2.5rem 2rem", textAlign: "center"
                  }}>
                    <div style={{
                      width: 70, height: 70, background: "#F9A825",
                      borderRadius: "50%", display: "flex", alignItems: "center",
                      justifyContent: "center", margin: "0 auto 1.2rem",
                      fontSize: "1.8rem", color: "#0D3B1F"
                    }}>
                      <i className="fas fa-check"></i>
                    </div>
                    <h3 style={{
                      color: "#fff", fontFamily: "'Playfair Display',serif",
                      fontSize: "1.2rem", marginBottom: "0.5rem"
                    }}>Progress Updated!</h3>
                    <p style={{
                      color: "rgba(255,255,255,0.65)", fontSize: "0.85rem",
                      marginBottom: "0.4rem"
                    }}>
                      Your progress report has been submitted successfully.
                    </p>
                    <p style={{
                      color: "rgba(255,255,255,0.5)", fontSize: "0.78rem",
                      marginBottom: "1.5rem"
                    }}>
                      📱 Admin has been notified.
                    </p>
                    <div style={{ display: "flex", gap: "0.8rem", justifyContent: "center" }}>
                      <button onClick={handleReset}
                        style={{
                          background: "rgba(255,255,255,0.1)",
                          border: "1px solid rgba(255,255,255,0.2)", color: "#fff",
                          padding: "0.55rem 1.2rem", borderRadius: 8, fontWeight: 600,
                          cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem"
                        }}>
                        <i className="fas fa-plus" style={{ marginRight: 5 }}></i>New Update
                      </button>
                      <button onClick={() => navigate("/coordinator/progress-history")}
                        style={{
                          background: "#F9A825", border: "none", color: "#0D3B1F",
                          padding: "0.55rem 1.2rem", borderRadius: 8, fontWeight: 700,
                          cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem"
                        }}>
                        <i className="fas fa-history" style={{ marginRight: 5 }}></i>View History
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
                        width: 38, height: 38, background: "#FFF3E0", borderRadius: 9,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#E65100", fontSize: "1rem"
                      }}>
                        <i className="fas fa-chart-line"></i>
                      </div>
                      <div>
                        <div style={{
                          fontFamily: "'Playfair Display',serif",
                          fontSize: "1rem", color: "#0D1F0F"
                        }}>Progress Report</div>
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

                      {/* Project Select */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Select Project <span style={{ color: "#C62828" }}>*</span>
                        </label>
                        <select value={selectedId}
                          onChange={e => handleProjectChange(e.target.value)}
                          style={inputStyle}>
                          {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.project_name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Overdue Warning */}
                      {selectedProject?.status === "overdue" && (
                        <div style={{
                          background: "#FFEBEE", border: "1px solid #FFCDD2",
                          borderLeft: "4px solid #C62828", borderRadius: 9,
                          padding: "0.75rem 1rem", marginBottom: "1.2rem",
                          display: "flex", alignItems: "center", gap: 8,
                          fontSize: "0.82rem", color: "#C62828"
                        }}>
                          <i className="fas fa-exclamation-triangle"></i>
                          <span>This project is <strong>overdue</strong>. Please update and explain the delay.</span>
                        </div>
                      )}

                      {/* Progress Slider */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Progress Percentage <span style={{ color: "#C62828" }}>*</span>
                          <span style={{ color: "#9E9E9E", fontWeight: 400 }}>
                            {" "}(Min: {selectedProject?.progress || 0}%)
                          </span>
                        </label>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <input type="range"
                            min={selectedProject?.progress || 0} max={100}
                            value={progress} onChange={e => setProgress(parseInt(e.target.value))}
                            style={{ flex: 1, accentColor: "#E65100" }} />
                          <div style={{
                            width: 52, height: 36, background: "#FFF3E0",
                            borderRadius: 8, display: "flex", alignItems: "center",
                            justifyContent: "center", fontWeight: 700, color: "#E65100",
                            fontSize: "0.9rem", flexShrink: 0
                          }}>{progress}%</div>
                        </div>
                        <div style={{
                          height: 8, background: "#E8EDE8", borderRadius: 4,
                          overflow: "hidden", marginTop: 8
                        }}>
                          <div style={{
                            height: "100%", borderRadius: 4, width: `${progress}%`,
                            background: "linear-gradient(90deg,#E65100,#FF8A65)",
                            transition: "width 0.3s"
                          }} />
                        </div>
                        <div style={{
                          display: "flex", justifyContent: "space-between",
                          fontSize: "0.68rem", color: "#9E9E9E", marginTop: 4
                        }}>
                          <span>Previous: {selectedProject?.progress || 0}%</span>
                          <span>New: {progress}%</span>
                          <span style={{ color: "#1B5E20", fontWeight: 600 }}>
                            +{progress - (selectedProject?.progress || 0)}%
                          </span>
                        </div>
                      </div>

                      {/* Update Date */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Update Date <span style={{ color: "#C62828" }}>*</span>
                        </label>
                        <input type="date" value={updateDate}
                          onChange={e => setUpdateDate(e.target.value)}
                          style={inputStyle} />
                      </div>

                      {/* Budget Used */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Total Budget Used So Far (TSh)
                          <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>
                        </label>
                        <input type="number" value={budgetUsed}
                          onChange={e => setBudgetUsed(e.target.value)}
                          placeholder="e.g. 85000000"
                          style={inputStyle} />
                        {budgetUsed && selectedProject?.budget && (
                          <div style={{
                            background: "#E8F5E9", border: "1px solid #A5D6A7",
                            borderRadius: 8, padding: "0.5rem 0.8rem", marginTop: 6,
                            fontSize: "0.75rem", color: "#1B5E20",
                            display: "flex", alignItems: "center", gap: 5
                          }}>
                            <i className="fas fa-check-circle"></i>
                            Remaining: {fmt(parseFloat(selectedProject.budget) - parseFloat(budgetUsed || 0))}
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Update Description <span style={{ color: "#C62828" }}>*</span>
                        </label>
                        <textarea value={desc} onChange={e => setDesc(e.target.value)}
                          rows={4} placeholder="Describe the work done during this period..."
                          style={{ ...inputStyle, resize: "vertical", minHeight: 100 }} />
                        <div style={{
                          fontSize: "0.67rem", color: "#9E9E9E",
                          textAlign: "right", marginTop: 2
                        }}>{desc.length} characters</div>
                      </div>

                      {/* Challenges */}
                      <div style={{ marginBottom: "1.2rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Challenges Faced
                          <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>
                        </label>
                        <textarea value={challenges} onChange={e => setChallenges(e.target.value)}
                          rows={3} placeholder="Describe any challenges, delays or obstacles..."
                          style={{ ...inputStyle, resize: "vertical" }} />
                      </div>

                      {/* Photo Upload */}
                      <div style={{ marginBottom: "1.4rem" }}>
                        <label style={{
                          display: "block", fontSize: "0.76rem",
                          fontWeight: 600, color: "#3A4F3C", marginBottom: 4
                        }}>
                          Upload Photo
                          <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>
                        </label>
                        <div style={{
                          border: "2px dashed #D4DDD4", borderRadius: 10,
                          padding: "1.2rem", textAlign: "center", cursor: "pointer",
                          background: photo ? "#E8F5E9" : "#F9FBF9",
                          borderColor: photo ? "#A5D6A7" : "#D4DDD4"
                        }}>
                          {photo ? (
                            <div style={{ color: "#1B5E20" }}>
                              <i className="fas fa-check-circle" style={{
                                fontSize: "1.5rem",
                                display: "block", marginBottom: 6
                              }}></i>
                              <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{photo.name}</div>
                              <button onClick={() => setPhoto(null)}
                                style={{
                                  background: "none", border: "none", color: "#C62828",
                                  fontSize: "0.72rem", cursor: "pointer", marginTop: 4,
                                  fontFamily: "'DM Sans',sans-serif"
                                }}>Remove</button>
                            </div>
                          ) : (
                            <>
                              <i className="fas fa-camera" style={{
                                fontSize: "1.5rem",
                                color: "#9E9E9E", display: "block", marginBottom: 6
                              }}></i>
                              <div style={{ fontSize: "0.8rem", color: "#6B8070", marginBottom: 6 }}>
                                Click to upload a photo of the project progress
                              </div>
                              <input type="file" accept="image/*"
                                onChange={e => setPhoto(e.target.files[0])}
                                style={{ display: "none" }} id="photoInput" />
                              <label htmlFor="photoInput"
                                style={{
                                  background: "#E65100", color: "#fff",
                                  padding: "0.4rem 1rem", borderRadius: 7,
                                  fontSize: "0.78rem", fontWeight: 600,
                                  cursor: "pointer", display: "inline-block"
                                }}>
                                Choose Photo
                              </label>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Buttons */}
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "center", flexWrap: "wrap", gap: "0.7rem"
                      }}>
                        <button onClick={handleReset}
                          style={{
                            background: "#fff", border: "1.5px solid #D4DDD4",
                            color: "#6B8070", padding: "0.55rem 1.1rem", borderRadius: 8,
                            fontSize: "0.83rem", fontWeight: 600, cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 5,
                            fontFamily: "'DM Sans',sans-serif"
                          }}>
                          <i className="fas fa-redo"></i> Reset
                        </button>
                        <button onClick={handleSubmit} disabled={loading}
                          style={{
                            background: loading ? "#FFAB76" : "#E65100", color: "#fff",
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
                            <><i className="fas fa-paper-plane"></i> Submit Update</>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* PROJECT INFO SIDEBAR */}
              {selectedProject && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                  {/* Current Project Info */}
                  <div style={{
                    background: "#fff", borderRadius: 12,
                    border: "1px solid #E0E8E0", overflow: "hidden"
                  }}>
                    <div style={{
                      background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
                      padding: "1rem 1.1rem"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <span style={{
                          background: STATUS_COLOR[selectedProject.status]?.bg,
                          color: STATUS_COLOR[selectedProject.status]?.color,
                          fontSize: "0.62rem", fontWeight: 700, padding: "2px 8px",
                          borderRadius: 12, textTransform: "uppercase"
                        }}>
                          {selectedProject.status}
                        </span>
                      </div>
                      <div style={{
                        color: "#fff", fontFamily: "'Playfair Display',serif",
                        fontSize: "0.92rem", lineHeight: 1.3, marginBottom: 4
                      }}>
                        {selectedProject.project_name}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.72rem" }}>
                        <i className="fas fa-hospital" style={{ marginRight: 4, color: "#F9A825" }}></i>
                        {selectedProject.facility?.facility_name || "—"}
                      </div>
                    </div>
                    <div style={{ padding: "1rem 1.1rem" }}>
                      <div style={{ marginBottom: "0.8rem" }}>
                        <div style={{
                          display: "flex", justifyContent: "space-between",
                          fontSize: "0.72rem", marginBottom: 4, fontWeight: 500
                        }}>
                          <span style={{ color: "#6B8070" }}>Current Progress</span>
                          <span style={{ color: "#E65100", fontWeight: 700 }}>
                            {selectedProject.progress || 0}%
                          </span>
                        </div>
                        <div style={{ height: 7, background: "#E8EDE8", borderRadius: 4, overflow: "hidden" }}>
                          <div style={{
                            height: "100%",
                            width: `${selectedProject.progress || 0}%`,
                            background: STATUS_COLOR[selectedProject.status]?.bar || "#4CAF50",
                            borderRadius: 4
                          }} />
                        </div>
                      </div>
                      {[
                        { label: "Ward", val: selectedProject.ward },
                        {
                          label: "End Date", val: selectedProject.end_date,
                          style: { color: selectedProject.status === "overdue" ? "#C62828" : "#0D1F0F" }
                        },
                        { label: "Budget", val: fmt(selectedProject.budget) },
                      ].map(item => (
                        <div key={item.label} style={{
                          display: "flex", justifyContent: "space-between",
                          fontSize: "0.75rem", marginBottom: 6, paddingBottom: 6,
                          borderBottom: "1px solid #F3F6F3"
                        }}>
                          <span style={{ color: "#6B8070" }}>{item.label}</span>
                          <span style={{ fontWeight: 600, ...(item.style || {}) }}>{item.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Update Preview */}
                  {!submitted && (
                    <div style={{
                      background: "#FFF3E0", borderRadius: 12,
                      border: "1px solid #FFE0B2", padding: "1rem 1.1rem"
                    }}>
                      <div style={{
                        fontSize: "0.78rem", fontWeight: 600, color: "#E65100",
                        marginBottom: "0.7rem"
                      }}>
                        <i className="fas fa-eye" style={{ marginRight: 5 }}></i>Update Preview
                      </div>
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        fontSize: "0.75rem", marginBottom: 5
                      }}>
                        <span style={{ color: "#6B8070" }}>Previous Progress</span>
                        <span style={{ fontWeight: 600 }}>{selectedProject.progress || 0}%</span>
                      </div>
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        fontSize: "0.75rem", marginBottom: 5
                      }}>
                        <span style={{ color: "#6B8070" }}>New Progress</span>
                        <span style={{ fontWeight: 700, color: "#E65100" }}>{progress}%</span>
                      </div>
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        fontSize: "0.75rem", marginBottom: "0.8rem"
                      }}>
                        <span style={{ color: "#6B8070" }}>Increase</span>
                        <span style={{ fontWeight: 700, color: "#1B5E20" }}>
                          +{progress - (selectedProject.progress || 0)}%
                        </span>
                      </div>
                      <div style={{
                        height: 7, background: "rgba(0,0,0,0.08)",
                        borderRadius: 4, overflow: "hidden"
                      }}>
                        <div style={{
                          height: "100%", width: `${progress}%`,
                          background: "linear-gradient(90deg,#E65100,#FF8A65)", borderRadius: 4
                        }} />
                      </div>
                    </div>
                  )}

                  {/* Quick Links */}
                  <div style={{
                    background: "#fff", borderRadius: 12,
                    border: "1px solid #E0E8E0", padding: "1rem 1.1rem"
                  }}>
                    <div style={{
                      fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C",
                      marginBottom: "0.8rem"
                    }}>
                      <i className="fas fa-link" style={{ marginRight: 5, color: "#E65100" }}></i>
                      Quick Links
                    </div>
                    {[
                      { label: "View All My Projects", icon: "fa-project-diagram", path: "/coordinator/projects" },
                      { label: "View Progress History", icon: "fa-history", path: "/coordinator/progress-history" },
                      { label: "Go to Dashboard", icon: "fa-tachometer-alt", path: "/coordinator/dashboard" },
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
                          color: "#E65100",
                          width: 14, fontSize: "0.8rem"
                        }}></i>
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}