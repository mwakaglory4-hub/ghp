import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";

const WARDS = [
  "Kaloleni", "Kimandolu", "Kati", "Ngarenaro", "Sekei",
  "Themi", "Elerai", "Olasiti", "Oloirien", "Engutoto",
  "Daraja Mbili", "Lemara", "Moshono",
];

const FUNDING_SOURCES = [
  "Government of Tanzania",
  "World Health Organization (WHO)",
  "UNICEF", "World Bank",
  "African Development Bank",
  "Local Government Budget",
  "Other",
];

function calcDuration(start, end) {
  if (!start || !end) return "";
  const s = new Date(start), e = new Date(end);
  if (e <= s) return "⚠ End date must be after start date";
  const days = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  const months = Math.round(days / 30);
  return months > 0 ? `${months} month${months !== 1 ? "s" : ""} (${days} days)` : `${days} days`;
}

function formatBudget(n) {
  const val = parseFloat(n);
  if (!val || val <= 0) return null;
  if (val >= 1e9) return `TSh ${(val / 1e9).toFixed(2)} Billion`;
  if (val >= 1e6) return `TSh ${(val / 1e6).toFixed(2)} Million`;
  return `TSh ${val.toLocaleString()}`;
}

const EMPTY_FORM = {
  project_name: "", project_type: "", status: "", facility_id: "",
  ward: "", start_date: "", end_date: "", budget: "",
  funding_source: "", coordinator_id: "", progress: 0, description: "",
};

export default function AddEditProject() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [facilities, setFacilities] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [activeNav, setActiveNav] = useState(isEdit ? "All Projects" : "Add Project");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setFetchLoading(true);
    try {
      // Fetch facilities and coordinators in parallel
      const [facilitiesRes, usersRes] = await Promise.all([
        api.get("/facilities"),
        api.get("/users"),
      ]);
      console.log("Facilities Data:", facilitiesRes.data);
      console.log("Users Data (Raw):", usersRes.data);

      setFacilities(facilitiesRes.data.facilities || []);
      setCoordinators(Array.isArray(usersRes.data) ? usersRes.data : []);

      // If edit mode, fetch project data
      if (isEdit) {
        const projectRes = await api.get(`/projects/${id}`);
        const p = projectRes.data.project;
        setForm({
          project_name: p.project_name || "",
          project_type: p.project_type || "",
          status: p.status || "",
          facility_id: p.facility_id || "",
          ward: p.ward || "",
          start_date: p.start_date || "",
          end_date: p.end_date || "",
          budget: p.budget || "",
          funding_source: p.funding_source || "",
          coordinator_id: p.coordinator_id || "",
          progress: p.progress || 0,
          description: p.description || "",
        });
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setFetchLoading(false);
    }
  };

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.project_name.trim()) newErrors.project_name = "Project name is required.";
    if (!form.project_type) newErrors.project_type = "Please select a project type.";
    if (!form.status) newErrors.status = "Please select a status.";
    if (!form.facility_id) newErrors.facility_id = "Please select a health facility.";
    if (!form.ward) newErrors.ward = "Please select a ward.";
    if (!form.start_date) newErrors.start_date = "Start date is required.";
    if (!form.end_date) newErrors.end_date = "End date is required.";
    if (!form.budget) newErrors.budget = "Budget amount is required.";
    if (form.budget && parseFloat(form.budget) <= 0) newErrors.budget = "Budget must be greater than zero.";
    if (form.start_date && form.end_date && new Date(form.end_date) <= new Date(form.start_date))
      newErrors.end_date = "End date must be after start date.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/projects/${id}`, form);
      } else {
        await api.post("/projects", form);
      }
      setSubmitted(true);
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        alert("Something went wrong. Please try again.");
      }
      console.error("Error saving project:", err);
    } finally {
      setLoading(false);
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

  if (fetchLoading) {
    return (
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
          <div style={{ color: "#6B8070", fontSize: "0.85rem" }}>Loading...</div>
        </div>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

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

        {/* Topnav */}
        <div style={{
          background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
          height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 50
        }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            {isEdit ? "Edit Project" : "Add New Project"}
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
            <span>{isEdit ? "Edit Project" : "Add New Project"}</span>
          </div>

          {/* Page Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
                {isEdit ? "Edit Project" : "Add New Project"}
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                {isEdit ? "Update the project details below" : "Fill in the details below to register a new health project"}
              </p>
            </div>
            <button onClick={() => navigate("/admin/projects")}
              style={{
                background: "#fff", border: "1.5px solid #D4DDD4", color: "#3A4F3C",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-arrow-left"></i> Back to Projects
            </button>
          </div>

          {/* SUCCESS */}
          {submitted && (
            <div style={{
              background: "linear-gradient(135deg,#0D3B1F,#1B5E20)", borderRadius: 14,
              padding: "2rem", textAlign: "center", marginBottom: "1rem"
            }}>
              <div style={{
                width: 64, height: 64, background: "#F9A825", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 1rem", fontSize: "1.5rem", color: "#0D3B1F"
              }}>
                <i className="fas fa-check"></i>
              </div>
              <h3 style={{
                color: "#fff", fontFamily: "'Playfair Display',serif",
                fontSize: "1.2rem", marginBottom: "0.5rem"
              }}>
                Project {isEdit ? "Updated" : "Saved"} Successfully!
              </h3>
              <p style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.85rem", marginBottom: "1.2rem" }}>
                The project has been {isEdit ? "updated" : "registered"} in the system.
              </p>
              <div style={{ display: "flex", gap: "0.8rem", justifyContent: "center" }}>
                {!isEdit && (
                  <button onClick={() => { setSubmitted(false); setForm(EMPTY_FORM); }}
                    style={{
                      padding: "0.55rem 1.2rem", borderRadius: 8,
                      background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
                      color: "#fff", cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                      fontSize: "0.83rem", fontWeight: 600
                    }}>
                    <i className="fas fa-plus" style={{ marginRight: 5 }}></i>Add Another
                  </button>
                )}
                <button onClick={() => navigate("/admin/projects")}
                  style={{
                    padding: "0.55rem 1.2rem", borderRadius: 8, background: "#F9A825",
                    border: "none", color: "#0D3B1F", cursor: "pointer",
                    fontFamily: "'DM Sans',sans-serif", fontSize: "0.83rem", fontWeight: 700
                  }}>
                  <i className="fas fa-list" style={{ marginRight: 5 }}></i>View All Projects
                </button>
              </div>
            </div>
          )}

          {/* FORM */}
          {!submitted && (
            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0", overflow: "hidden" }}>
              <div style={{
                padding: "1.2rem 1.5rem", borderBottom: "1px solid #F0F4F0",
                display: "flex", alignItems: "center", gap: 10
              }}>
                <div style={{
                  width: 40, height: 40, background: "#E8F5E9", borderRadius: 9,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#1B5E20", fontSize: "1rem"
                }}>
                  <i className="fas fa-project-diagram"></i>
                </div>
                <div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: "#0D1F0F" }}>
                    Project Information
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#6B8070", marginTop: 1 }}>
                    All fields marked with * are required
                  </div>
                </div>
              </div>

              <div style={{ padding: "1.5rem" }}>

                {/* BASIC INFO */}
                <SectionDivider icon="fa-info-circle" label="Basic Information" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <div style={{ gridColumn: "1/-1" }}>
                    <FormGroup label="Project Name" required error={errors.project_name}>
                      <input value={form.project_name}
                        onChange={e => update("project_name", e.target.value)}
                        placeholder="e.g. Construction of Kaloleni Dispensary"
                        style={inputStyle(errors.project_name)} />
                    </FormGroup>
                  </div>
                  <FormGroup label="Project Type" required error={errors.project_type}>
                    <select value={form.project_type}
                      onChange={e => update("project_type", e.target.value)}
                      style={inputStyle(errors.project_type)}>
                      <option value="">-- Select Project Type --</option>
                      <option value="construction">Construction</option>
                      <option value="equipment">Equipment Procurement</option>
                      <option value="campaign">Health Campaign</option>
                      <option value="renovation">Renovation</option>
                      <option value="other">Other</option>
                    </select>
                  </FormGroup>
                  <FormGroup label="Initial Status" required error={errors.status}>
                    <select value={form.status}
                      onChange={e => update("status", e.target.value)}
                      style={inputStyle(errors.status)}>
                      <option value="">-- Select Status --</option>
                      <option value="planned">Planned</option>
                      <option value="ongoing">Ongoing</option>
                    </select>
                  </FormGroup>
                </div>

                {/* LOCATION */}
                <SectionDivider icon="fa-map-marker-alt" label="Location & Facility" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Health Facility" required error={errors.facility_id}>
                    <select value={form.facility_id}
                      onChange={e => update("facility_id", e.target.value)}
                      style={inputStyle(errors.facility_id)}>
                      <option value="">-- Select Facility --</option>
                      {facilities.map(f => (
                        <option key={f.id} value={f.id}>{f.facility_name}</option>
                      ))}
                    </select>
                  </FormGroup>
                  <FormGroup label="Ward / Location" required error={errors.ward}>
                    <select value={form.ward}
                      onChange={e => update("ward", e.target.value)}
                      style={inputStyle(errors.ward)}>
                      <option value="">-- Select Ward --</option>
                      {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </FormGroup>
                </div>

                {/* TIMELINE */}
                <SectionDivider icon="fa-calendar-alt" label="Project Timeline" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Start Date" required error={errors.start_date}>
                    <input type="date" value={form.start_date}
                      onChange={e => update("start_date", e.target.value)}
                      style={inputStyle(errors.start_date)} />
                  </FormGroup>
                  <FormGroup label="End Date" required error={errors.end_date}>
                    <input type="date" value={form.end_date}
                      onChange={e => update("end_date", e.target.value)}
                      style={inputStyle(errors.end_date)} />
                  </FormGroup>
                  <FormGroup label="Duration (auto-calculated)">
                    <input type="text" value={calcDuration(form.start_date, form.end_date)}
                      readOnly placeholder="Select dates above"
                      style={{ ...inputStyle(false), background: "#F3F6F3", color: "#6B8070" }} />
                  </FormGroup>
                </div>

                {/* BUDGET */}
                <SectionDivider icon="fa-money-bill-wave" label="Budget & Funding" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <div>
                    <FormGroup label="Total Budget (TSh)" required error={errors.budget}>
                      <input type="number" value={form.budget}
                        onChange={e => update("budget", e.target.value)}
                        placeholder="e.g. 120000000"
                        style={inputStyle(errors.budget)} />
                    </FormGroup>
                    {formatBudget(form.budget) && (
                      <div style={{
                        background: "#E8F5E9", border: "1px solid #A5D6A7",
                        borderRadius: 8, padding: "0.6rem 0.9rem", fontSize: "0.78rem",
                        color: "#1B5E20", display: "flex", alignItems: "center", gap: 6, marginTop: 6
                      }}>
                        <i className="fas fa-check-circle"></i>
                        {formatBudget(form.budget)}
                      </div>
                    )}
                  </div>
                  <FormGroup label="Funding Source" optional>
                    <select value={form.funding_source}
                      onChange={e => update("funding_source", e.target.value)}
                      style={inputStyle(false)}>
                      <option value="">-- Select Funding Source --</option>
                      {FUNDING_SOURCES.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </FormGroup>
                </div>

                {/* ASSIGNMENT */}
                <SectionDivider icon="fa-user-tie" label="Project Assignment" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Assign Coordinator" optional>
                    <select value={form.coordinator_id}
                      onChange={e => update("coordinator_id", e.target.value)}
                      style={inputStyle(false)}>
                      <option value="">-- Select Coordinator --</option>
                      {coordinators.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </FormGroup>
                  <div>
                    <label style={{ fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C", display: "block", marginBottom: 4 }}>
                      Initial Progress
                      <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>
                    </label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <input type="range" min="0" max="100" value={form.progress}
                        onChange={e => update("progress", parseInt(e.target.value))}
                        style={{ flex: 1, accentColor: "#1B5E20" }} />
                      <span style={{
                        width: 36, textAlign: "center", fontWeight: 700,
                        color: "#1B5E20", fontSize: "0.88rem"
                      }}>{form.progress}%</span>
                    </div>
                    <div style={{
                      height: 5, background: "#E8EDE8", borderRadius: 3,
                      overflow: "hidden", marginTop: 6
                    }}>
                      <div style={{
                        height: "100%", width: `${form.progress}%`,
                        background: "#1B5E20", borderRadius: 3, transition: "width 0.2s"
                      }} />
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}
                <SectionDivider icon="fa-align-left" label="Description" />
                <FormGroup label="Project Description" optional>
                  <textarea value={form.description}
                    onChange={e => update("description", e.target.value.substring(0, 500))}
                    rows={4} placeholder="Describe the project objectives, scope, and expected outcomes..."
                    style={inputStyle(false)} />
                  <div style={{ fontSize: "0.67rem", color: "#9E9E9E", textAlign: "right", marginTop: 2 }}>
                    {form.description.length} / 500 characters
                  </div>
                </FormGroup>
              </div>

              {/* Form Footer */}
              <div style={{
                padding: "1.2rem 1.5rem", borderTop: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                flexWrap: "wrap", gap: "0.8rem"
              }}>
                <button onClick={() => setForm(isEdit ? form : EMPTY_FORM)}
                  style={{
                    background: "#fff", border: "1.5px solid #D4DDD4", color: "#6B8070",
                    padding: "0.55rem 1.2rem", borderRadius: 8, fontSize: "0.83rem", fontWeight: 600,
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                    fontFamily: "'DM Sans',sans-serif"
                  }}>
                  <i className="fas fa-redo"></i> Reset
                </button>
                <div style={{ display: "flex", gap: "0.7rem" }}>
                  <button onClick={() => navigate("/admin/projects")}
                    style={{
                      background: "#fff", border: "1.5px solid #D4DDD4", color: "#3A4F3C",
                      padding: "0.55rem 1.2rem", borderRadius: 8, fontSize: "0.83rem", fontWeight: 600,
                      cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                      fontFamily: "'DM Sans',sans-serif"
                    }}>
                    <i className="fas fa-times"></i> Cancel
                  </button>
                  <button onClick={handleSubmit} disabled={loading}
                    style={{
                      background: loading ? "#A5D6A7" : "#1B5E20", color: "#fff", border: "none",
                      padding: "0.55rem 1.4rem", borderRadius: 8, fontSize: "0.83rem", fontWeight: 600,
                      cursor: loading ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", gap: 6,
                      fontFamily: "'DM Sans',sans-serif"
                    }}>
                    {loading ? (
                      <><div style={{
                        width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)",
                        borderTop: "2px solid #fff", borderRadius: "50%",
                        animation: "spin 0.8s linear infinite"
                      }}></div>Saving...</>
                    ) : (
                      <><i className={`fas ${isEdit ? "fa-save" : "fa-plus-circle"}`}></i>
                        {isEdit ? "Update Project" : "Save Project"}</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

const inputStyle = (hasError) => ({
  width: "100%",
  padding: "0.62rem 0.9rem",
  border: hasError ? "1.5px solid #C62828" : "1.5px solid #388E3C",
  borderRadius: 8,
  fontSize: "0.83rem",
  fontFamily: "'DM Sans',sans-serif",
  outline: "none",
  transition: "border-color 0.2s",
  boxSizing: "border-box",
  color: "#ffffff",         // Rangi ya herufi ndani ya input iwe nyeupe
  background: "#0D3B1F"     // Background ya input iwe kijani giza ili maandishi yaoneke
});
const SectionDivider = ({ icon, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "1.5rem 0 1rem" }}>
    <div style={{ flex: 1, height: 1, background: "#E8EDE8" }} />
    <div style={{
      fontSize: "0.72rem", fontWeight: 600, color: "#6B8070",
      whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "0.05em"
    }}>
      <i className={`fas ${icon}`} style={{ marginRight: 4 }}></i>{label}
    </div>
    <div style={{ flex: 1, height: 1, background: "#E8EDE8" }} />
  </div>
);

const FormGroup = ({ label, required, optional, error, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <label style={{
      fontSize: "0.76rem",
      fontWeight: 600,
      color: "#ffffff", // Rangi imebadilishwa kuwa nyeupe
      display: "block"
    }}>
      {label}
      {required && <span style={{ color: "#FF8A80" }}> *</span>}
      {optional && <span style={{ color: "#BDBDBD", fontWeight: 400 }}> (Optional)</span>}
    </label>
    {children}
    {error && <span style={{ fontSize: "0.7rem", color: "#FF8A80" }}>{error}</span>}
  </div>
);

