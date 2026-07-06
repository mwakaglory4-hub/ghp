import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function FundersManagement() {
  const navigate = useNavigate();
  const [funders, setFunders] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState("");
  const [accessPin, setAccessPin] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [editingFunder, setEditingFunder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchFunders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/funders");
      if (res.data.success) {
        setFunders(res.data.funders);
      }
    } catch (err) {
      console.error("Error fetching funders:", err);
      alert("Imeshindwa kuleta orodha ya wafadhili.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFunders();
  }, []);

  const handleAddFunder = async (e) => {
    e.preventDefault();
    if (!name || !accessPin) {
      alert("Tafadhali jaza Jina na PIN ya siri!");
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        access_pin: accessPin.trim(),
        contact_email: email.trim() || null,
        contact_phone: phone.trim() || null,
      };

      const res = await api.post("/admin/funders", payload);
      if (res.data.success) {
        alert(res.data.message);
        setName("");
        setAccessPin("");
        setEmail("");
        setPhone("");
        fetchFunders();
      }
    } catch (err) {
      console.error("Error adding funder:", err);
      alert(err.response?.data?.message || "Imeshindwa kuongeza mfadhili.");
    }
  };

  const openEditModal = (funder) => {
    setEditingFunder(funder.id);
    setName(funder.name);
    setAccessPin(funder.access_pin || "");
    setEmail(funder.contact_email || "");
    setPhone(funder.contact_phone || "");
    setIsModalOpen(true);
  };

  const handleUpdateFunder = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: name.trim(),
        access_pin: accessPin.trim(),
        contact_email: email.trim() || null,
        contact_phone: phone.trim() || null,
      };

      const res = await api.put(`/admin/funders/${editingFunder}`, payload);
      if (res.data.success) {
        alert(res.data.message);
        setIsModalOpen(false);
        setEditingFunder(null);
        setName("");
        setAccessPin("");
        setEmail("");
        setPhone("");
        fetchFunders();
      }
    } catch (err) {
      console.error("Error updating funder:", err);
      alert("Imeshindwa kubadili taarifa.");
    }
  };

  const handleDelete = async (id, funderName) => {
    if (window.confirm(`Je, una uhakika unataka kumfuta mfadhili: ${funderName}?`)) {
      try {
        const res = await api.delete(`/admin/funders/${id}`);
        if (res.data.success) {
          alert(res.data.message);
          fetchFunders();
        }
      } catch (err) {
        console.error("Error deleting funder:", err);
        alert("Imeshindwa kumfuta mfadhili.");
      }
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
        { icon: "fa-tools", label: "Facility Needs", path: "/admin/facility-needs" },
        { icon: "fa-comments", label: "Citizen Feedback", path: "/admin/feedback" },
      ]
    },
    {
      section: "Reports", items: [
        { icon: "fa-chart-bar", label: "Reports", path: "/admin/reports" },
        { icon: "fa-bell", label: "Notifications", path: "/admin/notifications" },
      ]
    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", background: "#F3F6F3" }}>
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
              <div key={item.label} onClick={() => navigate(item.path)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.6rem 1.2rem",
                  color: item.label === "Funders Management" ? "#F9A825" : "rgba(255,255,255,0.6)",
                  fontSize: "0.8rem", fontWeight: 500, cursor: "pointer"
                }}>
                <i className={`fas ${item.icon}`} style={{ width: 15 }}></i>
                <span style={{ flex: 1 }}>{item.label}</span>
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
            }}>{user.name?.charAt(0) || "A"}</div>
            <div>
              <div style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 600 }}>{user.name}</div>
              <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.62rem" }}>{user.email}</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, marginLeft: 240, padding: "1.5rem" }}>

        {/* HEADER */}
        <div style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", color: "#0D1F0F", margin: 0 }}>
            Funders Management
          </h2>
          <p style={{ fontSize: "0.78rem", color: "#6B8070", marginTop: 2 }}>
            Manage project sponsors, donors, and update their secure access PINs.
          </p>
        </div>

        {/* SEHEMU YA FOMU YA KUONGEZA */}
        {!isModalOpen && (
          <div style={{ background: "#fff", padding: "1.1rem 1.2rem", borderRadius: "12px", marginBottom: "1.5rem", border: "1px solid #E0E8E0" }}>
            <h3 style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F", marginTop: 0, marginBottom: "15px" }}>
              <i className="fas fa-plus" style={{ color: "#1B5E20", marginRight: 6 }}></i> Add New Funder / Sponsor
            </h3>
            <form onSubmit={handleAddFunder} style={{ display: "grid", gap: "15px", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.75rem", fontWeight: 600, color: "#3A4F3C" }}>Funder Name *</label>
                <input type="text" placeholder="e.g. WHO, UNICEF" value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0", fontSize: "0.8rem" }} required />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.75rem", fontWeight: 600, color: "#3A4F3C" }}>Access PIN *</label>
                <input type="text" placeholder="e.g. 482910" value={accessPin} onChange={(e) => setAccessPin(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0", fontSize: "0.8rem" }} required />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.75rem", fontWeight: 600, color: "#3A4F3C" }}>Contact Email</label>
                <input type="email" placeholder="donor@example.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0", fontSize: "0.8rem" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px", fontSize: "0.75rem", fontWeight: 600, color: "#3A4F3C" }}>Contact Phone</label>
                <input type="text" placeholder="+255..." value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0", fontSize: "0.8rem" }} />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <button type="submit" style={{ background: "#1B5E20", color: "white", padding: "9px 20px", border: "none", borderRadius: "6px", cursor: "pointer", width: "100%", fontWeight: 600, fontSize: "0.8rem" }}>
                  Save Funder
                </button>
              </div>
            </form>
          </div>
        )}

        {/* JEDWALI LA WAFADHILI */}
        <div style={{ background: "#fff", borderRadius: "12px", border: "1px solid #E0E8E0", overflow: "hidden" }}>
          <div style={{ padding: "0.9rem 1.1rem", borderBottom: "1px solid #F0F4F0" }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#0D1F0F" }}>
              <i className="fas fa-hand-holding-usd" style={{ color: "#1B5E20", marginRight: 6 }}></i> Registered Funders List
            </span>
          </div>

          {loading ? <p style={{ padding: "20px", fontSize: "0.8rem", color: "#6B8070" }}>Loading funders...</p> : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
              <thead>
                <tr style={{ background: "#F9FBF9", textAlign: "left", borderBottom: "1px solid #E0E8E0" }}>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>#</th>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>Funder Name</th>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>Secret PIN</th>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>Email</th>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>Phone</th>
                  <th style={{ padding: "12px", color: "#3A4F3C" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {funders.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px", color: "#6B8070" }}>No funders found.</td></tr>
                ) : funders.map((funder, index) => (
                  <tr key={funder.id} style={{ borderBottom: "1px solid #F0F4F0" }}>
                    <td style={{ padding: "12px" }}>{index + 1}</td>
                    <td style={{ padding: "12px", fontWeight: 600, color: "#0D1F0F" }}>{funder.name}</td>
                    <td style={{ padding: "12px" }}>
                      <code style={{ background: "#FFEBEE", padding: "2px 6px", borderRadius: "4px", color: "#C62828", fontWeight: 700 }}>
                        {funder.access_pin}
                      </code>
                    </td>
                    <td style={{ padding: "12px", color: "#555" }}>{funder.contact_email || "-"}</td>
                    <td style={{ padding: "12px", color: "#555" }}>{funder.contact_phone || "-"}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => openEditModal(funder)} style={{ marginRight: "8px", background: "#E3F2FD", color: "#1565C0", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: 600 }}>Edit</button>
                      <button onClick={() => handleDelete(funder.id, funder.name)} style={{ background: "#FFEBEE", color: "#C62828", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: 600 }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* MODAL YA KUHARIRI */}
        {isModalOpen && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999 }}>
            <div style={{ background: "white", padding: "25px", borderRadius: "12px", width: "400px", boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
              <h3 style={{ marginTop: 0, color: "#0D1F0F", fontFamily: "'Playfair Display', serif" }}>Edit Funder Details</h3>
              <form onSubmit={handleUpdateFunder} style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.8rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: 600 }}>Funder Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0" }} required />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: 600 }}>Access PIN</label>
                  <input type="text" value={accessPin} onChange={(e) => setAccessPin(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0" }} required />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: 600 }}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: 600 }}>Phone</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #E0E8E0" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "end", gap: "10px", marginTop: "10px" }}>
                  <button type="button" onClick={() => { setIsModalOpen(false); setEditingFunder(null); setName(""); setAccessPin(""); }} style={{ background: "#F3F6F3", color: "#555", border: "none", padding: "8px 15px", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}>Cancel</button>
                  <button type="submit" style={{ background: "#1B5E20", color: "white", border: "none", padding: "8px 15px", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}>Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}