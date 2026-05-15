import { useState, useEffect } from "react";

const WARDS = ["All Wards", "Kaloleni", "Kimandolu", "Kati", "Ngarenaro", "Sekei", "Themi", "Elerai", "Olasiti", "Oloirien", "Engutoto", "Daraja Mbili", "Lemara", "Moshono"];

const PROJECTS = [
    { id: 1, name: "Construction of Kaloleni Dispensary", type: "Construction", facility: "Kaloleni Health Center", ward: "Kaloleni", status: "ongoing", progress: 65, budget: 120000000, start: "2024-01-15", end: "2024-12-31", description: "Construction of a new dispensary to serve over 8,000 residents in Kaloleni ward." },
    { id: 2, name: "Procurement of X-Ray Equipment", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "completed", progress: 100, budget: 85000000, start: "2023-06-01", end: "2024-03-30", description: "Procurement and installation of a digital X-Ray machine for the radiology department." },
    { id: 3, name: "Vaccination Campaign — Polio Eradication", type: "Campaign", facility: "Arusha District Hospital", ward: "Ngarenaro", status: "ongoing", progress: 48, budget: 45000000, start: "2024-03-01", end: "2024-09-30", description: "Mass vaccination campaign targeting children under 5 years across 6 wards." },
    { id: 4, name: "Renovation of Sekei Health Center", type: "Renovation", facility: "Sekei Health Center", ward: "Sekei", status: "planned", progress: 0, budget: 60000000, start: "2024-08-01", end: "2025-03-31", description: "Complete renovation of the maternity ward and laboratory section." },
    { id: 5, name: "Maternal Health Program — Themi Ward", type: "Campaign", facility: "Themi Community Clinic", ward: "Themi", status: "overdue", progress: 30, budget: 28000000, start: "2023-09-01", end: "2024-02-28", description: "Antenatal care outreach program targeting expectant mothers in Themi ward." },
    { id: 6, name: "Construction of Elerai Dispensary", type: "Construction", facility: "Elerai Dispensary", ward: "Elerai", status: "ongoing", progress: 82, budget: 95000000, start: "2023-11-01", end: "2024-10-31", description: "New dispensary construction to replace the aging colonial-era structure." },
    { id: 7, name: "Medical Equipment — ICU Upgrade", type: "Equipment", facility: "Mount Meru Regional Hospital", ward: "Kati", status: "planned", progress: 0, budget: 200000000, start: "2024-09-01", end: "2025-06-30", description: "Upgrade of the Intensive Care Unit with modern life-support equipment." },
    { id: 8, name: "Malaria Prevention Campaign", type: "Campaign", facility: "Arusha District Hospital", ward: "Engutoto", status: "completed", progress: 100, budget: 32000000, start: "2023-07-01", end: "2024-01-31", description: "Distribution of insecticide-treated mosquito nets and indoor residual spraying." },
];

const STATUS_CONFIG = {
    planned: { label: "Planned", bg: "#E3F2FD", color: "#1565C0", bar: "#1565C0" },
    ongoing: { label: "Ongoing", bg: "#E8F5E9", color: "#1B5E20", bar: "#4CAF50" },
    completed: { label: "Completed", bg: "#F3E5F5", color: "#6A1B9A", bar: "#9C27B0" },
    overdue: { label: "Overdue", bg: "#FFEBEE", color: "#B71C1C", bar: "#EF5350" },
};

function formatTsh(n) {
    if (n >= 1e9) return `TSh ${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `TSh ${(n / 1e6).toFixed(0)}M`;
    return `TSh ${n.toLocaleString()}`;
}

function Badge({ status }) {
    const cfg = STATUS_CONFIG[status];
    return (
        <span style={{
            background: cfg.bg, color: cfg.color, fontSize: "0.68rem", fontWeight: 700,
            padding: "3px 10px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap"
        }}>
            {cfg.label}
        </span>
    );
}

function ProgressBar({ pct, status }) {
    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: 5, color: "#555" }}>
                <span>Progress</span><span style={{ fontWeight: 600 }}>{pct}%</span>
            </div>
            <div style={{ height: 7, background: "#E8EDE8", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: STATUS_CONFIG[status].bar, borderRadius: 4, transition: "width 0.6s ease" }} />
            </div>
        </div>
    );
}

function ProjectCard({ p, onView }) {
    return (
        <div onClick={() => onView(p)} style={{
            background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0",
            overflow: "hidden", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s",
            display: "flex", flexDirection: "column"
        }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(27,94,32,0.13)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
            <div style={{ padding: "1rem 1.1rem 0.8rem", borderBottom: "1px solid #F0F4F0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0D1F0F", lineHeight: 1.35, flex: 1 }}>{p.name}</span>
                    <Badge status={p.status} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "#6B8070" }}>
                        <i className="fas fa-hospital" style={{ color: "#4CAF50", width: 14 }}></i>{p.facility}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "#6B8070" }}>
                        <i className="fas fa-map-marker-alt" style={{ color: "#4CAF50", width: 14 }}></i>{p.ward} Ward
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "#6B8070" }}>
                        <i className="fas fa-tag" style={{ color: "#4CAF50", width: 14 }}></i>{p.type}
                    </div>
                </div>
            </div>
            <div style={{ padding: "0.9rem 1.1rem", flex: 1 }}>
                <ProgressBar pct={p.progress} status={p.status} />
                <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "0.6rem 0.8rem", background: "#F3F6F3", borderRadius: 8, margin: "0.8rem 0"
                }}>
                    <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>Budget</span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1B5E20" }}>{formatTsh(p.budget)}</span>
                </div>
                <p style={{
                    fontSize: "0.78rem", color: "#6B8070", lineHeight: 1.5, margin: 0,
                    display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                }}>
                    {p.description}
                </p>
            </div>
            <div style={{
                padding: "0.7rem 1.1rem", borderTop: "1px solid #F0F4F0",
                display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
                <span style={{ fontSize: "0.72rem", color: "#6B8070" }}>
                    {p.start} → {p.end}
                </span>
                <button style={{
                    background: "#1B5E20", color: "#fff", border: "none", padding: "0.38rem 0.9rem",
                    borderRadius: 7, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5
                }}>
                    View Details <i className="fas fa-arrow-right" style={{ fontSize: "0.7rem" }}></i>
                </button>
            </div>
        </div>
    );
}

function FeedbackModal({ project, onClose }) {
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [category, setCategory] = useState("general");
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (!comment.trim()) return alert("Please write your feedback.");
        setSubmitted(true);
    };

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
            <div style={{
                background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480,
                maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    padding: "1.2rem 1.5rem", borderBottom: "1px solid #E8EDE8",
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                    <div>
                        <h3 style={{ margin: 0, fontFamily: "Playfair Display, serif", fontSize: "1.1rem", color: "#0D1F0F" }}>Submit Feedback</h3>
                        <p style={{ margin: 0, fontSize: "0.75rem", color: "#6B8070", marginTop: 2 }}>{project.name}</p>
                    </div>
                    <button onClick={onClose} style={{
                        background: "none", border: "none", fontSize: "1.3rem",
                        cursor: "pointer", color: "#6B8070", padding: 4
                    }}>×</button>
                </div>
                <div style={{ padding: "1.5rem" }}>
                    {submitted ? (
                        <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
                            <h4 style={{ color: "#1B5E20", marginBottom: "0.5rem" }}>Thank you for your feedback!</h4>
                            <p style={{ color: "#6B8070", fontSize: "0.85rem" }}>Your feedback has been submitted and will be reviewed by the health department.</p>
                            <button onClick={onClose} style={{
                                background: "#1B5E20", color: "#fff", border: "none",
                                padding: "0.6rem 1.5rem", borderRadius: 8, fontWeight: 600, cursor: "pointer", marginTop: "1rem"
                            }}>Close</button>
                        </div>
                    ) : (
                        <>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>
                                    Your Name <span style={{ color: "#6B8070", fontWeight: 400 }}>(Optional — leave blank to submit anonymously)</span>
                                </label>
                                <input value={name} onChange={e => setName(e.target.value)} placeholder="Anonymous"
                                    style={{
                                        width: "100%", padding: "0.6rem 0.9rem", border: "1.5px solid #D4DDD4",
                                        borderRadius: 8, fontSize: "0.85rem", outline: "none", fontFamily: "inherit", boxSizing: "border-box"
                                    }} />
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>Category</label>
                                <select value={category} onChange={e => setCategory(e.target.value)}
                                    style={{
                                        width: "100%", padding: "0.6rem 0.9rem", border: "1.5px solid #D4DDD4",
                                        borderRadius: 8, fontSize: "0.85rem", outline: "none", fontFamily: "inherit", background: "#fff"
                                    }}>
                                    <option value="general">General Comment</option>
                                    <option value="issue">Report an Issue</option>
                                    <option value="question">Ask a Question</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: "1rem" }}>
                                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>
                                    Rating <span style={{ color: "#6B8070", fontWeight: 400 }}>(Optional)</span>
                                </label>
                                <div style={{ display: "flex", gap: 6 }}>
                                    {[1, 2, 3, 4, 5].map(s => (
                                        <button key={s} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}
                                            onClick={() => setRating(s)}
                                            style={{
                                                background: "none", border: "none", fontSize: "1.6rem", cursor: "pointer",
                                                color: (hover || rating) >= s ? "#F9A825" : "#D4DDD4", transition: "color 0.15s"
                                            }}>★</button>
                                    ))}
                                </div>
                            </div>
                            <div style={{ marginBottom: "1.2rem" }}>
                                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>
                                    Your Feedback <span style={{ color: "#C62828" }}>*</span>
                                </label>
                                <textarea value={comment} onChange={e => setComment(e.target.value)}
                                    placeholder="Write your comment, question or report here..."
                                    rows={4} style={{
                                        width: "100%", padding: "0.6rem 0.9rem", border: "1.5px solid #D4DDD4",
                                        borderRadius: 8, fontSize: "0.85rem", outline: "none", fontFamily: "inherit",
                                        resize: "vertical", boxSizing: "border-box"
                                    }} />
                            </div>
                            <div style={{ display: "flex", gap: "0.7rem", justifyContent: "flex-end" }}>
                                <button onClick={onClose} style={{
                                    padding: "0.5rem 1.2rem", borderRadius: 8,
                                    border: "1.5px solid #D4DDD4", background: "#fff", cursor: "pointer", fontSize: "0.85rem"
                                }}>Cancel</button>
                                <button onClick={handleSubmit} style={{
                                    padding: "0.5rem 1.4rem", borderRadius: 8,
                                    background: "#1B5E20", color: "#fff", border: "none", cursor: "pointer",
                                    fontWeight: 600, fontSize: "0.85rem"
                                }}>Submit Feedback</button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function ProjectDetailModal({ project, onClose, onFeedback }) {
    if (!project) return null;
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 999,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
            <div style={{
                background: "#fff", borderRadius: 16, width: "100%", maxWidth: 620,
                maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    background: "linear-gradient(135deg,#0D3B1F,#1B5E20)", padding: "1.4rem 1.5rem",
                    display: "flex", justifyContent: "space-between", alignItems: "flex-start"
                }}>
                    <div>
                        <Badge status={project.status} />
                        <h2 style={{
                            margin: "0.5rem 0 0", fontFamily: "Playfair Display, serif", color: "#fff",
                            fontSize: "1.15rem", lineHeight: 1.3
                        }}>{project.name}</h2>
                    </div>
                    <button onClick={onClose} style={{
                        background: "rgba(255,255,255,0.15)", border: "none",
                        color: "#fff", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: "1rem",
                        display: "flex", alignItems: "center", justifyContent: "center"
                    }}>×</button>
                </div>
                <div style={{ padding: "1.4rem 1.5rem" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem", marginBottom: "1.2rem" }}>
                        {[
                            { icon: "fa-hospital", label: "Facility", value: project.facility },
                            { icon: "fa-map-marker-alt", label: "Ward", value: `${project.ward} Ward` },
                            { icon: "fa-tag", label: "Project Type", value: project.type },
                            { icon: "fa-calendar-alt", label: "Start Date", value: project.start },
                            { icon: "fa-calendar-check", label: "End Date", value: project.end },
                            { icon: "fa-money-bill-wave", label: "Budget", value: formatTsh(project.budget) },
                        ].map(item => (
                            <div key={item.label} style={{ background: "#F3F6F3", borderRadius: 10, padding: "0.7rem 0.9rem" }}>
                                <div style={{ fontSize: "0.7rem", color: "#6B8070", marginBottom: 3 }}>
                                    <i className={`fas ${item.icon}`} style={{ marginRight: 5, color: "#4CAF50" }}></i>{item.label}
                                </div>
                                <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>{item.value}</div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginBottom: "1.2rem" }}>
                        <ProgressBar pct={project.progress} status={project.status} />
                    </div>
                    <div style={{ marginBottom: "1.2rem" }}>
                        <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", fontWeight: 600, color: "#3A4F3C" }}>Description</h4>
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "#555", lineHeight: 1.6 }}>{project.description}</p>
                    </div>
                    <button onClick={() => onFeedback(project)}
                        style={{
                            width: "100%", padding: "0.75rem", background: "#1B5E20", color: "#fff",
                            border: "none", borderRadius: 10, fontWeight: 600, fontSize: "0.9rem", cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                        }}>
                        <i className="fas fa-comment-alt"></i> Submit Your Feedback
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function App() {
    const [filter, setFilter] = useState("all");
    const [ward, setWard] = useState("All Wards");
    const [search, setSearch] = useState("");
    const [selectedProject, setSelectedProject] = useState(null);
    const [feedbackProject, setFeedbackProject] = useState(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const filtered = PROJECTS.filter(p => {
        const matchFilter = filter === "all" || p.status === filter;
        const matchWard = ward === "All Wards" || p.ward === ward;
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.facility.toLowerCase().includes(search.toLowerCase()) ||
            p.ward.toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchWard && matchSearch;
    });

    const stats = {
        total: PROJECTS.length,
        ongoing: PROJECTS.filter(p => p.status === "ongoing").length,
        completed: PROJECTS.filter(p => p.status === "completed").length,
        budget: PROJECTS.reduce((a, p) => a + p.budget, 0),
    };

    const TABS = [
        { key: "all", label: "All Projects", count: PROJECTS.length },
        { key: "planned", label: "Planned", count: PROJECTS.filter(p => p.status === "planned").length },
        { key: "ongoing", label: "Ongoing", count: PROJECTS.filter(p => p.status === "ongoing").length },
        { key: "completed", label: "Completed", count: PROJECTS.filter(p => p.status === "completed").length },
        { key: "overdue", label: "Overdue", count: PROJECTS.filter(p => p.status === "overdue").length },
    ];

    return (
        <div style={{ fontFamily: "DM Sans, sans-serif", background: "#F3F6F3", minHeight: "100vh" }}>

            {/* ── NAVBAR ── */}
            <nav style={{
                background: scrolled ? "rgba(13,59,31,0.98)" : "#0D3B1F",
                backdropFilter: scrolled ? "blur(10px)" : "none",
                padding: "0 2rem", display: "flex", alignItems: "center",
                justifyContent: "space-between", height: 66, position: "sticky", top: 0,
                zIndex: 100, borderBottom: "3px solid #F9A825",
                transition: "background 0.3s", boxSizing: "border-box"
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                        width: 42, height: 42, background: "#F9A825", borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#0D3B1F", fontSize: "1.2rem", flexShrink: 0
                    }}>
                        <i className="fas fa-heartbeat"></i>
                    </div>
                    <div>
                        <div style={{ color: "#fff", fontFamily: "Playfair Display,serif", fontSize: "0.95rem", fontWeight: 700 }}>
                            Arusha City Council
                        </div>
                        <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.65rem", letterSpacing: "0.05em" }}>
                            Health Projects Transparency Portal
                        </div>
                    </div>
                </div>
                <a href="/login" style={{
                    background: "#F9A825", color: "#0D3B1F", fontWeight: 700,
                    fontSize: "0.83rem", padding: "0.45rem 1.2rem", borderRadius: 7,
                    textDecoration: "none", display: "flex", alignItems: "center", gap: 6
                }}>
                    <i className="fas fa-lock" style={{ fontSize: "0.72rem" }}></i> Login
                </a>
            </nav>

            {/* ── HERO ── */}
            <section style={{
                background: "linear-gradient(135deg,#0D3B1F 0%,#1B5E20 60%,#2E7D32 100%)",
                padding: "3.5rem 2rem 3rem", position: "relative", overflow: "hidden"
            }}>
                <div style={{
                    position: "absolute", top: -60, right: -60, width: 300, height: 300,
                    borderRadius: "50%", background: "rgba(249,168,37,0.07)"
                }} />
                <div style={{
                    position: "absolute", bottom: -40, left: -40, width: 200, height: 200,
                    borderRadius: "50%", background: "rgba(249,168,37,0.05)"
                }} />
                <div style={{ maxWidth: 900, margin: "0 auto", position: "relative", zIndex: 1 }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: "rgba(249,168,37,0.15)", border: "1px solid rgba(249,168,37,0.35)",
                        color: "#FDD835", fontSize: "0.72rem", fontWeight: 500, padding: "0.28rem 0.8rem",
                        borderRadius: 20, letterSpacing: "0.05em", marginBottom: "1rem"
                    }}>
                        <i className="fas fa-shield-alt" style={{ fontSize: "0.68rem" }}></i>
                        Official Transparency Portal — Arusha City Council
                    </div>
                    <h1 style={{
                        fontFamily: "Playfair Display,serif", fontSize: "clamp(1.7rem,4vw,2.6rem)",
                        color: "#fff", margin: "0 0 0.7rem", lineHeight: 1.2
                    }}>
                        Tracking Government <span style={{ color: "#F9A825" }}>Health Projects</span><br />
                        for Better Accountability
                    </h1>
                    <p style={{
                        color: "rgba(255,255,255,0.72)", fontSize: "1rem", fontWeight: 300,
                        margin: "0 0 2rem", maxWidth: 560
                    }}>
                        Access real-time information on health facility construction, medical equipment,
                        vaccination campaigns and more — all in one place.
                    </p>

                    {/* Stats */}
                    <div style={{
                        display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1,
                        background: "rgba(255,255,255,0.08)", borderRadius: 10, overflow: "hidden", marginBottom: "2rem"
                    }}>
                        {[
                            { num: stats.total, label: "Total Projects", color: "#F9A825" },
                            { num: stats.ongoing, label: "Ongoing", color: "#81C784" },
                            { num: stats.completed, label: "Completed", color: "#CE93D8" },
                            { num: formatTsh(stats.budget), label: "Total Budget", color: "#FFD54F" },
                        ].map(s => (
                            <div key={s.label} style={{
                                background: "rgba(255,255,255,0.06)",
                                padding: "1rem", textAlign: "center"
                            }}>
                                <div style={{
                                    fontFamily: "Playfair Display,serif", fontSize: "1.8rem",
                                    color: s.color, fontWeight: 700
                                }}>{s.num}</div>
                                <div style={{
                                    fontSize: "0.7rem", color: "rgba(255,255,255,0.55)",
                                    textTransform: "uppercase", letterSpacing: "0.06em"
                                }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div style={{ display: "flex", gap: "0.6rem", maxWidth: 580 }}>
                        <div style={{ flex: 1, position: "relative" }}>
                            <i className="fas fa-search" style={{
                                position: "absolute", left: 14, top: "50%",
                                transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.85rem"
                            }}></i>
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search by project name, facility or ward..."
                                style={{
                                    width: "100%", padding: "0.75rem 1rem 0.75rem 2.4rem",
                                    borderRadius: 8, border: "none", fontSize: "0.9rem",
                                    fontFamily: "DM Sans,sans-serif", outline: "none", boxSizing: "border-box"
                                }} />
                        </div>
                        <button style={{
                            background: "#F9A825", color: "#0D3B1F", border: "none",
                            padding: "0.75rem 1.4rem", borderRadius: 8, fontWeight: 700,
                            fontSize: "0.88rem", cursor: "pointer", whiteSpace: "nowrap"
                        }}>
                            Search
                        </button>
                    </div>
                </div>
            </section>

            {/* ── MAIN ── */}
            <main style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem 1.5rem" }}>

                {/* Filters */}
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem"
                }}>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        {TABS.map(t => (
                            <button key={t.key} onClick={() => setFilter(t.key)}
                                style={{
                                    padding: "0.42rem 1rem", borderRadius: 20,
                                    border: filter === t.key ? "none" : "1.5px solid #D4DDD4",
                                    background: filter === t.key ? "#1B5E20" : "#fff",
                                    color: filter === t.key ? "#fff" : "#3A4F3C",
                                    fontSize: "0.8rem", fontWeight: 500, cursor: "pointer",
                                    display: "flex", alignItems: "center", gap: 5,
                                    fontFamily: "DM Sans,sans-serif", transition: "all 0.2s"
                                }}>
                                {t.label}
                                <span style={{
                                    background: filter === t.key ? "rgba(255,255,255,0.25)" : "#E8EDE8",
                                    color: filter === t.key ? "#fff" : "#6B8070",
                                    fontSize: "0.65rem", fontWeight: 700, padding: "1px 7px",
                                    borderRadius: 10
                                }}>{t.count}</span>
                            </button>
                        ))}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <i className="fas fa-filter" style={{ color: "#6B8070", fontSize: "0.85rem" }}></i>
                        <select value={ward} onChange={e => setWard(e.target.value)}
                            style={{
                                padding: "0.42rem 0.9rem", borderRadius: 8, border: "1.5px solid #D4DDD4",
                                background: "#fff", fontFamily: "DM Sans,sans-serif", fontSize: "0.82rem",
                                color: "#3A4F3C", outline: "none", cursor: "pointer"
                            }}>
                            {WARDS.map(w => <option key={w}>{w}</option>)}
                        </select>
                    </div>
                </div>

                <p style={{ fontSize: "0.82rem", color: "#6B8070", marginBottom: "1.2rem" }}>
                    Showing <strong style={{ color: "#1B5E20" }}>{filtered.length}</strong> project{filtered.length !== 1 ? "s" : ""}
                    {search && ` for "${search}"`}
                </p>

                {/* Projects Grid */}
                {filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#6B8070" }}>
                        <i className="fas fa-search" style={{
                            fontSize: "2.5rem", marginBottom: "1rem",
                            display: "block", color: "#D4DDD4"
                        }}></i>
                        <p style={{ fontSize: "0.9rem" }}>No projects found. Try a different search or filter.</p>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "1.1rem" }}>
                        {filtered.map(p => (
                            <ProjectCard key={p.id} p={p} onView={setSelectedProject} />
                        ))}
                    </div>
                )}
            </main>

            {/* ── FOOTER ── */}
            <footer style={{
                background: "#0D3B1F", borderTop: "3px solid #F9A825", padding: "2rem",
                marginTop: "3rem"
            }}>
                <div style={{
                    maxWidth: 1100, margin: "0 auto", display: "flex",
                    justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem"
                }}>
                    <div>
                        <div style={{ color: "#F9A825", fontWeight: 700, marginBottom: 4 }}>Arusha City Council</div>
                        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.78rem" }}>
                            Health Projects Transparency & Monitoring System
                        </div>
                        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", marginTop: 4 }}>
                            © 2024 Arusha City Council. All rights reserved.
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: "1.2rem" }}>
                        {["About", "Contact", "Privacy Policy"].map(l => (
                            <a key={l} href="#" style={{
                                color: "rgba(255,255,255,0.5)", fontSize: "0.78rem",
                                textDecoration: "none"
                            }}
                                onMouseEnter={e => e.target.style.color = "#F9A825"}
                                onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.5)"}>
                                {l}
                            </a>
                        ))}
                    </div>
                </div>
            </footer>

            {/* ── MODALS ── */}
            {selectedProject && !feedbackProject && (
                <ProjectDetailModal
                    project={selectedProject}
                    onClose={() => setSelectedProject(null)}
                    onFeedback={(p) => { setFeedbackProject(p); setSelectedProject(null); }}
                />
            )}
            {feedbackProject && (
                <FeedbackModal
                    project={feedbackProject}
                    onClose={() => setFeedbackProject(null)}
                />
            )}
        </div>
    );
}
