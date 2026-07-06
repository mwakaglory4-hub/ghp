// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../../api/axios";

// const STATUS_COLOR = {
//     planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0", label: "Planned" },
//     ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50", label: "Ongoing" },
//     completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0", label: "Completed" },
//     overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350", label: "Overdue" },
// };

// const TYPE_ICONS = {
//     construction: { icon: "fa-hard-hat", label: "Construction" },
//     equipment: { icon: "fa-tools", label: "Equipment" },
//     campaign: { icon: "fa-bullhorn", label: "Campaign" },
//     renovation: { icon: "fa-paint-roller", label: "Renovation" },
//     other: { icon: "fa-project-diagram", label: "Other" },
// };

// function fmt(n) {
//     if (!n) return "TSh 0";
//     const num = parseFloat(n);
//     if (num >= 1e9) return `TSh ${(num / 1e9).toFixed(2)} Billion`;
//     if (num >= 1e6) return `TSh ${(num / 1e6).toFixed(2)} Million`;
//     return `TSh ${num.toLocaleString()}`;
// }

// export default function FunderDashboard() {
//     const navigate = useNavigate();

//     // States
//     const [isLoggedIn, setIsLoggedIn] = useState(false);
//     const [loginLoading, setLoginLoading] = useState(false);
//     const [email, setEmail] = useState("");
//     const [password, setPassword] = useState("");
//     const [loginError, setLoginError] = useState("");

//     const [funder, setFunder] = useState(null);
//     const [projects, setProjects] = useState([]);
//     const [stats, setStats] = useState({
//         total: 0, ongoing: 0, completed: 0, planned: 0, overdue: 0,
//         total_budget: 0, total_spent: 0, total_progress: 0
//     });

//     const [loading, setLoading] = useState(false);
//     const [selectedProject, setSelectedProject] = useState(null);
//     const [searchTerm, setSearchTerm] = useState("");
//     const [statusFilter, setStatusFilter] = useState("");

//     // Check auth on mount
//     useEffect(() => {
//         const token = localStorage.getItem("funderToken");
//         const storedFunder = localStorage.getItem("funderData");
//         if (token && storedFunder) {
//             setIsLoggedIn(true);
//             const fData = JSON.parse(storedFunder);
//             setFunder(fData);
//             fetchFunderProjects(fData.id);
//         }
//     }, []);

//     // ── LOGIN HANDLER ──
//     const handleLogin = async (e) => {
//         e.preventDefault();
//         setLoginLoading(true);
//         setLoginError("");
//         try {
//             const res = await api.post("/funders/login", { email, password });
//             if (res.data.success) {
//                 localStorage.setItem("funderToken", res.data.token || "");
//                 localStorage.setItem("funderData", JSON.stringify(res.data.funder));
//                 setFunder(res.data.funder);
//                 setIsLoggedIn(true);
//                 fetchFunderProjects(res.data.funder.id);
//             } else {
//                 setLoginError(res.data.message || "Invalid credentials.");
//             }
//         } catch (err) {
//             console.error(err);
//             setLoginError(err.response?.data?.message || "Login failed. Check your connection.");
//         } finally {
//             setLoginLoading(false);
//         }
//     };

//     // ── LOGOUT HANDLER ──
//     const handleLogout = () => {
//         localStorage.removeItem("funderToken");
//         localStorage.removeItem("funderData");
//         setIsLoggedIn(false);
//         setFunder(null);
//         setProjects([]);
//     };

//     // ── FETCH FUNDER PROJECTS (WITH TOKEN FIXED) ──
//     const fetchFunderProjects = async (funderId) => {
//         setLoading(true);
//         try {
//             const token = localStorage.getItem("funderToken");
            
//             // FIXED: Tunasafirisha headers zenye token ili backend ituruhusu kuchukua data
//             const res = await api.get(`/funders/${funderId}/projects`, {
//                 headers: {
//                     Authorization: `Bearer ${token}`
//                 }
//             });
            
//             const fetchedProjects = res.data.projects || [];
//             setProjects(fetchedProjects);

//             // Mahesabu ya stats kutokana na miradi ya huyu funder pekee
//             const s = {
//                 total: fetchedProjects.length,
//                 ongoing: fetchedProjects.filter(p => p.status === "ongoing").length,
//                 completed: fetchedProjects.filter(p => p.status === "completed").length,
//                 planned: fetchedProjects.filter(p => p.status === "planned").length,
//                 overdue: fetchedProjects.filter(p => p.status === "overdue").length,
//                 total_budget: fetchedProjects.reduce((a, p) => a + parseFloat(p.budget || 0), 0),
//                 total_spent: fetchedProjects.reduce((a, p) => a + parseFloat(p.spent_amount || 0), 0),
//                 total_progress: fetchedProjects.length > 0
//                     ? Math.round(fetchedProjects.reduce((a, p) => a + (p.progress || 0), 0) / fetchedProjects.length)
//                     : 0
//             };
//             setStats(s);
//         } catch (err) {
//             console.error("Error fetching funder projects:", err);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // Filter projects based on search or select inputs
//     const filteredProjects = projects.filter(p => {
//         const matchesSearch = p.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//             p.ward?.toLowerCase().includes(searchTerm.toLowerCase());
//         const matchesStatus = statusFilter === "" || p.status === statusFilter;
//         return matchesSearch && matchesStatus;
//     });

//     // ── MUONEKANO WA LOGIN WINDOW ──
//     if (!isLoggedIn) {
//         return (
//             <div style={{
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 minHeight: "100vh", background: "#F3F6F3", padding: "1rem", fontFamily: "'DM Sans', sans-serif"
//             }}>
//                 <div style={{
//                     width: "100%", maxWidth: 420, background: "#ffffff",
//                     borderRadius: 16, border: "1px solid #E0E8E0", boxShadow: "0 10px 25px rgba(13,59,31,0.05)",
//                     padding: "2.5rem 2rem"
//                 }}>
//                     <div style={{ textAlign: "center", marginBottom: "2rem" }}>
//                         <div style={{
//                             width: 50, height: 50, background: "#F9A825", borderRadius: 12,
//                             display: "flex", alignItems: "center", justifyContent: "center",
//                             color: "#0D3B1F", fontSize: "1.3rem", margin: "0 auto 1rem"
//                         }}>
//                             <i className="fas fa-hand-holding-usd"></i>
//                         </div>
//                         <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#0D3B1F", margin: 0 }}>
//                             Funder Portal
//                         </h2>
//                         <p style={{ color: "#6B8070", fontSize: "0.82rem", marginTop: 4 }}>
//                             Arusha Health Projects Monitoring System
//                         </p>
//                     </div>

//                     <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
//                         {loginError && (
//                             <div style={{
//                                 padding: "0.65rem 0.8rem", background: "#FFEBEE", border: "1px solid #FFCDD2",
//                                 borderRadius: 8, color: "#B71C1C", fontSize: "0.78rem", fontWeight: 500
//                             }}>
//                                 <i className="fas fa-exclamation-circle" style={{ marginRight: 6 }}></i>{loginError}
//                             </div>
//                         )}

//                         <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
//                             <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>Funder Email</label>
//                             <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
//                                 placeholder="funder@organization.org"
//                                 style={{
//                                     width: "100%", padding: "0.65rem 0.85rem", border: "1.5px solid #D4DDD4",
//                                     borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
//                                 }} />
//                         </div>

//                         <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
//                             <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>Access Password</label>
//                             <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
//                                 placeholder="••••••••"
//                                 style={{
//                                     width: "100%", padding: "0.65rem 0.85rem", border: "1.5px solid #D4DDD4",
//                                     borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
//                                 }} />
//                         </div>

//                         <button type="submit" disabled={loginLoading} style={{
//                             width: "100%", padding: "0.7rem", background: "#1B5E20", color: "#fff",
//                             border: "none", borderRadius: 8, fontSize: "0.88rem", fontWeight: 600,
//                             cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
//                             marginTop: "0.5rem"
//                         }}>
//                             {loginLoading ? (
//                                 <>
//                                     <div style={{
//                                         width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)",
//                                         borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.6s linear infinite"
//                                     }}></div>
//                                     Verifying...
//                                 </>
//                             ) : "Sign In to Portal"}
//                         </button>
//                     </form>
//                 </div>
//                 <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
//             </div>
//         );
//     }

//     // ── MAIN DASHBOARD VIEW ──
//     return (
//         <div style={{ minHeight: "100vh", background: "#F3F6F3", fontFamily: "'DM Sans', sans-serif" }}>
//             {/* Header */}
//             <header style={{
//                 background: "#0D3B1F", color: "#fff", padding: "1rem 2rem",
//                 display: "flex", alignItems: "center", justifyContent: "space-between",
//                 position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
//             }}>
//                 <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//                     <div style={{
//                         width: 34, height: 34, background: "#F9A825", borderRadius: 8,
//                         display: "flex", alignItems: "center", justifyContent: "center", color: "#0D3B1F"
//                     }}>
//                         <i className="fas fa-hand-holding-usd"></i>
//                     </div>
//                     <div>
//                         <div style={{ fontSize: "0.95rem", fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>
//                             {funder?.funder_name || funder?.name || "Funder"} Portal
//                         </div>
//                         <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.5)" }}>Arusha Health Infrastructure Investment</div>
//                     </div>
//                 </div>

//                 <button onClick={handleLogout} style={{
//                     padding: "0.45rem 1rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
//                     color: "#fff", borderRadius: 6, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6
//                 }}>
//                     <i className="fas fa-sign-out-alt"></i> Logout
//                 </button>
//             </header>

//             {/* Dashboard Content Container */}
//             <main style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
//                 {/* Stats Grid */}
//                 <div style={{
//                     display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//                     gap: "1.2rem", marginBottom: "2rem"
//                 }}>
//                     <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0" }}>
//                         <div style={{ fontSize: "0.75rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase" }}>Sponsored Projects</div>
//                         <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0D3B1F", marginTop: 4 }}>{stats.total}</div>
//                         <div style={{ display: "flex", gap: 10, fontSize: "0.7rem", color: "#6B8070", marginTop: 6 }}>
//                             <span>🏁 {stats.planned} Planned</span>
//                             <span>⚡ {stats.ongoing} Active</span>
//                         </div>
//                     </div>

//                     <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0" }}>
//                         <div style={{ fontSize: "0.75rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase" }}>Total Investment Value</div>
//                         <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#1B5E20", marginTop: 6 }}>{fmt(stats.total_budget)}</div>
//                         <div style={{ fontSize: "0.7rem", color: "#C62828", marginTop: 6 }}>
//                             <i className="fas fa-exclamation-triangle"></i> {stats.overdue} Overdue Projects
//                         </div>
//                     </div>

//                     <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0" }}>
//                         <div style={{ fontSize: "0.75rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase" }}>Average Portfolio Progress</div>
//                         <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "#F9A825", marginTop: 4 }}>{stats.total_progress}%</div>
//                         <div style={{ width: "100%", height: 5, background: "#E8EDE8", borderRadius: 3, marginTop: 10, overflow: "hidden" }}>
//                             <div style={{ width: `${stats.total_progress}%`, height: "100%", background: "#F9A825" }} />
//                         </div>
//                     </div>
//                 </div>

//                 {/* Filters and List view layout */}
//                 <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.5rem", alignItems: "start" }}>
//                     {/* Project Grid Column */}
//                     <div>
//                         {/* Search and Filters */}
//                         <div style={{
//                             display: "flex", gap: "1rem", background: "#fff", padding: "0.8rem 1rem",
//                             borderRadius: 12, border: "1px solid #E0E8E0", marginBottom: "1rem"
//                         }}>
//                             <div style={{ flex: 1, position: "relative" }}>
//                                 <i className="fas fa-search" style={{ position: "absolute", left: 12, top: 11, color: "#A0B0A5", fontSize: "0.85rem" }}></i>
//                                 <input type="text" placeholder="Search project name or ward..."
//                                     value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
//                                     style={{
//                                         width: "100%", padding: "0.5rem 0.8rem 0.5rem 2.2rem", border: "1px solid #D4DDD4",
//                                         borderRadius: 8, fontSize: "0.82rem", outline: "none", boxSizing: "border-box"
//                                     }} />
//                             </div>

//                             <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
//                                 style={{
//                                     padding: "0.5rem 1rem", border: "1px solid #D4DDD4", borderRadius: 8,
//                                     fontSize: "0.82rem", background: "#fff", outline: "none"
//                                 }}>
//                                 <option value="">All Statuses</option>
//                                 <option value="planned">Planned</option>
//                                 <option value="ongoing">Ongoing</option>
//                                 <option value="completed">Completed</option>
//                                 <option value="overdue">Overdue</option>
//                             </select>
//                         </div>

//                         {/* Projects Grid List */}
//                         {loading ? (
//                             <div style={{ padding: "4rem", textAlign: "center", color: "#6B8070" }}>
//                                 <div style={{
//                                     width: 32, height: 32, border: "3px solid #E8EDE8", borderTop: "3px solid #1B5E20",
//                                     borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
//                                 }}></div>
//                                 Loading investments data...
//                             </div>
//                         ) : filteredProjects.length === 0 ? (
//                             <div style={{
//                                 background: "#fff", padding: "3rem", textAlign: "center",
//                                 borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070", fontSize: "0.85rem"
//                             }}>
//                                 <i className="fas fa-folder-open" style={{ fontSize: "2rem", color: "#D4DDD4", marginBottom: "0.8rem", display: "block" }}></i>
//                                 No projects found matching your criteria.
//                             </div>
//                         ) : (
//                             <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
//                                 {filteredProjects.map(p => (
//                                     <div key={p.id} onClick={() => setSelectedProject(p)}
//                                         style={{
//                                             background: "#fff", padding: "1.2rem", borderRadius: 12, border: selectedProject?.id === p.id ? "2px solid #1B5E20" : "1px solid #E0E8E0",
//                                             cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center",
//                                             transition: "transform 0.15s, box-shadow 0.15s", boxShadow: selectedProject?.id === p.id ? "0 4px 12px rgba(0,0,0,0.04)" : "none"
//                                         }}>
//                                         <div style={{ display: "flex", gap: 12, alignItems: "start" }}>
//                                             <div style={{
//                                                 width: 36, height: 36, background: "#F3F6F3", borderRadius: 8,
//                                                 display: "flex", alignItems: "center", justifyContent: "center", color: "#1B5E20"
//                                             }}>
//                                                 <i className={`fas ${TYPE_ICONS[p.project_type]?.icon || 'fa-project-diagram'}`}></i>
//                                             </div>
//                                             <div>
//                                                 <h4 style={{ margin: 0, fontSize: "0.9rem", color: "#0D1F0F" }}>{p.project_name}</h4>
//                                                 <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4, fontSize: "0.75rem", color: "#6B8070" }}>
//                                                     <span><i className="fas fa-map-marker-alt"></i> {p.facility?.facility_name || "Facility"}, {p.ward} Ward</span>
//                                                     <span>•</span>
//                                                     <span>Budget: <strong>{fmt(p.budget)}</strong></span>
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
//                                             {/* Progress Info */}
//                                             <div style={{ textAlign: "right" }}>
//                                                 <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0D1F0F" }}>{p.progress || 0}%</span>
//                                                 <div style={{ width: 60, height: 4, background: "#E8EDE8", borderRadius: 2, marginTop: 4, overflow: "hidden" }}>
//                                                     {/* FIXED: Progress bar dynamic color kulingana na status */}
//                                                     <div style={{ width: `${p.progress || 0}%`, height: "100%", background: STATUS_COLOR[p.status]?.bar || "#4CAF50" }} />
//                                                 </div>
//                                             </div>

//                                             {/* Status Badge */}
//                                             <span style={{
//                                                 padding: "0.25rem 0.6rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 600,
//                                                 background: STATUS_COLOR[p.status]?.bg || "#F3F6F3",
//                                                 color: STATUS_COLOR[p.status]?.color || "#6B8070"
//                                             }}>
//                                                 {STATUS_COLOR[p.status]?.label || p.status}
//                                             </span>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         )}
//                     </div>

//                     {/* Detailed Sidebar Panel Column */}
//                     <div>
//                         {!selectedProject ? (
//                             <div style={{
//                                 background: "rgba(255,255,255,0.5)", border: "1px dashed #C8D3C8",
//                                 borderRadius: 12, padding: "3rem 1.5rem", textAlign: "center", color: "#6B8070", fontSize: "0.82rem"
//                             }}>
//                                 Select a project from the list to view comprehensive real-time investment progress and metrics.
//                             </div>
//                         ) : (
//                             <div style={{
//                                 background: "#fff", border: "1px solid #E0E8E0", borderRadius: 12,
//                                 padding: "1.5rem", position: "sticky", top: 78
//                             }}>
//                                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
//                                     <span style={{
//                                         padding: "0.25rem 0.6rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 600,
//                                         background: STATUS_COLOR[selectedProject.status]?.bg,
//                                         color: STATUS_COLOR[selectedProject.status]?.color
//                                     }}>
//                                         {STATUS_COLOR[selectedProject.status]?.label}
//                                     </span>
//                                     <button onClick={() => setSelectedProject(null)} style={{ border: "none", background: "none", color: "#A0B0A5", cursor: "pointer" }}>
//                                         <i className="fas fa-times"></i>
//                                     </button>
//                                 </div>

//                                 <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.05rem", fontFamily: "'Playfair Display', serif", color: "#0D3B1F" }}>
//                                     {selectedProject.project_name}
//                                 </h3>

//                                 <p style={{ fontSize: "0.8rem", color: "#6B8070", margin: "0 0 1.2rem 0", lineHeight: 1.4 }}>
//                                     {selectedProject.description || "No project description listed."}
//                                 </p>

//                                 {/* Progress Metrics Block */}
//                                 <div style={{ marginBottom: "1.2rem", background: "#F3F6F3", padding: "1rem", borderRadius: 8 }}>
//                                     <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
//                                         <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#3A4F3C" }}>Project Progress</span>
//                                         {/* FIXED: Dynamic color kwa ajili ya asilimia ya text */}
//                                         <span style={{ fontSize: "0.85rem", fontWeight: 700, color: STATUS_COLOR[selectedProject.status]?.color || "#1B5E20" }}>
//                                             {selectedProject.progress || 0}%
//                                         </span>
//                                     </div>
//                                     <div style={{ width: "100%", height: 6, background: "#E0E8E0", borderRadius: 3, overflow: "hidden" }}>
//                                         {/* FIXED: Dynamic color kwa ajili ya background bar ya mradi uliochaguliwa */}
//                                         <div style={{ width: `${selectedProject.progress || 0}%`, height: "100%", background: STATUS_COLOR[selectedProject.status]?.bar || "#4CAF50" }} />
//                                     </div>
//                                 </div>

//                                 {/* Financial Summary */}
//                                 <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", paddingBottom: "1.2rem", borderBottom: "1px solid #E8EDE8", marginBottom: "1rem" }}>
//                                     <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
//                                         <span style={{ color: "#6B8070" }}>Allocated Budget</span>
//                                         <span style={{ fontWeight: 600, color: "#0D1F0F" }}>{fmt(selectedProject.budget)}</span>
//                                     </div>
//                                     <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
//                                         <span style={{ color: "#6B8070" }}>Funds Spent</span>
//                                         <span style={{ fontWeight: 600, color: "#1B5E20" }}>{fmt(selectedProject.spent_amount || 0)}</span>
//                                     </div>
//                                 </div>

//                                 {/* Meta details list */}
//                                 <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.8rem", color: "#6B8070" }}>
//                                     <div><i className="fas fa-calendar-alt" style={{ width: 16 }}></i> Start Date: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.start_date ? new Date(selectedProject.start_date).toLocaleDateString() : "-"}</span></div>
//                                     <div><i className="fas fa-calendar-check" style={{ width: 16 }}></i> Expected End: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.end_date ? new Date(selectedProject.end_date).toLocaleDateString() : "-"}</span></div>
//                                     <div><i className="fas fa-clinic-medical" style={{ width: 16 }}></i> Facility: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.facility?.facility_name}</span></div>
//                                     <div><i className="fas fa-map-signs" style={{ width: 16 }}></i> Location Ward: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.ward}</span></div>
//                                 </div>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </main>
//         </div>
//     );
// }