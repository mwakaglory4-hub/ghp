import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const STATUS_COLOR = {
    planned: { bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0", label: "Planned" },
    ongoing: { bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50", label: "Ongoing" },
    completed: { bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0", label: "Completed" },
    overdue: { bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350", label: "Overdue" },
};

const TYPE_ICONS = {
    construction: { icon: "fa-hard-hat", label: "Construction" },
    equipment: { icon: "fa-tools", label: "Equipment" },
    campaign: { icon: "fa-bullhorn", label: "Campaign" },
    renovation: { icon: "fa-paint-roller", label: "Renovation" },
    other: { icon: "fa-project-diagram", label: "Other" },
};

const WARDS = [
    "All Wards", "Kaloleni", "Kimandolu", "Kati", "Ngarenaro", "Sekei",
    "Themi", "Elerai", "Olasiti", "Oloirien", "Engutoto", "Daraja Mbili",
    "Lemara", "Moshono",
];

function fmt(n) {
    if (!n) return "TSh 0";
    if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
    return `TSh ${n.toLocaleString()}`;
}

function Badge({ status }) {
    const s = STATUS_COLOR[status] || STATUS_COLOR.planned;
    return (
        <span style={{
            background: s.bg, color: s.color, fontSize: "0.65rem",
            fontWeight: 700, padding: "3px 10px", borderRadius: 12, textTransform: "uppercase"
        }}>
            {s.label}
        </span>
    );
}

export default function HomePage() {
    const navigate = useNavigate();

    // ── STATE ──
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState({ total: 0, ongoing: 0, completed: 0, overdue: 0, planned: 0, total_budget: 0 });
    const [loading, setLoading] = useState(true);
    const [ward, setWard] = useState("All Wards");
    const [typeF, setTypeF] = useState("");
    const [search, setSearch] = useState("");
    const [detailModal, setDetailModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [feedbackModal, setFeedbackModal] = useState(false);
    const [fbProjectId, setFbProjectId] = useState(null);
    const [fbProjectName, setFbProjectName] = useState("");
    const [feedbackForm, setFeedbackForm] = useState({
        citizen_name: "", comment: "", category: "general", rating: 5
    });
    const [fbLoading, setFbLoading] = useState(false);
    const [fbSuccess, setFbSuccess] = useState(false);
    const [fbError, setFbError] = useState("");
    const [mobileMenu, setMobileMenu] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [projectsRes, statsRes] = await Promise.all([
                api.get("/projects/public"),
                api.get("/projects/stats/public"),
            ]);
            setProjects(projectsRes.data.projects || []);
            setStats(statsRes.data.stats || {});
        } catch (err) {
            console.error("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ── FILTER PROJECTS ──
    const filtered = projects.filter(p => {
        const matchWard = ward === "All Wards" || p.ward === ward;
        const matchType = !typeF || p.project_type === typeF;
        const matchSearch = !search ||
            p.project_name?.toLowerCase().includes(search.toLowerCase()) ||
            p.ward?.toLowerCase().includes(search.toLowerCase()) ||
            p.facility?.facility_name?.toLowerCase().includes(search.toLowerCase());
        return matchWard && matchType && matchSearch;
    });

    // ── SUBMIT FEEDBACK ──
    const openFeedback = (project) => {
        setFbProjectId(project.id);
        setFbProjectName(project.project_name);
        setFeedbackForm({ citizen_name: "", comment: "", category: "general", rating: 5 });
        setFbSuccess(false);
        setFbError("");
        setFeedbackModal(true);
    };

    const submitFeedback = async () => {
        setFbError("");
        if (!feedbackForm.comment.trim()) { setFbError("Please write your feedback."); return; }

        setFbLoading(true);
        try {
            await api.post("/feedback/public", {
                project_id: fbProjectId,
                citizen_name: feedbackForm.citizen_name || null,
                comment: feedbackForm.comment,
                category: feedbackForm.category,
                rating: feedbackForm.rating,
            });
            setFbSuccess(true);
        } catch (err) {
            setFbError(err.response?.data?.message || "Failed to submit. Please try again.");
            console.error("Feedback error:", err);
        } finally {
            setFbLoading(false);
        }
    };

    const totalBudget = projects.reduce((a, p) => a + parseFloat(p.budget || 0), 0);

    return (
        <div style={{ fontFamily: "'DM Sans',sans-serif", minHeight: "100vh", background: "#F8FBF8" }}>

            {/* ── NAVBAR ── */}
            <nav style={{
                background: "#0D3B1F", position: "sticky", top: 0, zIndex: 1000,
                boxShadow: "0 2px 12px rgba(0,0,0,0.2)"
            }}>
                <div style={{
                    maxWidth: 1200, margin: "0 auto", padding: "0 1.5rem",
                    height: 64, display: "flex", alignItems: "center", justifyContent: "space-between"
                }}>
                    {/* Logo */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                            width: 40, height: 40, background: "#F9A825", borderRadius: 10,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "1.1rem", color: "#0D3B1F"
                        }}>
                            <i className="fas fa-heartbeat"></i>
                        </div>
                        <div>
                            <div style={{
                                color: "#fff", fontFamily: "'Playfair Display',serif",
                                fontSize: "0.95rem", fontWeight: 700, lineHeight: 1.1
                            }}>
                                Arusha Health Monitor
                            </div>
                            <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.6rem" }}>
                                City Council — Health Projects
                            </div>
                        </div>
                    </div>

                    {/* Nav Links */}
                    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                        {[
                            { label: "Home", href: "#home" },
                            { label: "Projects", href: "#projects" },
                            { label: "Stats", href: "#stats" },
                            { label: "About", href: "#about" },
                        ].map(l => (
                            <a key={l.label} href={l.href}
                                style={{
                                    color: "rgba(255,255,255,0.7)", fontSize: "0.85rem",
                                    textDecoration: "none", fontWeight: 500,
                                    transition: "color 0.2s"
                                }}
                                onMouseEnter={e => e.target.style.color = "#F9A825"}
                                onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.7)"}>
                                {l.label}
                            </a>
                        ))}
                        <button onClick={() => navigate("/funder/portal")}
                            style={{
                                background: "#F9A825", color: "#0D3B1F", border: "none",
                                padding: "0.45rem 1.1rem", borderRadius: 7, fontSize: "0.83rem",
                                fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                display: "flex", alignItems: "center", gap: 5
                            }}>
                            <i className="fas fa-wallet"></i> Funder Portal
                        </button>
                        <button onClick={() => navigate("/login")}
                            style={{
                                background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid #F9A825",
                                padding: "0.45rem 1.1rem", borderRadius: 7, fontSize: "0.83rem",
                                fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                display: "flex", alignItems: "center", gap: 5
                            }}>
                            <i className="fas fa-lock"></i> Admin Login
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── HERO ── */}
            < div id="home" style={{
                background: "linear-gradient(135deg,#0D3B1F 0%,#1B5E20 50%,#2E7D32 100%)",
                padding: "5rem 1.5rem", textAlign: "center", position: "relative", overflow: "hidden"
            }
            }>
                {/* Background circles */}
                {
                    [
                        { size: 400, top: -100, right: -100, opacity: 0.05 },
                        { size: 300, bottom: -80, left: -80, opacity: 0.07 },
                        { size: 200, top: "30%", left: "20%", opacity: 0.04 },
                    ].map((c, i) => (
                        <div key={i} style={{
                            position: "absolute", width: c.size, height: c.size,
                            borderRadius: "50%", background: "#F9A825",
                            top: c.top, right: c.right, bottom: c.bottom, left: c.left,
                            opacity: c.opacity, pointerEvents: "none"
                        }} />
                    ))
                }

                <div style={{ position: "relative", zIndex: 1, maxWidth: 750, margin: "0 auto" }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 8,
                        background: "rgba(249,168,37,0.15)", border: "1px solid rgba(249,168,37,0.3)",
                        borderRadius: 20, padding: "0.35rem 1rem", marginBottom: "1.5rem",
                        fontSize: "0.78rem", color: "#F9A825", fontWeight: 600
                    }}>
                        <i className="fas fa-map-marker-alt"></i>
                        Arusha City Council — Tanzania
                    </div>
                    <h1 style={{
                        fontFamily: "'Playfair Display',serif", color: "#fff",
                        fontSize: "2.8rem", lineHeight: 1.2, marginBottom: "1rem",
                        textShadow: "0 2px 20px rgba(0,0,0,0.2)"
                    }}>
                        Government Health Projects
                        <span style={{ display: "block", color: "#F9A825" }}>Transparency Portal</span>
                    </h1>
                    <p style={{
                        color: "rgba(255,255,255,0.7)", fontSize: "1rem", lineHeight: 1.7,
                        marginBottom: "2rem", maxWidth: 600, margin: "0 auto 2rem"
                    }}>
                        Track all health projects across Arusha's wards in real-time.
                        See progress, budgets, and submit your feedback to help improve
                        healthcare in your community.
                    </p>
                    <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                        <a href="#projects"
                            style={{
                                background: "#F9A825", color: "#0D3B1F", textDecoration: "none",
                                padding: "0.75rem 1.8rem", borderRadius: 9, fontSize: "0.95rem",
                                fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 7
                            }}>
                            <i className="fas fa-project-diagram"></i> View Projects
                        </a>
                        <a href="#feedback"
                            style={{
                                background: "rgba(255,255,255,0.1)", color: "#fff", textDecoration: "none",
                                padding: "0.75rem 1.8rem", borderRadius: 9, fontSize: "0.95rem", fontWeight: 600,
                                border: "1px solid rgba(255,255,255,0.2)",
                                display: "inline-flex", alignItems: "center", gap: 7
                            }}>
                            <i className="fas fa-comments"></i> Submit Feedback
                        </a>
                    </div>
                </div>
            </div >

            {/* ── STATS TICKER ── */}
            < div id="stats" style={{
                background: "#fff", borderBottom: "1px solid #E8EDE8",
                padding: "1rem 1.5rem"
            }}>
                <div style={{
                    maxWidth: 1200, margin: "0 auto",
                    display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: "1rem"
                }}>
                    {[
                        { icon: "fa-project-diagram", color: "#1B5E20", bg: "#E8F5E9", val: stats.total || 0, label: "Total Projects" },
                        { icon: "fa-spinner", color: "#1565C0", bg: "#E3F2FD", val: stats.ongoing || 0, label: "Ongoing" },
                        { icon: "fa-check-circle", color: "#6A1B9A", bg: "#F3E5F5", val: stats.completed || 0, label: "Completed" },
                        { icon: "fa-exclamation", color: "#C62828", bg: "#FFEBEE", val: stats.overdue || 0, label: "Overdue" },
                        { icon: "fa-money-bill-wave", color: "#E65100", bg: "#FFF3E0", val: fmt(totalBudget), label: "Total Budget" },
                    ].map(s => (
                        <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                            <div style={{
                                width: 42, height: 42, borderRadius: 10, background: s.bg,
                                color: s.color, display: "flex", alignItems: "center",
                                justifyContent: "center", fontSize: "1rem", flexShrink: 0
                            }}>
                                <i className={`fas ${s.icon}`}></i>
                            </div>
                            <div>
                                <div style={{
                                    fontFamily: "'Playfair Display',serif", fontSize: "1.3rem",
                                    fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                                }}>{s.val}</div>
                                <div style={{ fontSize: "0.7rem", color: "#6B8070" }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div >

            {/* ── PROJECTS SECTION ── */}
            < div id="projects" style={{ maxWidth: 1200, margin: "0 auto", padding: "3rem 1.5rem" }}>

                {/* Section Header */}
                < div style={{ textAlign: "center", marginBottom: "2rem" }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: "#E8F5E9", color: "#1B5E20", padding: "0.3rem 0.9rem",
                        borderRadius: 20, fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.8rem"
                    }}>
                        <i className="fas fa-list"></i> All Health Projects
                    </div>
                    <h2 style={{
                        fontFamily: "'Playfair Display',serif", fontSize: "2rem",
                        color: "#0D1F0F", marginBottom: "0.5rem"
                    }}>
                        Health Projects Across Arusha
                    </h2>
                    <p style={{ color: "#6B8070", fontSize: "0.9rem" }}>
                        Browse all government health projects by ward, type, or status
                    </p>
                </div >

                {/* Filters */}
                < div style={{
                    background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0",
                    padding: "1.2rem 1.4rem", marginBottom: "2rem",
                    display: "flex", flexWrap: "wrap", gap: "0.9rem", alignItems: "center"
                }}>

                    {/* Search */}
                    < div style={{ position: "relative", flex: 1, minWidth: 220 }}>
                        <i className="fas fa-search" style={{
                            position: "absolute", left: 12, top: "50%",
                            transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.85rem"
                        }}></i>
                        <input value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search projects, wards, facilities..."
                            style={{
                                width: "100%", padding: "0.65rem 1rem 0.65rem 2.4rem",
                                border: "1.5px solid #D4DDD4", borderRadius: 9, fontSize: "0.85rem",
                                fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                            }}
                            onFocus={e => e.target.style.borderColor = "#1B5E20"}
                            onBlur={e => e.target.style.borderColor = "#D4DDD4"} />
                    </div >

                    {/* Ward Filter */}
                    < select value={ward} onChange={e => setWard(e.target.value)}
                        style={{
                            padding: "0.65rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 9,
                            fontSize: "0.85rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                            background: "#fff", color: "#3A4F3C", minWidth: 150
                        }}>
                        {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
                    </select >

                    {/* Type Filter */}
                    < select value={typeF} onChange={e => setTypeF(e.target.value)}
                        style={{
                            padding: "0.65rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 9,
                            fontSize: "0.85rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                            background: "#fff", color: "#3A4F3C"
                        }}>
                        <option value="">All Types</option>
                        <option value="construction">Construction</option>
                        <option value="equipment">Equipment</option>
                        <option value="campaign">Campaign</option>
                        <option value="renovation">Renovation</option>
                        <option value="other">Other</option>
                    </select >

                    {/* Clear */}
                    {
                        (ward !== "All Wards" || typeF || search) && (
                            <button onClick={() => { setWard("All Wards"); setTypeF(""); setSearch(""); }}
                                style={{
                                    padding: "0.65rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 9,
                                    fontSize: "0.85rem", fontFamily: "'DM Sans',sans-serif", background: "#fff",
                                    color: "#6B8070", cursor: "pointer", display: "flex", alignItems: "center", gap: 5
                                }}>
                                <i className="fas fa-times"></i> Clear
                            </button>
                        )
                    }

                    <span style={{ fontSize: "0.8rem", color: "#6B8070", marginLeft: "auto" }}>
                        {filtered.length} project{filtered.length !== 1 ? "s" : ""}
                    </span>
                </div >

                {/* Ward Chips */}
                < div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" }}>
                    {
                        WARDS.map(w => (
                            <button key={w} onClick={() => setWard(w)}
                                style={{
                                    padding: "0.35rem 0.9rem", borderRadius: 20, border: "none",
                                    fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                                    fontFamily: "'DM Sans',sans-serif",
                                    background: ward === w ? "#1B5E20" : "#fff",
                                    color: ward === w ? "#fff" : "#6B8070",
                                    boxShadow: ward === w ? "0 2px 8px rgba(27,94,32,0.3)" : "0 1px 3px rgba(0,0,0,0.08)"
                                }}>
                                {w}
                            </button>
                        ))
                    }
                </div >

                {/* Projects Grid */}
                {
                    loading ? (
                        <div style={{ textAlign: "center", padding: "4rem", color: "#6B8070" }}>
                            <div style={{
                                width: 48, height: 48, border: "4px solid #E8EDE8",
                                borderTop: "4px solid #1B5E20", borderRadius: "50%",
                                animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
                            }}></div>
                            <div style={{ fontSize: "0.9rem" }}>Loading projects...</div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{
                            textAlign: "center", padding: "4rem", background: "#fff",
                            borderRadius: 16, border: "1px solid #E0E8E0"
                        }}>
                            <i className="fas fa-search" style={{
                                fontSize: "2.5rem", color: "#D4DDD4",
                                display: "block", marginBottom: "1rem"
                            }}></i>
                            <div style={{ fontSize: "1rem", color: "#0D1F0F", fontWeight: 600 }}>
                                No projects found
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#6B8070", marginTop: 5 }}>
                                Try adjusting your filters or search terms
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))",
                            gap: "1.3rem"
                        }}>
                            {filtered.map(p => (
                                <div key={p.id}
                                    style={{
                                        background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0",
                                        overflow: "hidden", transition: "transform 0.2s, box-shadow 0.2s",
                                        cursor: "default"
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.transform = "translateY(-3px)";
                                        e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)";
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "none";
                                    }}>

                                    {/* Card Header */}
                                    <div style={{
                                        background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
                                        padding: "1.1rem 1.2rem"
                                    }}>
                                        <div style={{
                                            display: "flex", justifyContent: "space-between",
                                            alignItems: "flex-start", gap: 8, marginBottom: 8
                                        }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                                                <div style={{
                                                    width: 36, height: 36, background: "rgba(255,255,255,0.12)",
                                                    borderRadius: 8, display: "flex", alignItems: "center",
                                                    justifyContent: "center", color: "#F9A825", fontSize: "0.9rem"
                                                }}>
                                                    <i className={`fas ${TYPE_ICONS[p.project_type]?.icon || "fa-project-diagram"}`}></i>
                                                </div>
                                                <div>
                                                    <div style={{
                                                        color: "rgba(255,255,255,0.55)", fontSize: "0.65rem",
                                                        textTransform: "uppercase", letterSpacing: "0.05em"
                                                    }}>
                                                        {TYPE_ICONS[p.project_type]?.label || p.project_type}
                                                    </div>
                                                    <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.75rem" }}>
                                                        {p.facility?.facility_name || "—"}
                                                    </div>
                                                </div>
                                            </div>
                                            <Badge status={p.status} />
                                        </div>
                                        <div style={{
                                            color: "#fff", fontFamily: "'Playfair Display',serif",
                                            fontSize: "0.98rem", fontWeight: 700, lineHeight: 1.3
                                        }}>
                                            {p.project_name}
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div style={{ padding: "1rem 1.2rem" }}>

                                        {/* Ward + Date */}
                                        <div style={{
                                            display: "flex", justifyContent: "space-between",
                                            alignItems: "center", marginBottom: "0.9rem"
                                        }}>
                                            <div style={{
                                                display: "flex", alignItems: "center", gap: 5,
                                                fontSize: "0.75rem", color: "#6B8070"
                                            }}>
                                                <i className="fas fa-map-marker-alt" style={{ color: "#1B5E20" }}></i>
                                                {p.ward} Ward
                                            </div>
                                            <div style={{ fontSize: "0.72rem", color: "#9E9E9E" }}>
                                                <i className="fas fa-calendar-alt" style={{ marginRight: 3 }}></i>
                                                {p.end_date}
                                            </div>
                                        </div>

                                        {/* Progress */}
                                        <div style={{ marginBottom: "0.9rem" }}>
                                            <div style={{
                                                display: "flex", justifyContent: "space-between",
                                                fontSize: "0.75rem", marginBottom: 5
                                            }}>
                                                <span style={{ color: "#3A4F3C", fontWeight: 500 }}>Overall Progress</span>
                                                <span style={{
                                                    fontWeight: 700,
                                                    color: STATUS_COLOR[p.status]?.color || "#1B5E20"
                                                }}>
                                                    {p.progress || 0}%
                                                </span>
                                            </div>
                                            <div style={{ height: 7, background: "#E8EDE8", borderRadius: 4, overflow: "hidden" }}>
                                                <div style={{
                                                    height: "100%", width: `${p.progress || 0}%`,
                                                    background: STATUS_COLOR[p.status]?.bar || "#4CAF50", borderRadius: 4
                                                }} />
                                            </div>
                                        </div>

                                        {/* Budget */}
                                        <div style={{
                                            background: "#F3F6F3", borderRadius: 9, padding: "0.6rem 0.8rem",
                                            display: "flex", justifyContent: "space-between",
                                            alignItems: "center", marginBottom: "0.9rem"
                                        }}>
                                            <div style={{ fontSize: "0.68rem", color: "#6B8070" }}>Total Budget</div>
                                            <div style={{ fontWeight: 700, color: "#1B5E20", fontSize: "0.85rem" }}>
                                                {fmt(p.budget)}
                                            </div>
                                        </div>

                                        {/* Description (preview) */}
                                        {p.description && (
                                            <p style={{
                                                fontSize: "0.77rem", color: "#6B8070", lineHeight: 1.5,
                                                marginBottom: "0.9rem",
                                                display: "-webkit-box", WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical", overflow: "hidden"
                                            }}>
                                                {p.description}
                                            </p>
                                        )}

                                        {/* Actions */}
                                        <div style={{ display: "flex", gap: "0.6rem" }}>
                                            <button onClick={() => { setSelectedProject(p); setDetailModal(true); }}
                                                style={{
                                                    flex: 1, background: "#1B5E20", color: "#fff", border: "none",
                                                    padding: "0.55rem 0", borderRadius: 8, fontSize: "0.8rem",
                                                    fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                                    display: "flex", alignItems: "center", justifyContent: "center", gap: 5
                                                }}>
                                                <i className="fas fa-eye"></i> View Details
                                            </button>
                                            <button onClick={() => openFeedback(p)}
                                                style={{
                                                    flex: 1, background: "#FFF3E0", color: "#E65100",
                                                    border: "1.5px solid #FFE0B2", padding: "0.55rem 0",
                                                    borderRadius: 8, fontSize: "0.8rem", fontWeight: 600,
                                                    cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                                    display: "flex", alignItems: "center", justifyContent: "center", gap: 5
                                                }}>
                                                <i className="fas fa-comment"></i> Give Feedback
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                }
            </div >

            {/* ── FEEDBACK CALL TO ACTION ── */}
            < div id="feedback" style={{
                background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
                padding: "4rem 1.5rem", textAlign: "center"
            }}>
                <div style={{ maxWidth: 700, margin: "0 auto" }}>
                    <div style={{
                        width: 64, height: 64, background: "rgba(249,168,37,0.2)",
                        borderRadius: "50%", display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: "1.5rem", color: "#F9A825",
                        margin: "0 auto 1.2rem"
                    }}>
                        <i className="fas fa-comments"></i>
                    </div>
                    <h2 style={{
                        fontFamily: "'Playfair Display',serif", color: "#fff",
                        fontSize: "1.8rem", marginBottom: "0.8rem"
                    }}>
                        Your Voice Matters
                    </h2>
                    <p style={{
                        color: "rgba(255,255,255,0.7)", fontSize: "0.95rem",
                        lineHeight: 1.7, marginBottom: "1.8rem"
                    }}>
                        Do you have concerns, questions or compliments about a health project
                        in your area? Share your feedback and the Arusha City Council
                        administration will respond.
                    </p>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))",
                        gap: "1rem", marginBottom: "2rem"
                    }}>
                        {[
                            { icon: "fa-search", label: "Project Updates", desc: "See real-time progress" },
                            { icon: "fa-comment-alt", label: "Submit Feedback", desc: "Your opinion matters" },
                            { icon: "fa-reply", label: "Get Responses", desc: "Admin responds to all" },
                            { icon: "fa-chart-bar", label: "Budget Tracking", desc: "Full transparency" },
                        ].map(f => (
                            <div key={f.label} style={{
                                background: "rgba(255,255,255,0.08)",
                                borderRadius: 12, padding: "1rem", textAlign: "center"
                            }}>
                                <i className={`fas ${f.icon}`} style={{
                                    fontSize: "1.3rem",
                                    color: "#F9A825", display: "block", marginBottom: 8
                                }}></i>
                                <div style={{
                                    color: "#fff", fontWeight: 600, fontSize: "0.85rem",
                                    marginBottom: 4
                                }}>{f.label}</div>
                                <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.72rem" }}>
                                    {f.desc}
                                </div>
                            </div>
                        ))}
                    </div>
                    <a href="#projects"
                        style={{
                            background: "#F9A825", color: "#0D3B1F", textDecoration: "none",
                            padding: "0.75rem 2rem", borderRadius: 9, fontSize: "0.95rem",
                            fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 7
                        }}>
                        <i className="fas fa-project-diagram"></i> Browse Projects & Feedback
                    </a>
                </div>
            </div >

            {/* ── ABOUT SECTION ── */}
            < div id="about" style={{ background: "#fff", padding: "4rem 1.5rem" }}>
                <div style={{
                    maxWidth: 1200, margin: "0 auto",
                    display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center"
                }}>
                    <div>
                        <div style={{
                            display: "inline-flex", alignItems: "center", gap: 6,
                            background: "#E8F5E9", color: "#1B5E20", padding: "0.3rem 0.9rem",
                            borderRadius: 20, fontSize: "0.75rem", fontWeight: 600, marginBottom: "1rem"
                        }}>
                            <i className="fas fa-info-circle"></i> About This Portal
                        </div>
                        <h2 style={{
                            fontFamily: "'Playfair Display',serif", fontSize: "1.8rem",
                            color: "#0D1F0F", marginBottom: "1rem", lineHeight: 1.3
                        }}>
                            Promoting Health<br />Project Transparency
                        </h2>
                        <p style={{
                            color: "#6B8070", fontSize: "0.9rem", lineHeight: 1.75,
                            marginBottom: "1rem"
                        }}>
                            This portal is maintained by the Arusha City Council to provide
                            real-time information about government-funded health projects.
                            Citizens can track progress, view budgets, and provide feedback.
                        </p>
                        <p style={{
                            color: "#6B8070", fontSize: "0.9rem", lineHeight: 1.75,
                            marginBottom: "1.5rem"
                        }}>
                            All data is updated regularly by project coordinators and medical
                            officers. Citizen feedback goes directly to the administration for
                            review and response.
                        </p>
                        <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
                            {[
                                { icon: "fa-shield-alt", label: "Official Government Portal" },
                                { icon: "fa-sync", label: "Real-time Updates" },
                                { icon: "fa-users", label: "Citizen Engagement" },
                            ].map(b => (
                                <div key={b.label} style={{
                                    display: "flex", alignItems: "center", gap: 7,
                                    background: "#F3F6F3", padding: "0.5rem 0.8rem", borderRadius: 8,
                                    fontSize: "0.78rem", color: "#3A4F3C", fontWeight: 500
                                }}>
                                    <i className={`fas ${b.icon}`} style={{ color: "#1B5E20" }}></i>
                                    {b.label}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {[
                            {
                                icon: "fa-hospital", bg: "#E8F5E9", color: "#1B5E20",
                                val: projects.filter(p => p.facility?.facility_type === "hospital").length || "—",
                                label: "Hospitals", sub: "Regional & District"
                            },
                            {
                                icon: "fa-clinic-medical", bg: "#E3F2FD", color: "#1565C0",
                                val: projects.filter(p => p.facility?.facility_type === "health_center").length || "—",
                                label: "Health Centers", sub: "Ward-level"
                            },
                            {
                                icon: "fa-map-marked-alt", bg: "#FFF3E0", color: "#E65100",
                                val: `${new Set(projects.map(p => p.ward)).size}+`,
                                label: "Wards Covered", sub: "Across Arusha"
                            },
                            {
                                icon: "fa-hand-holding-heart", bg: "#F3E5F5", color: "#6A1B9A",
                                val: fmt(totalBudget),
                                label: "Total Investment", sub: "Health Sector"
                            },
                        ].map(c => (
                            <div key={c.label} style={{
                                background: "#F9FBF9", borderRadius: 12,
                                padding: "1.2rem", border: "1px solid #E8EDE8", textAlign: "center"
                            }}>
                                <div style={{
                                    width: 48, height: 48, background: c.bg, color: c.color,
                                    borderRadius: 12, display: "flex", alignItems: "center",
                                    justifyContent: "center", fontSize: "1.2rem", margin: "0 auto 0.8rem"
                                }}>
                                    <i className={`fas ${c.icon}`}></i>
                                </div>
                                <div style={{
                                    fontFamily: "'Playfair Display',serif", fontSize: "1.3rem",
                                    fontWeight: 700, color: "#0D1F0F"
                                }}>{c.val}</div>
                                <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>
                                    {c.label}
                                </div>
                                <div style={{ fontSize: "0.68rem", color: "#9E9E9E" }}>{c.sub}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div >

            {/* ── FOOTER ── */}
            < footer style={{
                background: "#0D3B1F", color: "rgba(255,255,255,0.6)",
                padding: "2rem 1.5rem", textAlign: "center"
            }}>
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: 10, marginBottom: "1rem"
                }}>
                    <div style={{
                        width: 32, height: 32, background: "#F9A825", borderRadius: 8,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.9rem", color: "#0D3B1F"
                    }}>
                        <i className="fas fa-heartbeat"></i>
                    </div>
                    <div style={{
                        color: "#fff", fontFamily: "'Playfair Display',serif",
                        fontSize: "0.9rem", fontWeight: 700
                    }}>
                        Arusha Health Monitoring System
                    </div>
                </div>
                <div style={{ fontSize: "0.78rem", marginBottom: "0.5rem" }}>
                    © {new Date().getFullYear()} Arusha City Council — All Rights Reserved
                </div>
                <div style={{ fontSize: "0.72rem" }}>
                    Government Health Project Transparency Portal
                    <span style={{ color: "#F9A825", margin: "0 0.5rem" }}>|</span>
                    Built for Public Accountability
                </div>
                <div style={{ marginTop: "1rem" }}>
                    <button onClick={() => navigate("/login")}
                        style={{
                            background: "rgba(249,168,37,0.15)", color: "#F9A825",
                            border: "1px solid rgba(249,168,37,0.3)", padding: "0.45rem 1.1rem",
                            borderRadius: 7, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                            fontFamily: "'DM Sans',sans-serif"
                        }}>
                        <i className="fas fa-lock" style={{ marginRight: 5 }}></i>Admin Portal
                    </button>
                </div>
            </footer >

            {/* ── PROJECT DETAIL MODAL ── */}
            {
                detailModal && selectedProject && (
                    <div onClick={e => { if (e.target === e.currentTarget) setDetailModal(false); }}
                        style={{
                            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
                            zIndex: 2000, display: "flex", alignItems: "center",
                            justifyContent: "center", padding: "1rem"
                        }}>
                        <div style={{
                            background: "#fff", borderRadius: 18, width: "100%", maxWidth: 600,
                            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.3)"
                        }}>
                            {/* Header */}
                            <div style={{
                                background: "linear-gradient(135deg,#0D3B1F,#1B5E20)",
                                padding: "1.5rem", position: "relative"
                            }}>
                                <button onClick={() => setDetailModal(false)}
                                    style={{
                                        position: "absolute", top: 12, right: 12,
                                        background: "rgba(255,255,255,0.15)", border: "none", color: "#fff",
                                        borderRadius: "50%", width: 32, height: 32, cursor: "pointer",
                                        fontSize: "1rem", display: "flex", alignItems: "center",
                                        justifyContent: "center"
                                    }}>×</button>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                    <Badge status={selectedProject.status} />
                                    <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.72rem" }}>
                                        {TYPE_ICONS[selectedProject.project_type]?.label}
                                    </span>
                                </div>
                                <h3 style={{
                                    fontFamily: "'Playfair Display',serif", color: "#fff",
                                    fontSize: "1.15rem", marginBottom: 8, lineHeight: 1.3
                                }}>
                                    {selectedProject.project_name}
                                </h3>
                                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                                    {[
                                        { icon: "fa-hospital", val: selectedProject.facility?.facility_name || "—" },
                                        { icon: "fa-map-marker-alt", val: `${selectedProject.ward} Ward` },
                                    ].map(m => (
                                        <span key={m.val} style={{
                                            color: "rgba(255,255,255,0.65)", fontSize: "0.75rem",
                                            display: "flex", alignItems: "center", gap: 4
                                        }}>
                                            <i className={`fas ${m.icon}`} style={{ color: "#F9A825" }}></i>{m.val}
                                        </span>
                                    ))}
                                </div>
                                {/* Progress */}
                                <div style={{ marginTop: "1rem" }}>
                                    <div style={{
                                        display: "flex", justifyContent: "space-between",
                                        fontSize: "0.72rem", color: "rgba(255,255,255,0.65)", marginBottom: 5
                                    }}>
                                        <span>Progress</span>
                                        <span style={{ fontWeight: 700, color: "#F9A825" }}>
                                            {selectedProject.progress || 0}%
                                        </span>
                                    </div>
                                    <div style={{
                                        height: 8, background: "rgba(255,255,255,0.15)",
                                        borderRadius: 4, overflow: "hidden"
                                    }}>
                                        <div style={{
                                            height: "100%", width: `${selectedProject.progress || 0}%`,
                                            background: "linear-gradient(90deg,#F9A825,#FDD835)", borderRadius: 4
                                        }} />
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: "1.4rem" }}>
                                {/* Details Grid */}
                                <div style={{
                                    display: "grid", gridTemplateColumns: "repeat(3,1fr)",
                                    gap: "0.8rem", marginBottom: "1rem"
                                }}>
                                    {[
                                        { label: "Start Date", val: selectedProject.start_date },
                                        { label: "End Date", val: selectedProject.end_date },
                                        { label: "Budget", val: fmt(selectedProject.budget) },
                                        { label: "Funding Source", val: selectedProject.funding_source || "—" },
                                        { label: "Coordinator", val: selectedProject.coordinator?.name || "—" },
                                        { label: "Type", val: TYPE_ICONS[selectedProject.project_type]?.label || "—" },
                                    ].map(item => (
                                        <div key={item.label} style={{
                                            background: "#F3F6F3",
                                            borderRadius: 9, padding: "0.65rem 0.9rem"
                                        }}>
                                            <div style={{ fontSize: "0.65rem", color: "#6B8070", marginBottom: 2 }}>
                                                {item.label}
                                            </div>
                                            <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0D1F0F" }}>
                                                {item.val}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Description */}
                                {selectedProject.description && (
                                    <div style={{
                                        background: "#F3F6F3", borderRadius: 9,
                                        padding: "0.9rem", marginBottom: "1rem"
                                    }}>
                                        <div style={{
                                            fontSize: "0.7rem", color: "#6B8070",
                                            marginBottom: 4, fontWeight: 600
                                        }}>About this Project</div>
                                        <p style={{
                                            fontSize: "0.83rem", color: "#3A4F3C",
                                            lineHeight: 1.6, margin: 0
                                        }}>{selectedProject.description}</p>
                                    </div>
                                )}

                                {/* Feedback Button */}
                                <button onClick={() => { setDetailModal(false); openFeedback(selectedProject); }}
                                    style={{
                                        width: "100%", background: "#1B5E20", color: "#fff", border: "none",
                                        padding: "0.8rem", borderRadius: 10, fontWeight: 700, fontSize: "0.9rem",
                                        cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                        display: "flex", alignItems: "center", justifyContent: "center", gap: 7
                                    }}>
                                    <i className="fas fa-comment-alt"></i>
                                    Give Feedback on This Project
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ── FEEDBACK MODAL ── */}
            {
                feedbackModal && (
                    <div onClick={e => { if (e.target === e.currentTarget) setFeedbackModal(false); }}
                        style={{
                            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
                            zIndex: 2000, display: "flex", alignItems: "center",
                            justifyContent: "center", padding: "1rem"
                        }}>
                        <div style={{
                            background: "#fff", borderRadius: 18, width: "100%", maxWidth: 480,
                            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.3)"
                        }}>
                            {/* Header */}
                            <div style={{
                                background: "linear-gradient(135deg,#E65100,#FF8A65)",
                                padding: "1.3rem 1.5rem",
                                display: "flex", justifyContent: "space-between", alignItems: "flex-start"
                            }}>
                                <div>
                                    <div style={{
                                        color: "rgba(255,255,255,0.7)", fontSize: "0.72rem",
                                        marginBottom: 3
                                    }}>
                                        <i className="fas fa-comment" style={{ marginRight: 4 }}></i>
                                        Submit Feedback
                                    </div>
                                    <h3 style={{
                                        color: "#fff", fontFamily: "'Playfair Display',serif",
                                        fontSize: "1rem", margin: 0, lineHeight: 1.3
                                    }}>
                                        {fbProjectName}
                                    </h3>
                                </div>
                                <button onClick={() => setFeedbackModal(false)}
                                    style={{
                                        background: "rgba(255,255,255,0.2)", border: "none", color: "#fff",
                                        borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: "1rem",
                                        display: "flex", alignItems: "center", justifyContent: "center"
                                    }}>×</button>
                            </div>

                            <div style={{ padding: "1.5rem" }}>
                                {fbSuccess ? (
                                    <div style={{ textAlign: "center", padding: "1rem" }}>
                                        <div style={{
                                            width: 70, height: 70, background: "#E8F5E9", borderRadius: "50%",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            margin: "0 auto 1rem", fontSize: "1.8rem", color: "#1B5E20"
                                        }}>
                                            <i className="fas fa-check"></i>
                                        </div>
                                        <h4 style={{
                                            color: "#1B5E20", fontFamily: "'Playfair Display',serif",
                                            fontSize: "1.1rem", marginBottom: "0.5rem"
                                        }}>
                                            Feedback Submitted!
                                        </h4>
                                        <p style={{
                                            color: "#6B8070", fontSize: "0.85rem", marginBottom: "1.2rem",
                                            lineHeight: 1.6
                                        }}>
                                            Thank you for your feedback. The Arusha City Council administration
                                            has been notified and will review your submission.
                                        </p>
                                        <button onClick={() => setFeedbackModal(false)}
                                            style={{
                                                background: "#1B5E20", color: "#fff", border: "none",
                                                padding: "0.6rem 1.5rem", borderRadius: 9, fontWeight: 600,
                                                cursor: "pointer", fontFamily: "'DM Sans',sans-serif"
                                            }}>
                                            Close
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {fbError && (
                                            <div style={{
                                                background: "#FFEBEE", border: "1px solid #FFCDD2",
                                                borderLeft: "4px solid #C62828", borderRadius: 8,
                                                padding: "0.7rem 0.9rem", marginBottom: "1rem",
                                                fontSize: "0.82rem", color: "#C62828",
                                                display: "flex", alignItems: "center", gap: 6
                                            }}>
                                                <i className="fas fa-exclamation-circle"></i>{fbError}
                                            </div>
                                        )}

                                        {/* Name (optional) */}
                                        <div style={{ marginBottom: "1rem" }}>
                                            <label style={{
                                                display: "block", fontSize: "0.76rem", fontWeight: 600,
                                                color: "#3A4F3C", marginBottom: 4
                                            }}>
                                                Your Name
                                                <span style={{ color: "#9E9E9E", fontWeight: 400 }}> (Optional — can be anonymous)</span>
                                            </label>
                                            <input value={feedbackForm.citizen_name}
                                                onChange={e => setFeedbackForm({ ...feedbackForm, citizen_name: e.target.value })}
                                                placeholder="e.g. John Mwangi or leave blank"
                                                style={{
                                                    width: "100%", padding: "0.62rem 0.9rem",
                                                    border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                                                    fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                                                }} />
                                        </div>

                                        {/* Category */}
                                        <div style={{ marginBottom: "1rem" }}>
                                            <label style={{
                                                display: "block", fontSize: "0.76rem", fontWeight: 600,
                                                color: "#3A4F3C", marginBottom: 8
                                            }}>
                                                Feedback Category <span style={{ color: "#C62828" }}>*</span>
                                            </label>
                                            <div style={{ display: "flex", gap: "0.6rem" }}>
                                                {[
                                                    { val: "general", label: "💬 General", desc: "Comment/observation" },
                                                    { val: "issue", label: "⚠️ Issue", desc: "Problem/concern" },
                                                    { val: "question", label: "❓ Question", desc: "Need information" },
                                                ].map(c => (
                                                    <button key={c.val}
                                                        onClick={() => setFeedbackForm({ ...feedbackForm, category: c.val })}
                                                        style={{
                                                            flex: 1, padding: "0.55rem 0.4rem", borderRadius: 8,
                                                            cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                                                            fontSize: "0.72rem", textAlign: "center",
                                                            border: feedbackForm.category === c.val
                                                                ? "2px solid #E65100" : "1.5px solid #E8EDE8",
                                                            background: feedbackForm.category === c.val ? "#FFF3E0" : "#F9FBF9",
                                                            color: feedbackForm.category === c.val ? "#E65100" : "#6B8070",
                                                            fontWeight: feedbackForm.category === c.val ? 700 : 400
                                                        }}>
                                                        <div style={{ fontSize: "0.88rem", marginBottom: 2 }}>{c.label}</div>
                                                        <div style={{ fontSize: "0.65rem" }}>{c.desc}</div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Rating */}
                                        <div style={{ marginBottom: "1rem" }}>
                                            <label style={{
                                                display: "block", fontSize: "0.76rem", fontWeight: 600,
                                                color: "#3A4F3C", marginBottom: 8
                                            }}>
                                                Project Rating
                                            </label>
                                            <div style={{ display: "flex", gap: "0.4rem" }}>
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <button key={star}
                                                        onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                                                        style={{
                                                            fontSize: "1.5rem", background: "none", border: "none",
                                                            cursor: "pointer", padding: "0.2rem",
                                                            color: star <= feedbackForm.rating ? "#F9A825" : "#E0E0E0",
                                                            transition: "transform 0.1s"
                                                        }}
                                                        onMouseEnter={e => e.target.style.transform = "scale(1.2)"}
                                                        onMouseLeave={e => e.target.style.transform = "scale(1)"}>
                                                        ★
                                                    </button>
                                                ))}
                                                <span style={{
                                                    fontSize: "0.8rem", color: "#6B8070",
                                                    marginLeft: 8, alignSelf: "center"
                                                }}>
                                                    {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][feedbackForm.rating]}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Comment */}
                                        <div style={{ marginBottom: "1.3rem" }}>
                                            <label style={{
                                                display: "block", fontSize: "0.76rem", fontWeight: 600,
                                                color: "#3A4F3C", marginBottom: 4
                                            }}>
                                                Your Feedback <span style={{ color: "#C62828" }}>*</span>
                                            </label>
                                            <textarea value={feedbackForm.comment}
                                                onChange={e => setFeedbackForm({ ...feedbackForm, comment: e.target.value.substring(0, 500) })}
                                                rows={4} placeholder="Share your thoughts, concerns or suggestions about this project..."
                                                style={{
                                                    width: "100%", padding: "0.65rem 0.9rem",
                                                    border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                                                    fontFamily: "'DM Sans',sans-serif", outline: "none",
                                                    resize: "vertical", boxSizing: "border-box"
                                                }}
                                                onFocus={e => e.target.style.borderColor = "#E65100"}
                                                onBlur={e => e.target.style.borderColor = "#D4DDD4"} />
                                            <div style={{
                                                fontSize: "0.67rem", color: "#9E9E9E",
                                                textAlign: "right", marginTop: 2
                                            }}>
                                                {feedbackForm.comment.length} / 500
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div style={{
                                            background: "#E8F5E9", border: "1px solid #A5D6A7",
                                            borderRadius: 8, padding: "0.65rem 0.9rem", marginBottom: "1.2rem",
                                            fontSize: "0.76rem", color: "#2E7D32",
                                            display: "flex", alignItems: "flex-start", gap: 7
                                        }}>
                                            <i className="fas fa-info-circle" style={{ marginTop: 1, flexShrink: 0 }}></i>
                                            <span>Your feedback will be sent directly to the Arusha City Council
                                                administration and the Admin will respond as soon as possible.</span>
                                        </div>

                                        {/* Buttons */}
                                        <div style={{ display: "flex", gap: "0.7rem" }}>
                                            <button onClick={() => setFeedbackModal(false)}
                                                style={{
                                                    flex: 1, padding: "0.65rem", borderRadius: 9,
                                                    border: "1.5px solid #D4DDD4", background: "#ff0f0f",
                                                    cursor: "pointer", fontSize: "0.85rem",
                                                    fontFamily: "'DM Sans',sans-serif"
                                                }}>Cancel</button>
                                            <button onClick={submitFeedback} disabled={fbLoading}
                                                style={{
                                                    flex: 2, padding: "0.65rem", borderRadius: 9,
                                                    background: fbLoading ? "#FFAB76" : "#3dd904",
                                                    color: "#ffffff", border: "none", cursor: "pointer",
                                                    fontWeight: 700, fontSize: "0.88rem",
                                                    fontFamily: "'DM Sans',sans-serif",
                                                    display: "flex", alignItems: "center",
                                                    justifyContent: "center", gap: 6
                                                }}>
                                                {fbLoading ? (
                                                    <><div style={{
                                                        width: 16, height: 16,
                                                        border: "2px solid rgba(255,255,255,0.4)",
                                                        borderTop: "2px solid #fff", borderRadius: "50%",
                                                        animation: "spin 0.8s linear infinite"
                                                    }}></div>Submitting...</>
                                                ) : (
                                                    <><i className="fas fa-paper-plane"></i> Submit Feedback</>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }

            <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
      `}</style>
        </div >
    );
}