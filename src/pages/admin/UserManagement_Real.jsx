import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const ROLE_CONFIG = {
  admin: { label: "Admin", bg: "#E8F5E9", color: "#1B5E20", icon: "fa-user-shield" },
  coordinator: { label: "Coordinator", bg: "#FFF3E0", color: "#E65100", icon: "fa-clipboard-list" },
  medical_officer: { label: "Medical Officer", bg: "#F3E5F5", color: "#6A1B9A", icon: "fa-user-md" },
};

const AVATAR_COLORS = ["#1B5E20", "#1565C0", "#E65100", "#6A1B9A", "#C62828", "#0D3B1F"];
const FACILITIES = ["Mount Meru Regional Hospital", "Arusha District Hospital",
  "Kaloleni Health Center", "Sekei Health Center", "Themi Community Clinic", "Elerai Dispensary"];

function getInitials(name) {
  return name?.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() || "??";
}

const EMPTY_FORM = { name: "", email: "", phone: "", role: "", facility_id: "", password: "", status: "active" };

export default function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleF, setRoleF] = useState("");
  const [statusF, setStatusF] = useState("");
  const [userModal, setUserModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeNav, setActiveNav] = useState("User Management");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, facilitiesRes] = await Promise.all([
        api.get("/users"),
        api.get("/facilities"),
      ]);
      setUsers(usersRes.data.users || []);
      setFacilities(facilitiesRes.data.facilities || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const params = {};
      if (roleF) params.role = roleF;
      if (statusF) params.status = statusF;
      if (search) params.search = search;
      const res = await api.get("/users", { params });
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => { fetchUsers(); }, [roleF, statusF]);

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === "active").length,
    inactive: users.filter(u => u.status === "inactive").length,
    coordinators: users.filter(u => u.role === "coordinator").length,
    medical: users.filter(u => u.role === "medical_officer").length,
  };

  const openAdd = () => {
    setEditUser(null);
    setForm(EMPTY_FORM);
    setError("");
    setUserModal(true);
  };

  const openEdit = (u) => {
    setEditUser(u);
    setForm({
      name: u.name, email: u.email, phone: u.phone || "",
      role: u.role, facility_id: u.facility_id || "",
      password: "", status: u.status,
    });
    setError("");
    setUserModal(true);
  };

  const saveUser = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.role) {
      setError("Please fill in all required fields.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (editUser) {
        await api.put(`/users/${editUser.id}`, form);
      } else {
        if (!form.password) { setError("Password is required."); setSaving(false); return; }
        await api.post("/users", form);
      }
      await fetchData();
      setUserModal(false);
    } catch (err) {
      if (err.response?.data?.errors) {
        const errs = err.response.data.errors;
        setError(Object.values(errs).flat().join(" "));
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (u) => {
    try {
      await api.put(`/users/${u.id}/toggle-status`);
      setUsers(prev => prev.map(usr =>
        usr.id === u.id
          ? { ...usr, status: usr.status === "active" ? "inactive" : "active" }
          : usr
      ));
    } catch (err) {
      alert("Failed to update user status.");
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteUser.id}`);
      setUsers(prev => prev.filter(u => u.id !== deleteUser.id));
      setDeleteModal(false);
    } catch (err) {
      alert("Failed to delete user.");
    } finally {
      setDeleting(false);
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

  const inputStyle = {
    width: "100%", padding: "0.6rem 0.85rem", border: "1.5px solid #D4DDD4",
    borderRadius: 8, fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
    outline: "none", boxSizing: "border-box",
  };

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
            User Management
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

          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "1.2rem", flexWrap: "wrap", gap: "0.8rem"
          }}>
            <div>
              <h2 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.25rem",
                color: "#0D1F0F", margin: 0
              }}>User Management</h2>
              <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
                Manage all system users and their roles
              </p>
            </div>
            <button onClick={openAdd}
              style={{
                background: "#1B5E20", color: "#fff", border: "none",
                padding: "0.48rem 1.1rem", borderRadius: 7, fontSize: "0.8rem", fontWeight: 600,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'DM Sans',sans-serif"
              }}>
              <i className="fas fa-user-plus"></i> Add New User
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
            gap: "0.8rem", marginBottom: "1.2rem"
          }}>
            {[
              { icon: "fa-users", bg: "#E8F5E9", color: "#1B5E20", num: stats.total, label: "Total Users" },
              { icon: "fa-check-circle", bg: "#E8F5E9", color: "#1B5E20", num: stats.active, label: "Active" },
              { icon: "fa-ban", bg: "#F3F6F3", color: "#9E9E9E", num: stats.inactive, label: "Inactive" },
              { icon: "fa-clipboard-list", bg: "#FFF3E0", color: "#E65100", num: stats.coordinators, label: "Coordinators" },
              { icon: "fa-user-md", bg: "#F3E5F5", color: "#6A1B9A", num: stats.medical, label: "Medical Officers" },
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

          {/* Filters */}
          <div style={{
            background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0",
            padding: "1rem 1.2rem", marginBottom: "1rem",
            display: "flex", flexWrap: "wrap", gap: "0.8rem", alignItems: "center"
          }}>
            <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
              <i className="fas fa-search" style={{
                position: "absolute", left: 12, top: "50%",
                transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.82rem"
              }}></i>
              <input value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && fetchUsers()}
                placeholder="Search by name or email..."
                style={{
                  width: "100%", padding: "0.55rem 1rem 0.55rem 2.2rem",
                  border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif", outline: "none", boxSizing: "border-box"
                }} />
            </div>
            {[
              {
                val: roleF, set: setRoleF, opts: [["", "All Roles"], ["admin", "Admin"],
                ["coordinator", "Coordinator"], ["medical_officer", "Medical Officer"]]
              },
              {
                val: statusF, set: setStatusF, opts: [["", "All Status"],
                ["active", "Active"], ["inactive", "Inactive"]]
              },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)}
                style={{
                  padding: "0.55rem 0.9rem", border: "1.5px solid #D4DDD4", borderRadius: 8,
                  fontSize: "0.82rem", fontFamily: "'DM Sans',sans-serif", outline: "none",
                  background: "#fff", color: "#3A4F3C"
                }}>
                {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
          </div>

          {/* Table */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #E0E8E0", overflow: "hidden" }}>
            <div style={{
              padding: "0.9rem 1.2rem", borderBottom: "1px solid #F0F4F0",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>
                <i className="fas fa-users" style={{ color: "#1B5E20", marginRight: 6 }}></i>
                System Users
              </span>
              <span style={{ fontSize: "0.75rem", color: "#6B8070" }}>
                {filtered.length} user{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                <div style={{
                  width: 36, height: 36, border: "3px solid #E8EDE8",
                  borderTop: "3px solid #1B5E20", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite", margin: "0 auto 0.8rem"
                }}></div>
                Loading users...
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                  <thead>
                    <tr style={{ background: "#F3F6F3" }}>
                      {["#", "User", "Role", "Facility", "Phone", "Status", "Created", "Actions"].map(h => (
                        <th key={h} style={{
                          padding: "0.65rem 0.9rem", textAlign: "left",
                          fontWeight: 600, color: "#6B8070", fontSize: "0.7rem",
                          textTransform: "uppercase", letterSpacing: "0.04em",
                          borderBottom: "2px solid #E0E8E0", whiteSpace: "nowrap"
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={8} style={{ textAlign: "center", padding: "3rem", color: "#6B8070" }}>
                        <i className="fas fa-users" style={{
                          fontSize: "1.5rem", display: "block",
                          marginBottom: "0.5rem", color: "#D4DDD4"
                        }}></i>
                        No users found.
                      </td></tr>
                    ) : filtered.map((u, i) => {
                      const rc = ROLE_CONFIG[u.role] || ROLE_CONFIG.coordinator;
                      return (
                        <tr key={u.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                          <td style={{ padding: "0.75rem 0.9rem", color: "#6B8070", fontSize: "0.75rem" }}>{i + 1}</td>
                          <td style={{ padding: "0.75rem 0.9rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <div style={{
                                width: 34, height: 34, borderRadius: "50%",
                                background: AVATAR_COLORS[i % AVATAR_COLORS.length],
                                display: "flex", alignItems: "center", justifyContent: "center",
                                color: "#fff", fontWeight: 700, fontSize: "0.8rem", flexShrink: 0
                              }}>
                                {getInitials(u.name)}
                              </div>
                              <div>
                                <div style={{
                                  fontWeight: 600, fontSize: "0.8rem",
                                  display: "flex", alignItems: "center", gap: 5
                                }}>
                                  {u.name}
                                  {u.is_admin && (
                                    <span style={{
                                      background: "#FFF8E1", color: "#7B5E00",
                                      fontSize: "0.62rem", padding: "1px 6px",
                                      borderRadius: 8, fontWeight: 600,
                                      display: "inline-flex", alignItems: "center", gap: 3
                                    }}>
                                      <i className="fas fa-lock" style={{ fontSize: "0.55rem" }}></i>Admin
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: "0.7rem", color: "#6B8070" }}>{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem" }}>
                            <span style={{
                              background: rc.bg, color: rc.color, fontSize: "0.65rem",
                              fontWeight: 600, padding: "3px 8px", borderRadius: 10,
                              display: "inline-flex", alignItems: "center", gap: 3
                            }}>
                              <i className={`fas ${rc.icon}`} style={{ fontSize: "0.62rem" }}></i>
                              {rc.label}
                            </span>
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.75rem", color: "#6B8070" }}>
                            {u.facility?.facility_name || "—"}
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.75rem", color: "#6B8070" }}>
                            {u.phone || "—"}
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem" }}>
                            <div style={{
                              display: "flex", alignItems: "center", fontSize: "0.75rem",
                              fontWeight: 600, color: u.status === "active" ? "#1B5E20" : "#9E9E9E"
                            }}>
                              <div style={{
                                width: 7, height: 7, borderRadius: "50%",
                                background: u.status === "active" ? "#4CAF50" : "#9E9E9E",
                                marginRight: 5
                              }} />
                              {u.status.charAt(0).toUpperCase() + u.status.slice(1)}
                            </div>
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem", fontSize: "0.72rem", color: "#6B8070" }}>
                            {u.created_at?.substring(0, 10) || "—"}
                          </td>
                          <td style={{ padding: "0.75rem 0.9rem" }}>
                            {u.is_admin ? (
                              <span style={{ fontSize: "0.68rem", color: "#9E9E9E", fontStyle: "italic" }}>
                                Protected
                              </span>
                            ) : (
                              <div style={{ display: "flex", gap: 4 }}>
                                <button onClick={() => openEdit(u)}
                                  style={{
                                    background: "#E3F2FD", color: "#1565C0", border: "none",
                                    padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                    fontWeight: 600, cursor: "pointer"
                                  }}>
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button onClick={() => toggleStatus(u)}
                                  style={{
                                    background: u.status === "active" ? "#FFF3E0" : "#E8F5E9",
                                    color: u.status === "active" ? "#E65100" : "#1B5E20",
                                    border: "none", padding: "3px 8px", borderRadius: 5,
                                    fontSize: "0.68rem", fontWeight: 600, cursor: "pointer"
                                  }}>
                                  <i className={`fas ${u.status === "active" ? "fa-ban" : "fa-check"}`}></i>
                                </button>
                                <button onClick={() => { setDeleteUser(u); setDeleteModal(true); }}
                                  style={{
                                    background: "#FFEBEE", color: "#C62828", border: "none",
                                    padding: "3px 8px", borderRadius: 5, fontSize: "0.68rem",
                                    fontWeight: 600, cursor: "pointer"
                                  }}>
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ADD/EDIT MODAL */}
      {userModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setUserModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 16, width: "100%", maxWidth: 500,
            maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              padding: "1.2rem 1.4rem", borderBottom: "1px solid #E8EDE8",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <h3 style={{
                fontFamily: "'Playfair Display',serif", fontSize: "1.05rem",
                color: "#0D1F0F", margin: 0
              }}>
                <i className={`fas ${editUser ? "fa-edit" : "fa-user-plus"}`}
                  style={{ color: editUser ? "#1565C0" : "#1B5E20", marginRight: 6 }}></i>
                {editUser ? "Edit User" : "Add New User"}
              </h3>
              <button onClick={() => setUserModal(false)}
                style={{
                  background: "none", border: "none", fontSize: "1.3rem",
                  cursor: "pointer", color: "#6B8070"
                }}>×</button>
            </div>
            <div style={{ padding: "1.4rem" }}>
              {error && (
                <div style={{
                  background: "#FFEBEE", border: "1px solid #FFCDD2",
                  borderLeft: "4px solid #C62828", borderRadius: 8, padding: "0.6rem 0.9rem",
                  marginBottom: "1rem", fontSize: "0.8rem", color: "#C62828"
                }}>
                  {error}
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>
                    Full Name <span style={{ color: "#C62828" }}>*</span>
                  </label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. John Mwangi" style={inputStyle} />
                </div>
                <div>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>
                    Email <span style={{ color: "#C62828" }}>*</span>
                  </label>
                  <input type="email" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="john@arusha.go.tz" style={inputStyle} />
                </div>
                <div>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>Phone</label>
                  <input value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+255 7XX XXX XXX" style={inputStyle} />
                </div>
                <div>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>
                    Role <span style={{ color: "#C62828" }}>*</span>
                  </label>
                  <select value={form.role}
                    onChange={e => setForm({ ...form, role: e.target.value })}
                    style={inputStyle}>
                    <option value="">-- Select Role --</option>
                    <option value="coordinator">Project Coordinator</option>
                    <option value="medical_officer">Medical Officer</option>
                  </select>
                </div>
                {form.role === "medical_officer" && (
                  <div>
                    <label style={{
                      display: "block", fontSize: "0.76rem", fontWeight: 600,
                      color: "#3A4F3C", marginBottom: 4
                    }}>Assign Facility</label>
                    <select value={form.facility_id}
                      onChange={e => setForm({ ...form, facility_id: e.target.value })}
                      style={inputStyle}>
                      <option value="">-- Select Facility --</option>
                      {facilities.map(f => (
                        <option key={f.id} value={f.id}>{f.facility_name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>
                    Password {!editUser && <span style={{ color: "#C62828" }}>*</span>}
                  </label>
                  <input type="password" value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder={editUser ? "Leave blank to keep current" : "Minimum 8 characters"}
                    style={inputStyle} />
                </div>
                <div>
                  <label style={{
                    display: "block", fontSize: "0.76rem", fontWeight: 600,
                    color: "#3A4F3C", marginBottom: 4
                  }}>Status</label>
                  <select value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    style={inputStyle}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{
              padding: "1rem 1.4rem", borderTop: "1px solid #E8EDE8",
              display: "flex", justifyContent: "flex-end", gap: "0.7rem"
            }}>
              <button onClick={() => setUserModal(false)}
                style={{
                  padding: "0.5rem 1.1rem", borderRadius: 7, border: "1.5px solid #D4DDD4",
                  background: "#fff", cursor: "pointer", fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif"
                }}>Cancel</button>
              <button onClick={saveUser} disabled={saving}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#1B5E20",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                {saving ? "Saving..." : <><i className="fas fa-save"></i>
                  {editUser ? "Update User" : "Save User"}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setDeleteModal(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
          }}>
          <div style={{
            background: "#fff", borderRadius: 14, width: "100%", maxWidth: 360,
            padding: "1.8rem", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              width: 56, height: 56, background: "#FFEBEE", borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem", fontSize: "1.3rem", color: "#C62828"
            }}>
              <i className="fas fa-trash-alt"></i>
            </div>
            <h3 style={{
              fontFamily: "'Playfair Display',serif", fontSize: "1.1rem",
              color: "#0D1F0F", marginBottom: "0.5rem"
            }}>Delete User?</h3>
            <p style={{ fontSize: "0.82rem", color: "#6B8070", marginBottom: "1.4rem", lineHeight: 1.5 }}>
              Are you sure you want to delete <strong>"{deleteUser?.name}"</strong>?
              This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "0.7rem", justifyContent: "center" }}>
              <button onClick={() => setDeleteModal(false)}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, border: "1.5px solid #D4DDD4",
                  background: "#fff", cursor: "pointer", fontSize: "0.83rem",
                  fontFamily: "'DM Sans',sans-serif"
                }}>Cancel</button>
              <button onClick={confirmDelete} disabled={deleting}
                style={{
                  padding: "0.5rem 1.2rem", borderRadius: 7, background: "#C62828",
                  color: "#fff", border: "none", cursor: "pointer", fontWeight: 600,
                  fontSize: "0.83rem", fontFamily: "'DM Sans',sans-serif",
                  display: "flex", alignItems: "center", gap: 5
                }}>
                {deleting ? "Deleting..." : <><i className="fas fa-trash-alt"></i>Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}