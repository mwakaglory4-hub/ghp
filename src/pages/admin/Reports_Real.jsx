import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
  planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
  ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
  completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
  overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

// Format kulingana na ukubwa wa fedha (Billion, Million, au Elfu)
function fmt(n) {
  if (!n) return "TSh 0";

  let actualNumber = 0;
  if (typeof n === 'object') {
    actualNumber = n.allocated_amount || n.amount || n.spent_amount || 0;
  } else {
    actualNumber = n;
  }

  actualNumber = Number(actualNumber);
  if (isNaN(actualNumber) || actualNumber === 0) return "TSh 0";

  if (actualNumber >= 1e9) return `TSh ${(actualNumber / 1e9).toFixed(1)}B`;
  if (actualNumber >= 1e6) return `TSh ${(actualNumber / 1e6).toFixed(0)}M`;
  return `TSh ${actualNumber.toLocaleString()}`;
}

function Badge({ status }) {
  const s = STATUS_COLOR[status] || STATUS_COLOR.planned;
  return (
    <span style={{
      background: s.bg, color: s.color, fontSize: "0.62rem",
      fontWeight: 700, padding: "2px 8px", borderRadius: 12,
      textTransform: "uppercase", whiteSpace: "nowrap"
    }}>{status}</span>
  );
}

export default function Reports() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    total: 0, planned: 0, ongoing: 0, completed: 0, overdue: 0, total_budget: 0
  });
  const [loading, setLoading] = useState(true);
  const [statusF, setStatusF] = useState("");
  const [wardF, setWardF] = useState("");
  const [typeF, setTypeF] = useState("");

  // ✨ Tumeongeza State kwa ajili ya Funder Filter na Orodha ya Funders
  const [funderF, setFunderF] = useState("");
  const [funders, setFunders] = useState([]);

  const [printing, setPrinting] = useState(false);
  const [activeNav, setActiveNav] = useState("Reports");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ✨ Tumeongeza funderF hapa ili ripoti ijirudishe upya kila Funder akibadilishwa
  useEffect(() => { fetchReportData(); }, [statusF, wardF, typeF, funderF]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusF) params.status = statusF;
      if (wardF) params.ward = wardF;
      if (typeF) params.type = typeF;
      if (funderF) params.funding_source = funderF; // ✨ Inatuma filter ya funder kwenda backend

      const [projectsRes, statsRes, fundersRes] = await Promise.all([
        api.get("/projects", { params }),
        api.get("/projects/stats"),
        api.get("/admin/funders"), // ✨ Tunavuta funders waliopo kwenye database
      ]);

      setProjects(projectsRes.data.projects || []);
      setStats(statsRes.data.stats || {});

      if (fundersRes.data && fundersRes.data.success) {
        setFunders(fundersRes.data.funders || []);
      }
    } catch (err) {
      console.error("Error fetching report data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 300);
  };

  const totalBudget = projects.reduce((a, p) => {
    const amt = p.budget
      ? (p.budget.allocated_amount || p.budget.amount || 0)
      : (p.allocated_amount || p.amount || 0);
    return a + parseFloat(amt);
  }, 0);

  const totalSpent = projects.reduce((a, p) => {
    const spent = p.budget
      ? (p.budget.spent_amount || 0)
      : (p.spent_amount || 0);
    return a + parseFloat(spent);
  }, 0);

  const totalRemaining = totalBudget - totalSpent;

  const avgProgress = projects.length
    ? Math.round(projects.reduce((a, p) => a + (p.progress || 0), 0) / projects.length) : 0;

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) { }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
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
        { icon: "fa-users", label: "User Management", path: "/admin/users" }, { icon: "fa-hand-holding-usd", label: "Funders Management", path: "/admin/funders" }, { icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs", badge: 3 },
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
    <div style={{ display: "flex", width: "100vw", minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", background: "#F3F6F3", overflowX: "hidden" }}>

      {/* SIDEBAR */}
      <div style={{
        width: 240, background: "#0D3B1F", display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100, overflowY: "auto"
      }}>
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
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* MAIN CONTAINER */}
      <div style={{ flex: 1, marginLeft: 240, width: "calc(100vw - 240px)", display: "flex", flexDirection: "column" }}>

        {/* TOP BAR */}
        <div style={{ background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, width: "100%" }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>System Reports</div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3", borderRadius: 20, padding: "0.3rem 0.9rem" }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name}</span>
            </div>
          </div>
        </div>

        {/* CONTENT AREA */}
        <div style={{ padding: "1.5rem", width: "100%", boxSizing: "border-box" }}>

          {/* HEADER SECT */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", width: "100%" }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.4rem", color: "#0D1F0F", margin: 0 }}>Financial & Progress Reports</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070" }}>Summary of resource utilization across all wards</p>
            </div>
            <button onClick={handlePrint} style={{ background: "#1B5E20", color: "#fff", border: "none", padding: "0.5rem 1.2rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
              <i className="fas fa-print"></i> Generate PDF / Print
            </button>
          </div>

          {/* STATS CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem", marginBottom: "1.5rem", width: "100%" }}>
            <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 10, border: "1px solid #E0E8E0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ fontSize: "0.72rem", color: "#6B8070", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.02em" }}>Total Budget Allocated</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#1B5E20", marginTop: 4 }}>{fmt(totalBudget)}</div>
            </div>
            <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 10, border: "1px solid #E0E8E0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ fontSize: "0.72rem", color: "#6B8070", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.02em" }}>Total Funds Spent</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#B71C1C", marginTop: 4 }}>{fmt(totalSpent)}</div>
            </div>
            <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 10, border: "1px solid #E0E8E0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ fontSize: "0.72rem", color: "#6B8070", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.02em" }}>Remaining Balance</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#1565C0", marginTop: 4 }}>{fmt(totalRemaining)}</div>
            </div>
            <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 10, border: "1px solid #E0E8E0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
              <div style={{ fontSize: "0.72rem", color: "#6B8070", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.02em" }}>Average Progress</div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#6A1B9A", marginTop: 4 }}>{avgProgress}%</div>
            </div>
          </div>

          {/* FILTERS */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", padding: "1.2rem", marginBottom: "1.5rem", display: "flex", gap: "1rem", width: "100%", boxSizing: "border-box", alignItems: "center", flexWrap: "wrap" }}>
            <select value={statusF} onChange={e => setStatusF(e.target.value)} style={{ flex: 1, minWidth: "150px", padding: "0.6rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", background: "#fff", color: "#3A4F3C", outline: "none" }}>
              <option value="">Filter by Status (All)</option>
              <option value="planned">Planned</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>

            <select value={wardF} onChange={e => setWardF(e.target.value)} style={{ flex: 1, minWidth: "150px", padding: "0.6rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", background: "#fff", color: "#3A4F3C", outline: "none" }}>
              <option value="">Filter by Ward (All)</option>
              <option value="Kaloleni">Kaloleni</option>
              <option value="Kati">Kati</option>
              <option value="Ngarenaro">Ngarenaro</option>
              <option value="Sekei">Sekei</option>
              <option value="Themi">Themi</option>
              <option value="Elerai">Elerai</option>
              <option value="Engutoto">Engutoto</option>
            </select>

            <select value={typeF} onChange={e => setTypeF(e.target.value)} style={{ flex: 1, minWidth: "150px", padding: "0.6rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", background: "#fff", color: "#3A4F3C", outline: "none" }}>
              <option value="">Filter by Type (All)</option>
              <option value="construction">Construction</option>
              <option value="equipment">Equipment</option>
              <option value="campaign">Campaign</option>
              <option value="renovation">Renovation</option>
            </select>

            {/* ✨ MPYA: Dropdown ya kuchuja ripoti kwa misingi ya Wafadhili waliopo kwenye Database */}
            <select value={funderF} onChange={e => setFunderF(e.target.value)} style={{ flex: 1, minWidth: "150px", padding: "0.6rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", background: "#fff", color: "#3A4F3C", outline: "none" }}>
              <option value="">Filter by Funder (All)</option>
              {funders.map(f => (
                <option key={f.id} value={f.name}>{f.name}</option>
              ))}
            </select>

            <button onClick={() => { setStatusF(""); setWardF(""); setTypeF(""); setFunderF(""); }} style={{ padding: "0.6rem 1.2rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", background: "#fff", color: "#6B8070", cursor: "pointer", fontWeight: 500 }}>
              <i className="fas fa-times"></i> Clear Filters
            </button>
          </div>

          {/* DATA TABLE */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden", width: "100%", boxShadow: "0 1px 4px rgba(0,0,0,0.01)" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>Loading Report Data...</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <thead>
                  <tr style={{ background: "#F3F6F3", borderBottom: "2px solid #E0E8E0" }}>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "left", color: "#6B8070", fontWeight: 600 }}>#</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "left", color: "#6B8070", fontWeight: 600 }}>Project Name</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "left", color: "#6B8070", fontWeight: 600 }}>Ward</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "left", color: "#6B8070", fontWeight: 600 }}>Status</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "left", color: "#6B8070", fontWeight: 600 }}>Progress</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "right", color: "#6B8070", fontWeight: 600 }}>Budget</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "right", color: "#6B8070", fontWeight: 600 }}>Spent</th>
                    <th style={{ padding: "1rem 0.75rem", textAlign: "right", color: "#6B8070", fontWeight: 600 }}>Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>No data matching filters found.</td>
                    </tr>
                  ) : projects.map((p, i) => {
                    const b = p.budget
                      ? parseFloat(p.budget.allocated_amount || p.budget.amount || 0)
                      : parseFloat(p.allocated_amount || p.amount || 0);

                    const s = p.budget
                      ? parseFloat(p.budget.spent_amount || 0)
                      : parseFloat(p.spent_amount || 0);

                    const rem = b - s;

                    return (
                      <tr key={p.id} style={{ borderBottom: "1px solid #F3F6F3", transition: "background 0.2s" }}>
                        <td style={{ padding: "1rem 0.75rem", color: "#6B8070" }}>{i + 1}</td>
                        <td style={{ padding: "1rem 0.75rem", fontWeight: 700, color: "#000000" }}>{p.project_name}</td>
                        <td style={{ padding: "1rem 0.75rem", fontWeight: 600, color: "#000000" }}>{p.ward}</td>
                        <td style={{ padding: "1rem 0.75rem" }}><Badge status={p.status} /></td>
                        <td style={{ padding: "1rem 0.75rem", fontWeight: 700, color: "#000000" }}>{p.progress}%</td>
                        <td style={{ padding: "1rem 0.75rem", textAlign: "right", fontWeight: 600, color: "#1B5E20" }}>{fmt(b)}</td>
                        <td style={{ padding: "1rem 0.75rem", textAlign: "right", color: "#B71C1C" }}>{fmt(s)}</td>
                        <td style={{ padding: "1rem 0.75rem", textAlign: "right", color: "#1565C0", fontWeight: 600 }}>{fmt(rem)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}