import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const TYPE_CONFIG = {
  project: { icon: "fa-project-diagram", bg: "#E8F5E9", color: "#1B5E20", label: "Project Update", source: "coordinator" },
  feedback: { icon: "fa-comments", bg: "#E3F2FD", color: "#1565C0", label: "Citizen Feedback", source: "citizen" },
  facility_need: { icon: "fa-tools", bg: "#F3E5F5", color: "#6A1B9A", label: "Facility Need", source: "medical" },
  deadline: { icon: "fa-clock", bg: "#FFEBEE", color: "#C62828", label: "Deadline Alert", source: "system" },
  system: { icon: "fa-cog", bg: "#F3F6F3", color: "#6B8070", label: "System", source: "system" },
};

const COLOR_CONFIG = {
  red: { dot: "#C62828", bg: "#FFEBEE", color: "#C62828", label: "Urgent" },
  yellow: { dot: "#E65100", bg: "#FFF3E0", color: "#E65100", label: "Warning" },
  green: { dot: "#1B5E20", bg: "#E8F5E9", color: "#1B5E20", label: "Success" },
  blue: { dot: "#1565C0", bg: "#E3F2FD", color: "#1565C0", label: "Info" },
};

const SOURCE_CONFIG = {
  all: { label: "All", icon: "fa-bell", color: "#1B5E20", bg: "#E8F5E9" },
  citizen: { label: "Citizens", icon: "fa-users", color: "#1565C0", bg: "#E3F2FD" },
  medical: { label: "Medical Officers", icon: "fa-user-md", color: "#6A1B9A", bg: "#F3E5F5" },
  coordinator: { label: "Coordinators", icon: "fa-clipboard-list", color: "#E65100", bg: "#FFF3E0" },
  system: { label: "System", icon: "fa-cog", color: "#6B8070", bg: "#F3F6F3" },
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [source, setSource] = useState("all");
  const [typeF, setTypeF] = useState("");
  const [search, setSearch] = useState("");
  const [activeNav, setActiveNav] = useState("Notifications");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const refreshRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchNotifications();

    if (autoRefresh) {
      refreshRef.current = setInterval(fetchNotifications, 30000);
    }
    return () => clearInterval(refreshRef.current);
  }, [autoRefresh, source, typeF]); // Imeboreshwa ili kufanya refresh vichujio vikibadilika

  const fetchNotifications = async () => {
    try {
      const params = {};
      if (typeF) params.type = typeF;
      if (source !== "all") params.source = source;
      const res = await api.get("/notifications", { params });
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

  const clearAll = async () => {
    if (!window.confirm("Clear all notifications? This cannot be undone.")) return;
    try {
      await api.delete("/notifications/clear-all");
      setNotifications([]);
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
    const matchRead =
      filter === "all" ? true :
        filter === "unread" ? !n.is_read :
          filter === "read" ? n.is_read : true;

    const matchSource =
      source === "all" ? true :
        source === "citizen" ? n.type === "feedback" :
          source === "medical" ? n.type === "facility_need" :
            source === "coordinator" ? n.type === "project" :
              source === "system" ? (n.type === "system" || n.type === "deadline") : true;

    const matchType = !typeF || n.type === typeF;
    const matchSearch = !search ||
      n.title?.toLowerCase().includes(search.toLowerCase()) ||
      n.message?.toLowerCase().includes(search.toLowerCase()) ||
      n.user?.name?.toLowerCase().includes(search.toLowerCase());

    return matchRead && matchSource && matchType && matchSearch;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const citizenCount = notifications.filter(n => n.type === "feedback").length;
  const medicalCount = notifications.filter(n => n.type === "facility_need").length;
  const coordCount = notifications.filter(n => n.type === "project").length;
  const urgentCount = notifications.filter(n => n.color === "red" && !n.is_read).length;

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
        { icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs" },
        { icon: "fa-comments", label: "Citizen Feedback", path: "/admin/feedback" },
      ]
    },
    {
      section: "Reports", items: [
        { icon: "fa-chart-bar", label: "Reports", path: "/admin/reports" },
        { icon: "fa-bell", label: "Notifications", path: "/admin/notifications", badge: unreadCount },
      ]
    },
  ];

  return (
    /* MAREKEBISHO HAPA: `width: "100vw"` na `overflowX: "hidden"` ili kujaza kioo chote */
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
                {item.badge > 0 && (
                  <span style={{ background: "#C62828", color: "#fff", fontSize: "0.58rem", fontWeight: 700, padding: "1px 6px", borderRadius: 10 }}>{item.badge}</span>
                )}
              </div>
            ))}
          </div>
        ))}
        <div style={{ marginTop: "auto", padding: "1rem 1.2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.7rem" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#1B5E20", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.8rem" }}>
              {user.name?.charAt(0) || "A"}
            </div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>{user.name}</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>{user.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "0.45rem 0.75rem", background: "rgba(198,40,40,0.12)", border: "1px solid rgba(198,40,40,0.22)", borderRadius: 7, color: "#EF9A9A", fontFamily: "'DM Sans',sans-serif", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* MAIN CONTAINER - MAREKEBISHO HAPA: Hesabu kamili ya upana wa skrini bila kuacha nafasi */}
      <div style={{ flex: 1, marginLeft: 240, width: "calc(100vw - 240px)", display: "flex", flexDirection: "column" }}>

        {/* Topnav */}
        <div style={{ background: "#fff", borderBottom: "1px solid #E0E8E0", padding: "0 1.6rem", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, width: "100%" }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: "#0D1F0F" }}>
            All Notifications
            {unreadCount > 0 && (
              <span style={{ background: "#C62828", color: "#fff", fontSize: "0.62rem", fontWeight: 700, padding: "2px 7px", borderRadius: 10, marginLeft: 8 }}>
                {unreadCount} unread
              </span>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, background: "#F3F6F3", borderRadius: 20, padding: "0.3rem 0.9rem" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1B5E20", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.7rem", fontWeight: 700 }}>
              {user.name?.charAt(0) || "A"}
            </div>
            <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#0D1F0F" }}>{user.name}</span>
          </div>
        </div>

        {/* CONTENT ENVELOPE */}
        <div style={{ padding: "1.5rem", width: "100%", boxSizing: "border-box" }}>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.8rem", width: "100%" }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.4rem", color: "#0D1F0F", margin: 0 }}>Notifications Center</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>All alerts from Citizens, Medical Staff, and System Automatons</p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <button onClick={() => setAutoRefresh(!autoRefresh)} style={{ background: autoRefresh ? "#E8F5E9" : "#F3F6F3", border: autoRefresh ? "1.5px solid #A5D6A7" : "1.5px solid #D4DDD4", color: autoRefresh ? "#1B5E20" : "#6B8070", padding: "0.5rem 1rem", borderRadius: 8, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <i className={`fas ${autoRefresh ? "fa-sync fa-spin" : "fa-sync"}`}></i>
                {autoRefresh ? "Live Sync ON" : "Live Sync OFF"}
              </button>
              <button onClick={fetchNotifications} style={{ background: "#fff", border: "1.5px solid #1B5E20", color: "#1B5E20", padding: "0.5rem 1rem", borderRadius: 8, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <i className="fas fa-redo"></i> Refresh
              </button>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{ background: "#fff", border: "1.5px solid #1B5E20", color: "#1B5E20", padding: "0.5rem 1rem", borderRadius: 8, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  <i className="fas fa-check-double"></i> Mark All Read
                </button>
              )}
              <button onClick={clearAll} style={{ background: "#FFEBEE", border: "1.5px solid #FFCDD2", color: "#C62828", padding: "0.5rem 1rem", borderRadius: 8, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <i className="fas fa-trash-alt"></i> Clear All
              </button>
            </div>
          </div>

          {/* Urgent Alert */}
          {urgentCount > 0 && (
            <div style={{ background: "#FFEBEE", border: "1px solid #FFCDD2", borderLeft: "4px solid #C62828", borderRadius: 10, padding: "0.9rem 1.2rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: 10, width: "100%", boxSizing: "border-box" }}>
              <i className="fas fa-exclamation-triangle" style={{ color: "#C62828", fontSize: "1rem" }}></i>
              <span style={{ fontSize: "0.85rem", color: "#C62828" }}>
                You have <strong>{urgentCount}</strong> urgent unread notification{urgentCount !== 1 ? "s" : ""} requiring immediate action!
              </span>
            </div>
          )}

          {/* Stats Cards - Imepanuliwa ijae upana mzima */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "1.5rem", width: "100%" }}>
            {[
              { icon: "fa-bell", bg: "#E8F5E9", color: "#1B5E20", num: notifications.length, label: "Total", sub: "All notifications" },
              { icon: "fa-envelope", bg: "#FFEBEE", color: "#C62828", num: unreadCount, label: "Unread", sub: "Need attention" },
              { icon: "fa-users", bg: "#E3F2FD", color: "#1565C0", num: citizenCount, label: "From Citizens", sub: "Feedback submitted" },
              { icon: "fa-user-md", bg: "#F3E5F5", color: "#6A1B9A", num: medicalCount, label: "From Medical", sub: "Facility needs" },
              { icon: "fa-clipboard-list", bg: "#FFF3E0", color: "#E65100", num: coordCount, label: "From Coordinators", sub: "Progress updates" },
              { icon: "fa-exclamation-triangle", bg: "#FFEBEE", color: "#C62828", num: urgentCount, label: "Urgent", sub: "High priority" },
            ].map(s => (
              <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "1rem", border: "1px solid #E0E8E0", boxShadow: "0 1px 3px rgba(0,0,0,0.01)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", marginBottom: 6 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: s.bg, color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem" }}>
                    <i className={`fas ${s.icon}`}></i>
                  </div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.4rem", fontWeight: 700, color: "#0D1F0F" }}>{s.num}</div>
                </div>
                <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C" }}>{s.label}</div>
                <div style={{ fontSize: "0.68rem", color: "#9E9E9E", marginTop: 1 }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Source Filter Tabs */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", padding: "1rem", marginBottom: "1.5rem", width: "100%", boxSizing: "border-box" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#3A4F3C", marginBottom: "0.8rem" }}>
              <i className="fas fa-filter" style={{ marginRight: 6, color: "#1B5E20" }}></i> Filter by Source:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
              {Object.entries(SOURCE_CONFIG).map(([key, cfg]) => {
                const count =
                  key === "all" ? notifications.length :
                    key === "citizen" ? citizenCount :
                      key === "medical" ? medicalCount :
                        key === "coordinator" ? coordCount :
                          notifications.filter(n => n.type === "system" || n.type === "deadline").length;
                return (
                  <button key={key} onClick={() => setSource(key)} style={{ padding: "0.5rem 1.1rem", borderRadius: 20, border: "none", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.8rem", fontWeight: 600, background: source === key ? cfg.bg : "#F3F6F3", color: source === key ? cfg.color : "#6B8070", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }}>
                    <i className={`fas ${cfg.icon}`}></i>
                    {cfg.label}
                    <span style={{ background: source === key ? "rgba(0,0,0,0.08)" : "#E0E8E0", padding: "2px 6px", borderRadius: 8, fontSize: "0.68rem", marginLeft: 2 }}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters Row - Imejengwa vizuri kwa upana kamili */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", padding: "1rem", marginBottom: "1.5rem", display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", width: "100%", boxSizing: "border-box" }}>
            <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
              <i className="fas fa-search" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.85rem" }}></i>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notifications by title, body or sender name..." style={{ width: "100%", padding: "0.6rem 1rem 0.6rem 2.4rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box" }} />
            </div>

            <div style={{ display: "flex", gap: "0.3rem", background: "#F3F6F3", borderRadius: 9, padding: "0.3rem" }}>
              {[
                { key: "all", label: "All", count: notifications.length },
                { key: "unread", label: "Unread", count: unreadCount },
                { key: "read", label: "Read", count: notifications.filter(n => n.is_read).length },
              ].map(t => (
                <button key={t.key} onClick={() => setFilter(t.key)} style={{ padding: "0.45rem 1rem", borderRadius: 7, border: "none", background: filter === t.key ? "#1B5E20" : "transparent", color: filter === t.key ? "#fff" : "#6B8070", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                  {t.label}
                  <span style={{ background: filter === t.key ? "rgba(255,255,255,0.2)" : "#E0E8E0", color: filter === t.key ? "#fff" : "#6B8070", fontSize: "0.65rem", padding: "1px 6px", borderRadius: 8 }}>{t.count}</span>
                </button>
              ))}
            </div>

            <select value={typeF} onChange={e => setTypeF(e.target.value)} style={{ padding: "0.6rem 1rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", fontFamily: "'DM Sans',sans-serif", outline: "none", background: "#fff", color: "#3A4F3C", minWidth: 160 }}>
              <option value="">All Types</option>
              <option value="feedback">Citizen Feedback</option>
              <option value="facility_need">Facility Need</option>
              <option value="project">Project Update</option>
              <option value="deadline">Deadline Alert</option>
              <option value="system">System</option>
            </select>
          </div>

          {/* Notifications List */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden", width: "100%" }}>
            <div style={{ padding: "1rem 1.2rem", borderBottom: "1px solid #F0F4F0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-bell" style={{ color: "#1B5E20", marginRight: 8 }}></i>
                System Alerts Stream
                <span style={{ color: "#6B8070", fontWeight: 400, fontSize: "0.8rem", marginLeft: 6 }}>— Showing {filtered.length} of {notifications.length}</span>
              </span>
              {autoRefresh && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem", color: "#1B5E20", fontWeight: 600 }}>
                  <i className="fas fa-circle" style={{ fontSize: "0.5rem", color: "#4CAF50" }}></i> Live Feed Connected
                </div>
              )}
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "4rem", color: "#6B8070" }}>
                <div style={{ width: 40, height: 40, border: "3px solid #E8EDE8", borderTop: "3px solid #1B5E20", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 1rem" }}></div>
                Securing latest notifications from stream...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem", color: "#6B8070" }}>
                <i className="fas fa-bell-slash" style={{ fontSize: "2.5rem", display: "block", marginBottom: "1rem", color: "#D4DDD4" }}></i>
                No notifications logged under the chosen metrics.
              </div>
            ) : filtered.map(n => {
              const tc = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
              const cc = COLOR_CONFIG[n.color] || COLOR_CONFIG.blue;
              return (
                <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                  style={{
                    padding: "1.2rem", borderBottom: "1px solid #F3F6F3",
                    background: !n.is_read ? (n.color === "red" ? "#FFF5F5" : n.color === "yellow" ? "#FFFBF0" : "#F4FAF4") : "#fff",
                    display: "flex", alignItems: "flex-start", gap: "1rem",
                    cursor: !n.is_read ? "pointer" : "default", transition: "all 0.2s",
                    borderLeft: !n.is_read ? `4px solid ${cc.dot}` : "4px solid transparent",
                    width: "100%", boxSizing: "border-box"
                  }}>

                  {/* Type Icon */}
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: tc.bg, color: tc.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0, position: "relative" }}>
                    <i className={`fas ${tc.icon}`}></i>
                    {!n.is_read && (
                      <div style={{ position: "absolute", top: -3, right: -3, width: 10, height: 10, borderRadius: "50%", background: cc.dot, border: "2px solid #fff" }} />
                    )}
                  </div>

                  {/* Body Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.9rem", color: "#0D1F0F", fontWeight: !n.is_read ? 700 : 600 }}>{n.title}</span>
                        {!n.is_read && (
                          <span style={{ background: "#C62828", color: "#fff", fontSize: "0.58rem", fontWeight: 700, padding: "2px 6px", borderRadius: 6, letterSpacing: "0.03em" }}>NEW</span>
                        )}
                        <span style={{ background: tc.bg, color: tc.color, fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: 10, textTransform: "uppercase" }}>{tc.label}</span>
                      </div>
                      <span style={{ background: cc.bg, color: cc.color, fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: 8, flexShrink: 0 }}>
                        {n.color === "red" ? "🔴 Urgent" : n.color === "yellow" ? "🟡 Warning" : n.color === "green" ? "🟢 Success" : "🔵 Info"}
                      </span>
                    </div>

                    <p style={{ fontSize: "0.82rem", color: "#2E3D30", lineHeight: 1.5, margin: "0 0 8px" }}>{n.message}</p>

                    {/* Meta-Footer */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {n.user && (
                          <span style={{ fontSize: "0.72rem", color: "#8E9E90", display: "flex", alignItems: "center", gap: 4, fontWeight: 500 }}>
                            <i className="fas fa-user-circle" style={{ fontSize: "0.8rem" }}></i>
                            {n.user.name}
                            <span style={{ background: "#E8EDE8", color: "#4A5D4C", padding: "1px 6px", borderRadius: 5, fontSize: "0.65rem", fontWeight: 600, textTransform: "capitalize", marginLeft: 2 }}>
                              {n.user.role?.replace("_", " ") || "system"}
                            </span>
                          </span>
                        )}
                        <span style={{ fontSize: "0.72rem", color: "#8E9E90", display: "flex", alignItems: "center", gap: 4 }}>
                          <i className="fas fa-clock"></i>
                          {n.created_at ? new Date(n.created_at).toLocaleString() : "Just now"}
                        </span>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteNotif(n.id); }} style={{ background: "transparent", border: "none", color: "#C62828", fontSize: "0.75rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: "4px 8px", borderRadius: 5, transition: "background 0.2s" }} onMouseEnter={e => e.currentTarget.style.background = "#FFEBEE"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <i className="fas fa-trash-alt"></i> Delete
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}