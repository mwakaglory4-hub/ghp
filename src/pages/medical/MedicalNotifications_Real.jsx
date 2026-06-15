import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const TYPE_CONFIG = {
    project: { icon: "fa-project-diagram", bg: "#E8F5E9", color: "#1B5E20", label: "Project" },
    facility_need: { icon: "fa-tools", bg: "#F3E5F5", color: "#6A1B9A", label: "Facility Need" },
    system: { icon: "fa-cog", bg: "#F3F6F3", color: "#6B8070", label: "System" },
};

const COLOR_CONFIG = {
    red: { dot: "#C62828", bg: "#FFEBEE", color: "#C62828" },
    yellow: { dot: "#E65100", bg: "#FFF3E0", color: "#E65100" },
    green: { dot: "#1B5E20", bg: "#E8F5E9", color: "#1B5E20" },
    blue: { dot: "#1565C0", bg: "#E3F2FD", color: "#1565C0" },
};

export default function MedicalNotifications() {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [typeF, setTypeF] = useState("");
    const [activeNav, setActiveNav] = useState("Notifications");

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    useEffect(() => { fetchNotifications(); }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await api.get("/notifications");
            setNotifications(res.data.notifications || []);
        } catch (err) {
            console.error("Error fetching notifications:", err);
        } finally {
            setLoading(false);
        }
    };

    const markAllRead = async () => {
        try {
            await api.post("/notifications/mark-all-read");
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (err) {
            console.error("Error:", err);
        }
    };

    const markRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n =>
                n.id === id ? { ...n, is_read: true } : n
            ));
        } catch (err) {
            console.error("Error:", err);
        }
    };

    const deleteNotif = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error("Error:", err);
        }
    };

    const handleLogout = async () => {
        try { await api.post("/auth/logout"); } catch (e) { }
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const filtered = notifications.filter(n => {
        const matchFilter =
            filter === "all" ? true :
                filter === "unread" ? !n.is_read :
                    filter === "read" ? n.is_read : true;
        const matchType = !typeF || n.type === typeF;
        return matchFilter && matchType;
    });

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const FILTER_TABS = [
        { key: "all", label: "All", count: notifications.length },
        { key: "unread", label: "Unread", count: unreadCount },
        { key: "read", label: "Read", count: notifications.filter(n => n.is_read).length },
    ];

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
                { icon: "fa-bell", label: "Notifications", path: "/medical/notifications", badge: unreadCount },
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
                    Code Medical Officer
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

            {/* MAIN CONTAINER */}
            <div style={{ 
                flex: 1, 
                marginLeft: 240, 
                display: "flex", 
                flexDirection: "column", 
                alignItems: "center" /* FIX 1: Centers the direct sub-children horizontally */
            }}>
                
                {/* STICKY TOPBAR */}
                <div style={{
                    background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem",
                    height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
                    position: "sticky", top: 0, zIndex: 50,
                    width: "100%", boxSizing: "border-box" /* FIX 2: Ensures the bar stretches across safely */
                }}>
                    <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
                        Notifications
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

                {/* INNER CONTENT WRAPPER */}
                <div style={{ 
                    padding: "1.5rem", 
                    width: "100%", 
                    maxWidth: "1100px", 
                    boxSizing: "border-box" /* FIX 3: Removed duplicate "margin: 0 auto" layout conflict markers */
                }}>

                    {/* Header */}
                    <div style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
                    }}>
                        <div>
                            <h2 style={{
                                fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
                                color: "#0D1F0F", margin: 0
                            }}>Notifications</h2>
                            <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                                You have <strong style={{ color: "#C62828" }}>{unreadCount}</strong> unread
                                notification{unreadCount !== 1 ? "s" : ""}
                            </p>
                        </div>
                        {unreadCount > 0 && (
                            <button onClick={markAllRead}
                                style={{
                                    background: "#fff", border: "1.5px solid #6A1B9A", color: "#6A1B9A",
                                    padding: "0.45rem 1rem", borderRadius: 7, fontSize: "0.78rem", fontWeight: 600,
                                    cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
                                    fontFamily: "'DM Sans',sans-serif"
                                }}>
                                <i className="fas fa-check-double"></i> Mark All Read
                            </button>
                        )}
                    </div>

                    {/* Stats */}
                    <div style={{
                        display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))",
                        gap: "0.8rem", marginBottom: "1.2rem"
                    }}>
                        {[
                            { icon: "fa-bell", bg: "#F3E5F5", color: "#6A1B9A", num: notifications.length, label: "Total" },
                            { icon: "fa-envelope", bg: "#FFEBEE", color: "#C62828", num: unreadCount, label: "Unread" },
                            {
                                icon: "fa-tools", bg: "#F3E5F5", color: "#6A1B9A",
                                num: notifications.filter(n => n.type === "facility_need").length, label: "Facility Needs"
                            },
                            {
                                icon: "fa-mobile-alt", bg: "#E3F2FD", color: "#1565C0",
                                num: notifications.filter(n => n.sms_sent).length, label: "SMS Sent"
                            },
                        ].map(s => (
                            <div key={s.label} style={{
                                background: "#fff", borderRadius: 10, padding: "0.8rem 1rem",
                                border: "1px solid #E0E8E0", display: "flex", alignItems: "center", gap: "0.7rem"
                            }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: 8, background: s.bg, color: s.color,
                                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.88rem"
                                }}>
                                    <i className={`fas ${s.icon}`}></i>
                                </div>
                                <div>
                                    <div style={{
                                        fontFamily: "'Playfair Display',serif", fontSize: "1.2rem",
                                        fontWeight: 700, color: "#0D1F0F", lineHeight: 1
                                    }}>{s.num}</div>
                                    <div style={{ fontSize: "0.65rem", color: "#6B8070" }}>{s.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Filter Row */}
                    <div style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        flexWrap: "wrap", gap: "0.8rem", marginBottom: "1rem"
                    }}>
                        <div style={{
                            display: "flex", gap: "0.3rem", background: "#fff",
                            borderRadius: 9, padding: "0.3rem", border: "1px solid #E0E8E0"
                        }}>
                            {FILTER_TABS.map(t => (
                                <button key={t.key} onClick={() => setFilter(t.key)}
                                    style={{
                                        padding: "0.4rem 0.9rem", borderRadius: 7, border: "none",
                                        background: filter === t.key ? "#6A1B9A" : "transparent",
                                        color: filter === t.key ? "#fff" : "#6B8070",
                                        fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                                        fontFamily: "'DM Sans',sans-serif",
                                        display: "flex", alignItems: "center", gap: 5
                                    }}>
                                    {t.label}
                                    <span style={{
                                        background: filter === t.key ? "rgba(255,255,255,0.25)" : "#E8EDE8",
                                        color: filter === t.key ? "#fff" : "#6B8070",
                                        fontSize: "0.62rem", fontWeight: 700, padding: "1px 6px", borderRadius: 10
                                    }}>
                                        {t.count}
                                    </span>
                                </button>
                            ))}
                        </div>
                        <select value={typeF} onChange={e => setTypeF(e.target.value)}
                            style={{
                                padding: "0.45rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                                fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                                background: "#fff", color: "#3A4F3C"
                            }}>
                            <option value="">All Types</option>
                            <option value="project">Project</option>
                            <option value="facility_need">Facility Need</option>
                            <option value="system">System</option>
                        </select>
                    </div>

                    {/* Notifications List */}
                    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
                        <div style={{
                            padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
                            display: "flex", justifyContent: "space-between", alignItems: "center"
                        }}>
                            <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                                <i className="fas fa-bell" style={{ color: "#6A1B9A", marginRight: 6 }}></i>
                                Notifications
                            </span>
                            <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                                {filtered.length} notification{filtered.length !== 1 ? "s" : ""}
                            </span>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                                <div style={{
                                    width: 36, height: 36, border: "3px solid #E8EDE8",
                                    borderTop: "3px solid #6A1B9A", borderRadius: "50%",
                                    animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                                }}></div>
                                Loading notifications...
                            </div>
                        ) : filtered.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                                <i className="fas fa-bell-slash" style={{
                                    fontSize: "2rem", display: "block",
                                    marginBottom: "0.7rem", color: "#D4DDD4"
                                }}></i>
                                No notifications found.
                            </div>
                        ) : filtered.map(n => {
                            const tc = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
                            const cc = COLOR_CONFIG[n.color] || COLOR_CONFIG.blue;
                            return (
                                <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                                    style={{
                                        padding: "1rem 1.2rem", borderBottom: "1px solid #F3F6F3",
                                        background: n.is_read ? "#fff" : "#F5F0FF",
                                        display: "flex", alignItems: "flex-start", gap: "0.9rem",
                                        cursor: n.is_read ? "default" : "pointer", transition: "background 0.2s"
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = "#FAFCFA"}
                                    onMouseLeave={e => e.currentTarget.style.background = n.is_read ? "#fff" : "#F5F0FF"}>

                                    <div style={{
                                        width: 40, height: 40, borderRadius: 10, background: tc.bg,
                                        color: tc.color, display: "flex", alignItems: "center",
                                        justifyContent: "center", fontSize: "0.9rem", flexShrink: 0, position: "relative"
                                    }}>
                                        <i className={`fas ${tc.icon}`}></i>
                                        {!n.is_read && (
                                            <div style={{
                                                position: "absolute", top: -2, right: -2, width: 8, height: 8,
                                                borderRadius: "50%", background: cc.dot, border: "2px solid #fff"
                                            }} />
                                        )}
                                    </div>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            display: "flex", justifyContent: "space-between",
                                            alignItems: "flex-start", gap: 8, marginBottom: 3
                                        }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                                <span style={{
                                                    fontSize: "0.85rem",
                                                    fontWeight: n.is_read ? 500 : 700, color: "#0D1F0F"
                                                }}>
                                                    {n.title}
                                                </span>
                                                {!n.is_read && (
                                                    <span style={{
                                                        background: "#C62828", color: "#fff",
                                                        fontSize: "0.55rem", fontWeight: 700,
                                                        padding: "1px 5px", borderRadius: 8
                                                    }}>NEW</span>
                                                )}
                                            </div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                                                {n.sms_sent && (
                                                    <span style={{
                                                        background: "#E3F2FD", color: "#1565C0",
                                                        fontSize: "0.62rem", fontWeight: 600, padding: "2px 6px",
                                                        borderRadius: 8, display: "inline-flex", alignItems: "center", gap: 3
                                                    }}>
                                                        <i className="fas fa-mobile-alt" style={{ fontSize: "0.58rem" }}></i>SMS
                                                    </span>
                                                )}
                                                <span style={{
                                                    background: cc.bg, color: cc.color,
                                                    fontSize: "0.62rem", fontWeight: 600, padding: "2px 7px", borderRadius: 8
                                                }}>
                                                    {n.color === "red" ? "🔴" : n.color === "yellow" ? "🟡" :
                                                        n.color === "green" ? "🟢" : "🔵"}
                                                </span>
                                            </div>
                                        </div>
                                        <p style={{
                                            fontSize: "0.78rem", color: "#6B8070",
                                            lineHeight: 1.45, margin: "0 0 5px"
                                        }}>{n.message}</p>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <span style={{ fontSize: "0.68rem", color: "#9E9E9E" }}>
                                                    <i className="fas fa-clock" style={{ marginRight: 3 }}></i>
                                                    {n.created_at?.substring(0, 16) || "—"}
                                                </span>
                                                <span style={{
                                                    background: tc.bg, color: tc.color,
                                                    fontSize: "0.62rem", fontWeight: 600, padding: "1px 6px", borderRadius: 8
                                                }}>
                                                    {tc.label}
                                                </span>
                                            </div>
                                            <button onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                                                style={{
                                                    background: "#FFEBEE", color: "#C62828", border: "none",
                                                    padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                                    cursor: "pointer", fontFamily: "'DM Sans',sans-serif"
                                                }}>
                                                <i className="fas fa-trash-alt"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}