import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const FACILITIES = [
  { id: 1, name: "Mount Meru Regional Hospital" },
  { id: 2, name: "Arusha District Hospital" },
  { id: 3, name: "Kaloleni Health Center" },
  { id: 4, name: "Sekei Health Center" },
  { id: 5, name: "Themi Community Clinic" },
  { id: 6, name: "Elerai Dispensary" },
  { id: 7, name: "Engutoto Dispensary" },
];

const COORDINATORS = [
  { id: 1, name: "Sarah Kimaro" },
  { id: 2, name: "John Mwangi" },
  { id: 3, name: "Grace Lema" },
  { id: 4, name: "Peter Tarimo" },
];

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

// Sample existing project for EDIT mode
const EXISTING_PROJECT = {
  id: 1, name: "Construction of Kaloleni Dispensary",
  type: "construction", status: "ongoing",
  facility: "3", ward: "Kaloleni",
  startDate: "2024-01-15", endDate: "2024-12-31",
  budget: "120000000", fundingSource: "Government of Tanzania",
  coordinator: "1", progress: 65,
  description: "Construction of a new dispensary to serve over 8,000 residents in Kaloleni ward.",
};

function formatBudget(n) {
  const val = parseFloat(n);
  if (!val || val <= 0) return null;
  if (val >= 1e9) return `TSh ${(val / 1e9).toFixed(2)} Billion`;
  if (val >= 1e6) return `TSh ${(val / 1e6).toFixed(2)} Million`;
  return `TSh ${val.toLocaleString()}`;
}

function calcDuration(start, end) {
  if (!start || !end) return "";
  const s = new Date(start), e = new Date(end);
  if (e <= s) return "⚠ End date must be after start date";
  const days = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  const months = Math.round(days / 30);
  return months > 0 ? `${months} month${months !== 1 ? "s" : ""} (${days} days)` : `${days} days`;
}

const inputStyle = (hasError) => ({
  width: "100%", padding: "0.62rem 0.9rem",
  border: hasError ? "1.5px solid #C62828" : "1.5px solid #D4DDD4",
  borderRadius: 8, fontSize: "0.83rem",
  fontFamily: "'DM Sans',sans-serif", outline: "none",
  transition: "border-color 0.2s", boxSizing: "border-box",
  color: "#0D1F0F", background: "#fff",
});

const labelStyle = {
  fontSize: "0.76rem", fontWeight: 600, color: "#3A4F3C",
  marginBottom: 4, display: "block",
};

export default function AddEditProject() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "", type: "", status: "", facility: "", ward: "",
    startDate: "", endDate: "", budget: "", fundingSource: "",
    coordinator: "", progress: 0, description: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [activeNav, setActiveNav] = useState(isEdit ? "All Projects" : "Add Project");

  // Load existing data in edit mode
  useEffect(() => {
    if (isEdit) {
      setForm({
        name: EXISTING_PROJECT.name,
        type: EXISTING_PROJECT.type,
        status: EXISTING_PROJECT.status,
        facility: EXISTING_PROJECT.facility,
        ward: EXISTING_PROJECT.ward,
        startDate: EXISTING_PROJECT.startDate,
        endDate: EXISTING_PROJECT.endDate,
        budget: EXISTING_PROJECT.budget,
        fundingSource: EXISTING_PROJECT.fundingSource,
        coordinator: EXISTING_PROJECT.coordinator,
        progress: EXISTING_PROJECT.progress,
        description: EXISTING_PROJECT.description,
      });
    }
  }, [isEdit]);

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Project name is required.";
    if (!form.type) newErrors.type = "Please select a project type.";
    if (!form.status) newErrors.status = "Please select a status.";
    if (!form.facility) newErrors.facility = "Please select a health facility.";
    if (!form.ward) newErrors.ward = "Please select a ward.";
    if (!form.startDate) newErrors.startDate = "Start date is required.";
    if (!form.endDate) newErrors.endDate = "End date is required.";
    if (!form.budget) newErrors.budget = "Budget amount is required.";
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate))
      newErrors.endDate = "End date must be after start date.";
    if (form.budget && parseFloat(form.budget) <= 0)
      newErrors.budget = "Budget must be greater than zero.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    if (!isEdit) {
      setForm({
        name: "", type: "", status: "", facility: "", ward: "",
        startDate: "", endDate: "", budget: "", fundingSource: "",
        coordinator: "", progress: 0, description: ""
      });
    }
    setErrors({});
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
      <label style={labelStyle}>
        {label}
        {required && <span style={{ color: "#C62828" }}> *</span>}
        {optional && <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional)</span>}
      </label>
      {children}
      {error && <span style={{ fontSize: "0.7rem", color: "#C62828" }}>{error}</span>}
    </div>
  );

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

      {/* ── MAIN ── */}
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
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: "0.7rem", fontWeight: 700
              }}>SA</div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>System Admin</span>
            </div>
          </div>
        </div>

        {/* Content */}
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

          {/* SUCCESS MESSAGE */}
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
                  <button onClick={() => { setSubmitted(false); handleReset(); }}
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

              {/* Form Header */}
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

                {/* ── BASIC INFO ── */}
                <SectionDivider icon="fa-info-circle" label="Basic Information" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <div style={{ gridColumn: "1/-1" }}>
                    <FormGroup label="Project Name" required error={errors.name}>
                      <input value={form.name} onChange={e => update("name", e.target.value)}
                        placeholder="e.g. Construction of Kaloleni Dispensary"
                        style={inputStyle(errors.name)}
                        onFocus={e => e.target.style.borderColor = "#1B5E20"}
                        onBlur={e => e.target.style.borderColor = errors.name ? "#C62828" : "#D4DDD4"} />
                    </FormGroup>
                  </div>
                  <FormGroup label="Project Type" required error={errors.type}>
                    <select value={form.type} onChange={e => update("type", e.target.value)}
                      style={inputStyle(errors.type)}>
                      <option value="">-- Select Project Type --</option>
                      <option value="construction">Construction</option>
                      <option value="equipment">Equipment Procurement</option>
                      <option value="campaign">Health Campaign</option>
                      <option value="renovation">Renovation</option>
                      <option value="other">Other</option>
                    </select>
                  </FormGroup>
                  <FormGroup label="Initial Status" required error={errors.status}>
                    <select value={form.status} onChange={e => update("status", e.target.value)}
                      style={inputStyle(errors.status)}>
                      <option value="">-- Select Status --</option>
                      <option value="planned">Planned</option>
                      <option value="ongoing">Ongoing</option>
                    </select>
                  </FormGroup>
                </div>

                {/* ── LOCATION ── */}
                <SectionDivider icon="fa-map-marker-alt" label="Location & Facility" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Health Facility" required error={errors.facility}>
                    <select value={form.facility} onChange={e => update("facility", e.target.value)}
                      style={inputStyle(errors.facility)}>
                      <option value="">-- Select Facility --</option>
                      {FACILITIES.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                  </FormGroup>
                  <FormGroup label="Ward / Location" required error={errors.ward}>
                    <select value={form.ward} onChange={e => update("ward", e.target.value)}
                      style={inputStyle(errors.ward)}>
                      <option value="">-- Select Ward --</option>
                      {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </FormGroup>
                </div>

                {/* ── TIMELINE ── */}
                <SectionDivider icon="fa-calendar-alt" label="Project Timeline" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Start Date" required error={errors.startDate}>
                    <input type="date" value={form.startDate}
                      onChange={e => update("startDate", e.target.value)}
                      style={inputStyle(errors.startDate)} />
                  </FormGroup>
                  <FormGroup label="End Date" required error={errors.endDate}>
                    <input type="date" value={form.endDate}
                      onChange={e => update("endDate", e.target.value)}
                      style={inputStyle(errors.endDate)} />
                  </FormGroup>
                  <FormGroup label="Duration (auto-calculated)">
                    <input type="text" value={calcDuration(form.startDate, form.endDate)}
                      readOnly placeholder="Select dates above"
                      style={{ ...inputStyle(false), background: "#F3F6F3", color: "#6B8070" }} />
                  </FormGroup>
                </div>

                {/* ── BUDGET ── */}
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
                        color: "#1B5E20", display: "flex", alignItems: "center",
                        gap: 6, marginTop: 6
                      }}>
                        <i className="fas fa-check-circle"></i>
                        {formatBudget(form.budget)}
                      </div>
                    )}
                  </div>
                  <FormGroup label="Funding Source" optional>
                    <select value={form.fundingSource}
                      onChange={e => update("fundingSource", e.target.value)}
                      style={inputStyle(false)}>
                      <option value="">-- Select Funding Source --</option>
                      {FUNDING_SOURCES.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </FormGroup>
                </div>

                {/* ── ASSIGNMENT ── */}
                <SectionDivider icon="fa-user-tie" label="Project Assignment" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                  <FormGroup label="Assign Coordinator" optional>
                    <select value={form.coordinator}
                      onChange={e => update("coordinator", e.target.value)}
                      style={inputStyle(false)}>
                      <option value="">-- Select Coordinator --</option>
                      {COORDINATORS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </FormGroup>
                  <div>
                    <label style={labelStyle}>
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

                {/* ── DESCRIPTION ── */}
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
                <button onClick={handleReset}
                  style={{
                    background: "#fff", border: "1.5px solid #D4DDD4", color: "#6B8070",
                    padding: "0.55rem 1.2rem", borderRadius: 8, fontSize: "0.83rem", fontWeight: 600,
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                    fontFamily: "'DM Sans',sans-serif"
                  }}>
                  <i className="fas fa-redo"></i> Reset Form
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
                  <button onClick={handleSubmit}
                    style={{
                      background: "#1B5E20", color: "#fff", border: "none",
                      padding: "0.55rem 1.4rem", borderRadius: 8, fontSize: "0.83rem", fontWeight: 600,
                      cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                      fontFamily: "'DM Sans',sans-serif"
                    }}>
                    <i className={`fas ${isEdit ? "fa-save" : "fa-plus-circle"}`}></i>
                    {isEdit ? "Update Project" : "Save Project"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
