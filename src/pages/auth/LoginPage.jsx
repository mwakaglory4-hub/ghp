import { useState } from "react";
import api from "../../api/axios"; // Hakikisha path ni sahihi kuelekea file la axios.js
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      // 1. Tunatuma data kwenda Laravel API
      const response = await api.post("/login", {
        email: email,
        password: password,
      });

      // 2. Kama login imekubali, tunatunza Token na Role
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.user.role);
      localStorage.setItem("userName", response.data.user.name);

      const userRole = response.data.user.role;

      // 3. Redirect kulingana na Role iliyotoka kwenye Database
      if (userRole === "admin") navigate("/admin/dashboard");
      else if (userRole === "health_official") navigate("/official/dashboard");
      else if (userRole === "healthcoordinator") navigate("/coordinator/dashboard"); // Jina lililopo kwenye Database yako
      else if (userRole === "medical_officer") navigate("/medical/dashboard");
      else navigate("/dashboard");

    } catch (err) {
      // 4. Kama kuna kosa (mfano password imekosewa au server imezimwa)
      setError(err.response?.data?.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0D3B1F 0%, #1B5E20 50%, #2E7D32 100%)",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'DM Sans', sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>

      {/* Background decorations - Zimebaki vilevile */}
      <div style={{ position: "absolute", top: -100, right: -100, width: 400, height: 400,
        borderRadius: "50%", background: "rgba(249,168,37,0.06)" }} />
      <div style={{ position: "absolute", bottom: -80, left: -80, width: 300, height: 300,
        borderRadius: "50%", background: "rgba(249,168,37,0.04)" }} />

      {/* Top bar */}
      <div style={{ padding: "1.2rem 2rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, background: "#F9A825", borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#0D3B1F", fontSize: "1rem" }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{ color: "#fff", fontFamily: "'Playfair Display', serif",
              fontSize: "0.9rem", fontWeight: 700 }}>Arusha City Council</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.62rem",
              letterSpacing: "0.04em" }}>Health Projects Transparency Portal</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", alignItems: "center",
        justifyContent: "center", padding: "1rem 1.5rem", position: "relative", zIndex: 1 }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          <div style={{ background: "#fff", borderRadius: 18, overflow: "hidden",
            boxShadow: "0 24px 80px rgba(0,0,0,0.3)" }}>

            {/* Header */}
            <div style={{ background: "linear-gradient(135deg, #0D3B1F, #1B5E20)",
              padding: "2rem 2rem 1.8rem", textAlign: "center",
              borderBottom: "3px solid #F9A825" }}>
              <div style={{ width: 56, height: 56, background: "#F9A825",
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", margin: "0 auto 1rem",
                fontSize: "1.4rem", color: "#0D3B1F" }}>
                <i className="fas fa-lock"></i>
              </div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#fff",
                fontSize: "1.3rem", margin: "0 0 0.3rem", fontWeight: 700 }}>
                Welcome Back
              </h1>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem",
                margin: 0, fontWeight: 300 }}>
                Sign in using your portal credentials
              </p>
            </div>

            <div style={{ padding: "2rem" }}>
              {error && (
                <div style={{ background: "#FFEBEE", border: "1px solid #FFCDD2",
                  borderLeft: "4px solid #C62828", borderRadius: 8,
                  padding: "0.75rem 1rem", marginBottom: "1.2rem",
                  display: "flex", alignItems: "center", gap: 8 }}>
                  <i className="fas fa-exclamation-circle" style={{ color: "#C62828", fontSize: "0.9rem" }}></i>
                  <span style={{ color: "#C62828", fontSize: "0.82rem" }}>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: "1.1rem" }}>
                  <label style={{ display: "block", fontSize: "0.78rem",
                    fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>Email Address</label>
                  <div style={{ position: "relative" }}>
                    <i className="fas fa-envelope" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.85rem" }}></i>
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(""); }}
                      placeholder="admin@atc.ac.tz"
                      style={{ width: "100%", padding: "0.65rem 1rem 0.65rem 2.4rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "1.1rem" }}>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#3A4F3C", marginBottom: 5 }}>Password</label>
                  <div style={{ position: "relative" }}>
                    <i className="fas fa-lock" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#9E9E9E", fontSize: "0.85rem" }}></i>
                    <input
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(""); }}
                      placeholder="••••••••"
                      style={{ width: "100%", padding: "0.65rem 2.8rem 0.65rem 2.4rem", border: "1.5px solid #D4DDD4", borderRadius: 8, fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9E9E9E" }}>
                      <i className={`fas ${showPass ? "fa-eye-slash" : "fa-eye"}`}></i>
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  style={{ width: "100%", padding: "0.75rem", background: loading ? "#A5D6A7" : "#1B5E20", color: "#fff", border: "none", borderRadius: 9, fontSize: "0.9rem", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              {/* Demo Section (Optional: Sasa hivi itajaza data za database) */}
              <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
                 <p style={{ fontSize: "0.7rem", color: "#9E9E9E" }}>Database Login: admin@atc.ac.tz / password123</p>
              </div>

            </div>
          </div>
        </div>
      </div>
      <style>{` @keyframes spin { to { transform: rotate(360deg); } } `}</style>
    </div>
  );
}