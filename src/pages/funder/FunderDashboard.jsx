import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import FinancialReport from "./FinancialReport";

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

function fmt(n) {
    if (!n) return "TSh 0";
    const num = parseFloat(n);
    if (num >= 1e9) return `TSh ${(num / 1e9).toFixed(2)} Billion`;
    if (num >= 1e6) return `TSh ${(num / 1e6).toFixed(2)} Million`;
    return `TSh ${num.toLocaleString()}`;
}

export default function FunderDashboard() {
    const navigate = useNavigate();

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");

    const [funder, setFunder] = useState(null);
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState({
        total: 0, ongoing: 0, completed: 0, planned: 0, overdue: 0,
        total_budget: 0, total_spent: 0, total_remaining: 0, total_progress: 0
    });

    const [loading, setLoading] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [activeTab, setActiveTab] = useState("overview"); // Tab kudhibiti muonekano wa menu ya sidebar

    useEffect(() => {
        const token = localStorage.getItem("funderToken");
        const storedFunder = localStorage.getItem("funderData");
        if (token && storedFunder) {
            setIsLoggedIn(true);
            const fData = JSON.parse(storedFunder);
            setFunder(fData);
            fetchFunderProjects(fData.id);
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginLoading(true);
        setLoginError("");
        try {
            const res = await api.post("/funders/login", {
                email: email,
                password: password
            });

            if (res.data.success) {
                localStorage.setItem("funderToken", res.data.token || "");
                localStorage.setItem("funderData", JSON.stringify(res.data.funder));
                setFunder(res.data.funder);
                setIsLoggedIn(true);
                fetchFunderProjects(res.data.funder.id);
            } else {
                setLoginError(res.data.message || "Invalid credentials.");
            }
        } catch (err) {
            console.error(err);
            setLoginError(err.response?.data?.message || "Login failed. Check your credentials or connection.");
        } finally {
            setLoginLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("funderToken");
        localStorage.removeItem("funderData");
        setIsLoggedIn(false);
        setFunder(null);
        setProjects([]);
        setSelectedProject(null);
    };

    const fetchFunderProjects = async (funderId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem("funderToken");

            const res = await api.get(`/funders/${funderId}/projects`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const fetchedProjects = res.data.projects || [];
            console.log("Projects data kutoka Laravel:", fetchedProjects);

            setProjects(fetchedProjects);

            const totalBudget = fetchedProjects.reduce((a, p) => a + parseFloat(p.budget?.allocated_amount || p.budget || 0), 0);
            const totalSpent = fetchedProjects.reduce((a, p) => a + parseFloat(p.budget?.spent_amount || 0), 0);

            const s = {
                total: fetchedProjects.length,
                ongoing: fetchedProjects.filter(p => p.status === "ongoing").length,
                completed: fetchedProjects.filter(p => p.status === "completed").length,
                planned: fetchedProjects.filter(p => p.status === "planned").length,
                overdue: fetchedProjects.filter(p => p.status === "overdue").length,
                total_budget: totalBudget,
                total_spent: totalSpent,
                total_remaining: totalBudget - totalSpent,
                total_progress: fetchedProjects.length > 0
                    ? Math.round(fetchedProjects.reduce((a, p) => a + (p.progress || 0), 0) / fetchedProjects.length)
                    : 0
            };
            setStats(s);
        } catch (err) {
            console.error("Error fetching funder projects:", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredProjects = projects.filter(p => {
        const matchesSearch = p.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.ward?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "" || p.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (!isLoggedIn) {
        return (
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                minHeight: "100vh", background: "#F3F6F3", padding: "1rem", fontFamily: "'DM Sans', sans-serif",
                position: "relative"
            }}>
                <Link to="/" style={{
                    position: "absolute", top: "1.2rem", right: "1.2rem",
                    color: "#0D3B1F", fontSize: "0.8rem", textDecoration: "none",
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "0.45rem 0.9rem", borderRadius: 8,
                    border: "1px solid #D4DDD4", background: "#fff"
                }}>
                    <i className="fas fa-arrow-left" style={{ fontSize: "0.72rem" }}></i>
                    Back to Portal
                </Link>
                <div style={{
                    width: "100%", maxWidth: 420, background: "#ffffff",
                    borderRadius: 16, border: "1px solid #E0E8E0", boxShadow: "0 10px 25px rgba(13,59,31,0.05)",
                    padding: "2.5rem 2rem"
                }}>
                    <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                        <div style={{
                            width: 50, height: 50, background: "#F9A825", borderRadius: 12,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: "#0D3B1F", fontSize: "1.3rem", margin: "0 auto 1rem"
                        }}>
                            <i className="fas fa-hand-holding-usd"></i>
                        </div>
                        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#0D3B1F", margin: 0 }}>
                            Funder Portal
                        </h2>
                        <p style={{ color: "#6B8070", fontSize: "0.82rem", marginTop: 4 }}>
                            Arusha Health Projects Monitoring System
                        </p>
                    </div>

                    <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
                        {loginError && (
                            <div style={{
                                padding: "0.65rem 0.8rem", background: "#FFEBEE", border: "1px solid #FFCDD2",
                                borderRadius: 8, color: "#B71C1C", fontSize: "0.78rem", fontWeight: 500
                            }}>
                                <i className="fas fa-exclamation-circle" style={{ marginRight: 6 }}></i>{loginError}
                            </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>Funder Registered Email</label>
                            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                                placeholder="funder@organization.org"
                                style={{
                                    width: "100%", padding: "0.65rem 0.85rem", border: "1.5px solid #D4DDD4",
                                    borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
                                }} />
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>Access Password / PIN</label>
                            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{
                                    width: "100%", padding: "0.65rem 0.85rem", border: "1.5px solid #D4DDD4",
                                    borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
                                }} />
                        </div>

                        <button type="submit" disabled={loginLoading} style={{
                            width: "100%", padding: "0.7rem", background: "#1B5E20", color: "#fff",
                            border: "none", borderRadius: 8, fontSize: "0.88rem", fontWeight: 600,
                            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            marginTop: "0.5rem"
                        }}>
                            {loginLoading ? (
                                <>
                                    <div style={{
                                        width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)",
                                        borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.6s linear infinite"
                                    }}></div>
                                    Verifying Portal Access...
                                </>
                            ) : "Sign In to Portal"}
                        </button>
                    </form>
                </div>
                <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            </div>
        );
    }

    // MFUMO UKIWA LOGGED IN - SASA KUNA SIDEBAR + DASHBOARD AREA
    return (
        <div style={{ display: "flex", minHeight: "100vh", background: "#F3F6F3", fontFamily: "'DM Sans', sans-serif" }}>

            {/* ----------------- SIDEBAR INAYOVUTIA (KUSHOTO) ----------------- */}
            <aside style={{
                width: "260px", background: "#062612", color: "#ffffff",
                display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh",
                boxShadow: "4px 0 15px rgba(0,0,0,0.1)", zIndex: 110, transition: "all 0.3s"
            }}>
                {/* Brand Logo & Name */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "1.5rem 1.2rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    <div style={{
                        width: 36, height: 36, background: "#F9A825", borderRadius: 8,
                        display: "flex", alignItems: "center", justifyContent: "center", color: "#0D3B1F", fontSize: "1.1rem"
                    }}>
                        <i className="fas fa-hand-holding-usd"></i>
                    </div>
                    <div>
                        <div style={{ fontSize: "1rem", fontWeight: 700, fontFamily: "'Playfair Display', serif", letterSpacing: "0.5px" }}>
                            Funder Portal
                        </div>
                        <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.4)" }}>Arusha Health EMS</div>
                    </div>
                </div>

                {/* Funder Meta Profile Info */}
                <div style={{ padding: "1.2rem", background: "rgba(255,255,255,0.03)", margin: "1rem 0.8rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "#F9A825", fontWeight: 600, letterSpacing: "0.5px" }}>Investor Account</div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff", marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {funder?.name || "Corporate Funder"}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.5)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis" }}>
                        {funder?.contact_email}
                    </div>
                </div>

                {/* Sidebar Navigation Menu Links */}
                <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.3rem", padding: "0 0.8rem" }}>
                    <button onClick={() => setActiveTab("overview")} style={{
                        display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "0.75rem 1rem",
                        background: activeTab === "overview" ? "#1B5E20" : "transparent", color: activeTab === "overview" ? "#fff" : "rgba(255,255,255,0.7)",
                        border: "none", borderRadius: 8, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s", textAlign: "left"
                    }}>
                        <i className="fas fa-th-large" style={{ width: 16, color: activeTab === "overview" ? "#F9A825" : "inherit" }}></i>
                        Overview Portfolio
                    </button>

                    <button onClick={() => setActiveTab("financials")} style={{
                        display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "0.75rem 1rem",
                        background: activeTab === "financials" ? "#1B5E20" : "transparent", color: activeTab === "financials" ? "#fff" : "rgba(255,255,255,0.7)",
                        border: "none", borderRadius: 8, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s", textAlign: "left"
                    }}>
                        <i className="fas fa-wallet" style={{ width: 16, color: activeTab === "financials" ? "#F9A825" : "inherit" }}></i>
                        Financial Report
                    </button>

                    <button onClick={() => setActiveTab("settings")} style={{
                        display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "0.75rem 1rem",
                        background: activeTab === "settings" ? "#1B5E20" : "transparent", color: activeTab === "settings" ? "#fff" : "rgba(255,255,255,0.7)",
                        border: "none", borderRadius: 8, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", transition: "all 0.2s", textAlign: "left"
                    }}>
                        <i className="fas fa-sliders-h" style={{ width: 16, color: activeTab === "settings" ? "#F9A825" : "inherit" }}></i>
                        Portal Settings
                    </button>
                </nav>

                {/* Footer Action inside Sidebar */}
                <div style={{ padding: "1rem 0.8rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                    <button onClick={handleLogout} style={{
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%",
                        padding: "0.65rem", background: "rgba(244, 67, 54, 0.1)", color: "#FF8A80",
                        border: "1px solid rgba(244, 67, 54, 0.2)", borderRadius: 8, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s"
                    }}>
                        <i className="fas fa-sign-out-alt"></i> Logout Portal
                    </button>
                </div>
            </aside>

            {/* ----------------- MAIDHUI YA DASHBOARD (KULIA) ----------------- */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflowX: "hidden" }}>

                {/* TOP HEADER BAR */}
                <header style={{
                    background: "#ffffff", color: "#0D3B1F", padding: "1.1rem 2rem",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
                    borderBottom: "1px solid #E0E8E0"
                }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "#0D3B1F" }}>
                            {activeTab === "overview" && "Investment Overview Dashboard"}
                            {activeTab === "financials" && "Financial Analytics Statement"}
                            {activeTab === "settings" && "Portal Access Configuration"}
                        </h2>
                        <p style={{ margin: "2px 0 0 0", fontSize: "0.75rem", color: "#6B8070" }}>
                            Karibu tena, angalia maendeleo na matumizi ya mitaji yako ya afya Arusha.
                        </p>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Link to="/" style={{
                            color: "#0D3B1F", fontSize: "0.78rem", textDecoration: "none",
                            display: "flex", alignItems: "center", gap: 6,
                            padding: "0.45rem 0.9rem", borderRadius: 8,
                            border: "1px solid #D4DDD4", background: "#fff"
                        }}>
                            <i className="fas fa-arrow-left" style={{ fontSize: "0.72rem" }}></i>
                            Back to Portal
                        </Link>
                        <div style={{ textAlign: "right" }}>
                            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#1B5E20", display: "block" }}>Online Sync</span>
                            <span style={{ fontSize: "0.65rem", color: "#6B8070" }}>Database is up-to-date</span>
                        </div>
                        <div style={{ width: 8, height: 8, background: "#4CAF50", borderRadius: "50%", animation: "pulse 2s infinite" }}></div>
                    </div>
                </header>

                {/* MAIN CONTENT AREA */}
                <main style={{ padding: "2rem", maxWidth: 1300, width: "100%", boxSizing: "border-box" }}>

                    {activeTab === "overview" ? (
                        <>
                            {/* TOP CARDS GRID */}
                            <div style={{
                                display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: "1.2rem", marginBottom: "2rem"
                            }}>
                                <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0", boxShadow: "0 2px 4px rgba(0,0,0,0.01)" }}>
                                    <div style={{ fontSize: "0.7rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>Sponsored Projects</div>
                                    <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0D3B1F", marginTop: 4 }}>{stats.total}</div>
                                    <div style={{ display: "flex", gap: 10, fontSize: "0.68rem", color: "#6B8070", marginTop: 8 }}>
                                        <span>🏁 {stats.planned} Planned</span>
                                        <span>⚡ {stats.ongoing} Active</span>
                                    </div>
                                </div>

                                <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0", boxShadow: "0 2px 4px rgba(0,0,0,0.01)" }}>
                                    <div style={{ fontSize: "0.7rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>Total Investment Budget</div>
                                    <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#0D3B1F", marginTop: 6 }}>{fmt(stats.total_budget)}</div>
                                    <div style={{ fontSize: "0.68rem", color: "#C62828", marginTop: 8, fontWeight: 500 }}>
                                        <i className="fas fa-exclamation-triangle"></i> {stats.overdue} Overdue Projects
                                    </div>
                                </div>

                                <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0", boxShadow: "0 2px 4px rgba(0,0,0,0.01)" }}>
                                    <div style={{ fontSize: "0.7rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>Funds Utilized (Spent)</div>
                                    <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#B71C1C", marginTop: 6 }}>{fmt(stats.total_spent)}</div>
                                    <div style={{ fontSize: "0.68rem", color: "#6B8070", marginTop: 8 }}>Total cash drawn down</div>
                                </div>

                                <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0", borderLeft: "4px solid #1B5E20", boxShadow: "0 4px 6px rgba(13,59,31,0.02)" }}>
                                    <div style={{ fontSize: "0.7rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>Total Remaining Balance</div>
                                    <div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#1B5E20", marginTop: 6 }}>{fmt(stats.total_remaining)}</div>
                                    <div style={{ fontSize: "0.68rem", color: "#1B5E20", marginTop: 8, fontWeight: 500 }}>Unutilized funding wallet</div>
                                </div>

                                <div style={{ background: "#fff", padding: "1.2rem", borderRadius: 12, border: "1px solid #E0E8E0", boxShadow: "0 2px 4px rgba(0,0,0,0.01)" }}>
                                    <div style={{ fontSize: "0.7rem", color: "#6B8070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>Portfolio Progress Avg</div>
                                    <div style={{ fontSize: "1.6rem", fontWeight: 700, color: "#F9A825", marginTop: 4 }}>{stats.total_progress}%</div>
                                    <div style={{ width: "100%", height: 5, background: "#E8EDE8", borderRadius: 3, marginTop: 10, overflow: "hidden" }}>
                                        <div style={{ width: `${stats.total_progress}%`, height: "100%", background: "#F9A825" }} />
                                    </div>
                                </div>
                            </div>

                            {/* CORE DATA BODY GRID (LIST + DETAILED PANEL) */}
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "1.5rem", alignItems: "start" }}>

                                {/* LEFT: PROJECTS SEARCH & LIST */}
                                <div>
                                    <div style={{
                                        display: "flex", gap: "1rem", background: "#fff", padding: "0.9rem 1.2rem",
                                        borderRadius: 12, border: "1px solid #E0E8E0", marginBottom: "1.2rem", boxShadow: "0 2px 4px rgba(0,0,0,0.01)"
                                    }}>
                                        <div style={{ flex: 1, position: "relative" }}>
                                            <i className="fas fa-search" style={{ position: "absolute", left: 12, top: 11, color: "#A0B0A5", fontSize: "0.85rem" }}></i>
                                            <input type="text" placeholder="Search project name or ward..."
                                                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                                style={{
                                                    width: "100%", padding: "0.55rem 0.8rem 0.55rem 2.3rem", border: "1px solid #D4DDD4",
                                                    borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
                                                }} />
                                        </div>

                                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                                            style={{
                                                padding: "0.55rem 1rem", border: "1px solid #D4DDD4", borderRadius: 8,
                                                fontSize: "0.85rem", background: "#fff", outline: "none", color: "#0D3B1F", fontWeight: 500
                                            }}>
                                            <option value="">All Statuses</option>
                                            <option value="planned">Planned</option>
                                            <option value="ongoing">Ongoing</option>
                                            <option value="completed">Completed</option>
                                            <option value="overdue">Overdue</option>
                                        </select>
                                    </div>

                                    {loading ? (
                                        <div style={{ padding: "5rem", textAlign: "center", color: "#6B8070" }}>
                                            <div style={{
                                                width: 32, height: 32, border: "3px solid #E8EDE8", borderTop: "3px solid #1B5E20",
                                                borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 1rem"
                                            }}></div>
                                            Loading investments data...
                                        </div>
                                    ) : filteredProjects.length === 0 ? (
                                        <div style={{
                                            background: "#fff", padding: "4rem 2rem", textAlign: "center",
                                            borderRadius: 12, border: "1px solid #E0E8E0", color: "#6B8070", fontSize: "0.85rem"
                                        }}>
                                            <i className="fas fa-folder-open" style={{ fontSize: "2.2rem", color: "#D4DDD4", marginBottom: "0.8rem", display: "block" }}></i>
                                            No investment records match your filtration.
                                        </div>
                                    ) : (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                                            {filteredProjects.map(p => (
                                                <div key={p.id} onClick={() => setSelectedProject(p)}
                                                    style={{
                                                        background: "#fff", padding: "1.2rem", borderRadius: 12,
                                                        border: selectedProject?.id === p.id ? "2px solid #1B5E20" : "1px solid #E0E8E0",
                                                        cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center",
                                                        transition: "all 0.2s", boxShadow: selectedProject?.id === p.id ? "0 4px 14px rgba(13,59,31,0.06)" : "0 2px 4px rgba(0,0,0,0.01)"
                                                    }}>
                                                    <div style={{ display: "flex", gap: 14, alignItems: "start" }}>
                                                        <div style={{
                                                            width: 38, height: 38, background: "#F3F6F3", borderRadius: 8,
                                                            display: "flex", alignItems: "center", justifyContent: "center", color: "#1B5E20"
                                                        }}>
                                                            <i className={`fas ${TYPE_ICONS[p.project_type]?.icon || 'fa-project-diagram'}`}></i>
                                                        </div>
                                                        <div>
                                                            <h4 style={{ margin: 0, fontSize: "0.92rem", color: "#0D1F0F", fontWeight: 600 }}>{p.project_name}</h4>
                                                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5, fontSize: "0.78rem", color: "#6B8070" }}>
                                                                <span><i className="fas fa-map-marker-alt" style={{ marginRight: 3 }}></i>{p.facility?.facility_name || "Facility"}, {p.ward}</span>
                                                                <span>•</span>
                                                                <span>Budget: <strong style={{ color: "#0D3B1F" }}>{fmt(p.budget?.allocated_amount || p.budget)}</strong></span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                                                        <div style={{ textAlign: "right" }}>
                                                            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: STATUS_COLOR[p.status]?.color || "#0D1F0F" }}>{p.progress || 0}%</span>
                                                            <div style={{ width: 60, height: 4, background: "#E8EDE8", borderRadius: 2, marginTop: 4, overflow: "hidden" }}>
                                                                <div style={{ width: `${p.progress || 0}%`, height: "100%", background: STATUS_COLOR[p.status]?.bar || "#4CAF50" }} />
                                                            </div>
                                                        </div>
                                                        <span style={{
                                                            padding: "0.3rem 0.65rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 600,
                                                            background: STATUS_COLOR[p.status]?.bg || "#F3F6F3", color: STATUS_COLOR[p.status]?.color || "#6B8070"
                                                        }}>
                                                            {STATUS_COLOR[p.status]?.label || p.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* RIGHT: COMPREHENSIVE SIDE DETAILS PANEL */}
                                <div>
                                    {!selectedProject ? (
                                        <div style={{
                                            background: "rgba(255,255,255,0.6)", border: "1px dashed #C8D3C8",
                                            borderRadius: 12, padding: "3.5rem 1.5rem", textAlign: "center", color: "#6B8070", fontSize: "0.82rem", lineHeight: 1.5
                                        }}>
                                            <i className="fas fa-info-circle" style={{ fontSize: "1.5rem", color: "#A0B0A5", display: "block", marginBottom: "0.5rem" }}></i>
                                            Select any health infrastructure project from the left side list to load its comprehensive execution metrics, financials, and milestones.
                                        </div>
                                    ) : (
                                        <div style={{
                                            background: "#fff", border: "1px solid #E0E8E0", borderRadius: 12,
                                            padding: "1.5rem", position: "sticky", top: 90, boxShadow: "0 4px 20px rgba(0,0,0,0.02)"
                                        }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
                                                <span style={{
                                                    padding: "0.25rem 0.6rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 600,
                                                    background: STATUS_COLOR[selectedProject.status]?.bg, color: STATUS_COLOR[selectedProject.status]?.color
                                                }}>
                                                    {STATUS_COLOR[selectedProject.status]?.label}
                                                </span>
                                                <button onClick={() => setSelectedProject(null)} style={{ border: "none", background: "none", color: "#A0B0A5", cursor: "pointer", fontSize: "1rem" }}>
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </div>

                                            <h3 style={{ margin: "0 0 0.6rem 0", fontSize: "1.05rem", fontFamily: "'Playfair Display', serif", color: "#0D3B1F", lineHeight: 1.35 }}>
                                                {selectedProject.project_name}
                                            </h3>

                                            <p style={{ fontSize: "0.8rem", color: "#6B8070", margin: "0 0 1.2rem 0", lineHeight: 1.5 }}>
                                                {selectedProject.description || "No project description available from administration."}
                                            </p>

                                            <div style={{ marginBottom: "1.2rem", background: "#F3F6F3", padding: "1rem", borderRadius: 8 }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                                                    <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#3A4F3C" }}>Project Progress</span>
                                                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: STATUS_COLOR[selectedProject.status]?.color || "#1B5E20" }}>
                                                        {selectedProject.progress || 0}%
                                                    </span>
                                                </div>
                                                <div style={{ width: "100%", height: 6, background: "#E0E8E0", borderRadius: 3, overflow: "hidden" }}>
                                                    <div style={{ width: `${selectedProject.progress || 0}%`, height: "100%", background: STATUS_COLOR[selectedProject.status]?.bar || "#4CAF50" }} />
                                                </div>
                                            </div>

                                            {/* FINANCIALS BREAKDOWN PER SELECTED PROJECT */}
                                            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", paddingBottom: "1.2rem", borderBottom: "1px solid #E8EDE8", marginBottom: "1rem" }}>
                                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                                                    <span style={{ color: "#6B8070" }}>Allocated Budget</span>
                                                    <span style={{ fontWeight: 600, color: "#0D1F0F" }}>{fmt(selectedProject.budget?.allocated_amount || selectedProject.budget)}</span>
                                                </div>
                                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                                                    <span style={{ color: "#6B8070" }}>Funds Utilized (Spent)</span>
                                                    <span style={{ fontWeight: 600, color: "#B71C1C" }}>{fmt(selectedProject.budget?.spent_amount || 0)}</span>
                                                </div>

                                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", background: "#E8F5E8", padding: "6px 8px", borderRadius: 4, marginTop: 2 }}>
                                                    <span style={{ color: "#1B5E20", fontWeight: 500 }}>Remaining Balance</span>
                                                    <span style={{ fontWeight: 700, color: "#1B5E20" }}>
                                                        {fmt((parseFloat(selectedProject.budget?.allocated_amount || selectedProject.budget || 0)) - (parseFloat(selectedProject.budget?.spent_amount || 0)))}
                                                    </span>
                                                </div>
                                            </div>

                                            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.8rem", color: "#6B8070" }}>
                                                <div><i className="fas fa-calendar-alt" style={{ width: 18, color: "#A0B0A5" }}></i> Launch Date: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.start_date ? new Date(selectedProject.start_date).toLocaleDateString() : "-"}</span></div>
                                                <div><i className="fas fa-calendar-check" style={{ width: 18, color: "#A0B0A5" }}></i> Target Delivery: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.end_date ? new Date(selectedProject.end_date).toLocaleDateString() : "-"}</span></div>
                                                <div><i className="fas fa-clinic-medical" style={{ width: 18, color: "#A0B0A5" }}></i> Health Facility: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.facility?.facility_name || "N/A"}</span></div>
                                                <div><i className="fas fa-map-signs" style={{ width: 18, color: "#A0B0A5" }}></i> Regional Ward: <span style={{ color: "#0D1F0F", fontWeight: 500 }}>{selectedProject.ward} Ward</span></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                            </div>
                        </>
                    ) : activeTab === "financials" ? (
                        <FinancialReport />
                    ) : (
                        <div style={{ background: "#fff", padding: "4rem 2rem", borderRadius: 16, border: "1px solid #E0E8E0", textAlign: "center" }}>
                            <i className="fas fa-tools" style={{ fontSize: "2.5rem", color: "#F9A825", marginBottom: "1rem" }}></i>
                            <h3 style={{ margin: 0, color: "#0D3B1F" }}>Tab Module view Under Construction</h3>
                            <p style={{ color: "#6B8070", fontSize: "0.85rem", maxWidth: 400, margin: "8px auto 0" }}>
                                Taarifa na takwimu zote za kichupo hiki zinatengenezwa, kwa sasa tumia kile cha <strong>Overview Portfolio</strong> kushoto.
                            </p>
                        </div>
                    )}
                </main>
            </div>

            {/* CSS KEYFRAMES ANIMATION */}
            <style>{`
                @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
                @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(76, 175, 80, 0); } 100% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0); } }
            `}</style>
        </div>
    );
}