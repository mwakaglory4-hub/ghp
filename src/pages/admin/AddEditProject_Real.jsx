import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../../api/axios";

const WARDS = [
  "Kaloleni", "Kimandolu", "Kati", "Ngarenaro", "Sekei",
  "Themi", "Elerai", "Olasiti", "Oloirien", "Engutoto",
  "Daraja Mbili", "Lemara", "Moshono",
];

function calcDuration(start, end) {
  if (!start || !end) return "";
  const s = new Date(start), e = new Date(end);
  if (e <= s) return " ⚠ End date must be after start date";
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
  funder_id: "", coordinator_id: "", progress: 0, description: "",
};

// FIXED: Tumetoa FormGroup na inputStyle nje ya Component kuu! 
// Hii inazuia kabisa React kuunda upya input kila herufi inayochapwa, na kuondoa tatizo la cursor kushift/kutoka.
const FormGroup = ({ label, required, error, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>
      {label} {required && <span style={{ color: "#C62828" }}>*</span>}
    </label>
    {children}
    {error && <span style={{ color: "#C62828", fontSize: "0.72rem", marginTop: 2, fontWeight: 500 }}><i className="fas fa-exclamation-circle" style={{ marginRight: 4 }}></i>{error}</span>}
  </div>
);

const inputStyle = (hasError) => ({
  width: "100%",
  padding: "0.55rem 0.75rem",
  border: hasError ? "1.5px solid #C62828" : "1.5px solid #D4DDD4",
  borderRadius: 8,
  fontSize: "0.83rem",
  fontFamily: "'DM Sans',sans-serif",
  outline: "none",
  boxSizing: "border-box"
});

const SectionDivider = ({ icon, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "1.5rem 0 1rem" }}>
    <div style={{ flex: 1, height: 1, background: "#E8EDE8" }} />
    <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#6B8070", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "0.05em" }}>
      <i className={`fas ${icon}`} style={{ marginRight: 4 }}></i>{label}
    </div>
    <div style={{ flex: 1, height: 1, background: "#E8EDE8" }} />
  </div>
);

export default function AddEditProject() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation(); // FIXED: Kufuatilia mabadiliko ya URL/Njia
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [facilities, setFacilities] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [funders, setFunders] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [activeNav, setActiveNav] = useState(isEdit ? "All Projects" : "Add Project");

  // FIXED: Kusafisha au kuvuta data upya kila URL inapobadilika (kutoka Edit kwenda Add au kinyume chake)
  useEffect(() => {
    setSubmitted(false);
    setErrors({});
    if (!id) {
      // Kama hakuna ID, maana yake tupo "Add Project", safisha fomu papo hapo!
      setForm(EMPTY_FORM);
      setActiveNav("Add Project");
      fetchInitialData(false);
    } else {
      setActiveNav("All Projects");
      fetchInitialData(true);
    }
  }, [id, location.pathname]); // Sikiliza ID na Njia ya URL

  const fetchInitialData = async (shouldFetchProject) => {
    setFetchLoading(true);
    try {
      const [facilitiesRes, usersRes, fundersRes] = await Promise.all([
        api.get("/facilities"),
        api.get("/users"),
        api.get("/funders/list"),
      ]);

      setFacilities(facilitiesRes.data.facilities || []);
      setCoordinators(Array.isArray(usersRes.data) ? usersRes.data : []);
      setFunders(fundersRes.data.funders || []);

      if (shouldFetchProject && id) {
        const projectRes = await api.get(`/projects/${id}`);
        const p = projectRes.data.project;
        if (p) {
          setForm({
            project_name: p.project_name || "",
            project_type: p.project_type || "",
            status: p.status || "",
            facility_id: p.facility_id || "",
            ward: p.ward || "",
            start_date: p.start_date ? p.start_date.split("T")[0] : "",
            end_date: p.end_date ? p.end_date.split("T")[0] : "",
            budget: p.budget !== undefined && p.budget !== null ? p.budget.toString() : "",
            funder_id: p.funder_id || "",
            coordinator_id: p.coordinator_id || "",
            progress: p.progress || 0,
            description: p.description || "",
          });
        }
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
    if (!form.funder_id) newErrors.funder_id = "Please assign a funder for this project.";
    if (form.start_date && form.end_date && new Date(form.end_date) <= new Date(form.start_date))
      newErrors.end_date = "End date must be after start date.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    
    const dataToSend = {
      ...form,
      budget: parseFloat(form.budget),
      progress: parseInt(form.progress) || 0
    };

    try {
      if (isEdit) {
        await api.put(`/projects/${id}`, dataToSend);
      } else {
        await api.post("/projects", dataToSend);
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Error saving project:", err);
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response?.data?.message) {
        alert(`Error: ${err.response.data.message}`);
      } else {
        alert("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#F3F6F3" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: "4px solid #E8EDE8", borderTop: "4px solid #1B5E20", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 1rem" }}></div>
          <div style={{ color: "#6B8070", fontSize: "0.85rem" }}>Loading...</div>
        </div>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3" }}>
      {/* SIDEBAR */}
      <div style={{ width: 240, background: "#0D3B1F", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100, overflowY: "auto" }}>
        <div style={{ padding: "1rem 1.2rem", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 36, height: 36, background: "#F9A825", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#0D3B1F", fontSize: "0.9rem" }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{ color: "#fff", fontFamily: "'Playfair Display',serif", fontSize: "0.82rem", fontWeight: 700 }}>Arusha Health</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.58rem" }}>Monitoring System</div>
          </div>
        </div>
        <div style={{ margin: "0.7rem 1rem", padding: "0.32rem 0.7rem", background: "rgba(249,168,37,0.12)", border: "1px solid rgba(249,168,37,0.25)", borderRadius: 6, fontSize: "0.65rem", color: "#F9A825", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", textAlign: "center" }}>
          ⚙️ Administrator
        </div>
        {NAVITEMS.map(section => (
          <div key={section.section}>
            <div style={{ fontSize: "0.58rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,255,255,0.25)", padding: "0.7rem 1.2rem 0.25rem", fontWeight: 600 }}>
              {section.section}
            </div>
            {section.items.map(item => (
              <div key={item.label} onClick={() => { navigate(item.path); }}
                style={{ display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem", color: activeNav === item.label ? "#F9A825" : "rgba(255,255,255,0.6)", background: activeNav === item.label ? "rgba(249,168,37,0.1)" : "transparent", borderLeft: activeNav === item.label ? "3px solid #F9A825" : "3px solid transparent", fontSize: "0.8rem", fontWeight: 500, cursor: "pointer" }}>
                <i className={`fas ${item.icon}`} style={{ width: 15 }}></i>
                <span style={{ flex: 1 }}>{item.label}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, marginLeft: 240, display: "flex", flexDirection: "column" }}>
        <div style={{ background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            {isEdit ? "Edit Project" : "Add New Project"}
          </div>
        </div>

        <div style={{ padding: "1.5rem" }}>
          {submitted && (
            <div style={{ background: "linear-gradient(135deg,#0D3B1F,#1B5E20)", borderRadius: 14, padding: "2rem", textAlign: "center", marginBottom: "1rem" }}>
              <h3 style={{ color: "#fff", fontSize: "1.2rem" }}>Project {isEdit ? "Updated" : "Saved"} Successfully!</h3>
              <button onClick={() => navigate("/admin/projects")} style={{ marginTop: "1rem", padding: "0.55rem 1.2rem", background: "#F9A825", border: "none", color: "#0D3B1F", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}>
                View All Projects
              </button>
            </div>
          )}

          {!submitted && (
            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0", padding: "1.5rem" }}>
              <SectionDivider icon="fa-info-circle" label="Basic Information" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                <div style={{ gridColumn: "1/-1" }}>
                  <FormGroup label="Project Name" required error={errors.project_name}>
                    <input value={form.project_name} onChange={e => update("project_name", e.target.value)} style={inputStyle(errors.project_name)} />
                  </FormGroup>
                </div>
                
                <FormGroup label="Project Type" required error={errors.project_type}>
                  <select value={form.project_type} onChange={e => update("project_type", e.target.value)} style={inputStyle(errors.project_type)}>
                    <option value="">-- Select Project Type --</option>
                    <option value="construction">Construction</option>
                    <option value="equipment">Equipment Procurement</option>
                    <option value="campaign">Health Campaign</option>
                    <option value="renovation">Renovation</option>
                    <option value="other">Other</option>
                  </select>
                </FormGroup>

                <FormGroup label="Initial Status" required error={errors.status}>
                  <select value={form.status} onChange={e => update("status", e.target.value)} style={inputStyle(errors.status)}>
                    <option value="">-- Select Status --</option>
                    <option value="planned">Planned</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </FormGroup>
              </div>

              <SectionDivider icon="fa-map-marker-alt" label="Location" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                <FormGroup label="Health Facility" required error={errors.facility_id}>
                  <select value={form.facility_id} onChange={e => update("facility_id", e.target.value)} style={inputStyle(errors.facility_id)}>
                    <option value="">-- Select Facility --</option>
                    {facilities.map(f => <option key={f.id} value={f.id}>{f.facility_name}</option>)}
                  </select>
                </FormGroup>

                <FormGroup label="Ward" required error={errors.ward}>
                  <select value={form.ward} onChange={e => update("ward", e.target.value)} style={inputStyle(errors.ward)}>
                    <option value="">-- Select Ward --</option>
                    {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                  </select>
                </FormGroup>
              </div>

              <SectionDivider icon="fa-calendar-alt" label="Project Timeline" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                <FormGroup label="Start Date" required error={errors.start_date}>
                  <input type="date" value={form.start_date} onChange={e => update("start_date", e.target.value)} style={inputStyle(errors.start_date)} />
                </FormGroup>

                <FormGroup label="End Date" required error={errors.end_date}>
                  <input type="date" value={form.end_date} onChange={e => update("end_date", e.target.value)} style={inputStyle(errors.end_date)} />
                </FormGroup>

                <FormGroup label="Duration">
                  <input type="text" value={calcDuration(form.start_date, form.end_date)} readOnly style={{ ...inputStyle(false), background: "#F3F6F3" }} />
                </FormGroup>
              </div>

              <SectionDivider icon="fa-money-bill-wave" label="Budget" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                <FormGroup label="Total Budget (TSh)" required error={errors.budget}>
                  {/* FIXED: Hapa sasa input inatumia 'value' bila kutikisa msimamo wa cursor */}
                  <input type="number" value={form.budget} onChange={e => update("budget", e.target.value)} placeholder="e.g. 50000000" style={inputStyle(errors.budget)} />
                  {form.budget && <div style={{ fontSize: "0.75rem", color: "#1B5E20", marginTop: 4, fontWeight: 500 }}>Preview: {formatBudget(form.budget)}</div>}
                </FormGroup>
              </div>

              <SectionDivider icon="fa-user-tie" label="Management" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem", marginBottom: "1.2rem" }}>
                <FormGroup label="Funder" required error={errors.funder_id}>
                  <select value={form.funder_id} onChange={e => update("funder_id", e.target.value)} style={inputStyle(errors.funder_id)}>
                    <option value="">-- Select Funder --</option>
                    {funders.map(f => <option key={f.id} value={f.id}>{f.funder_name || f.name}</option>)}
                  </select>
                </FormGroup>

                <FormGroup label="Coordinator" error={errors.coordinator_id}>
                  <select value={form.coordinator_id} onChange={e => update("coordinator_id", e.target.value)} style={inputStyle(errors.coordinator_id)}>
                    <option value="">-- Select Coordinator --</option>
                    {coordinators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </FormGroup>
              </div>

              <div style={{ marginTop: "2rem", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                <button type="button" onClick={handleSubmit} disabled={loading} style={{ padding: "0.6rem 2rem", background: "#1B5E20", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
                  {loading ? "Saving..." : isEdit ? "Update Project" : "Save Project"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}