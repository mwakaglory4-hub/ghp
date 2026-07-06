import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email: email, password: password });

      if (response.data.success) {
        const { token, user } = response.data;

        // Angalia role ya mtumiaji aliyelogin
        const role = user?.role || response.data.role;

        if (role === "funder") {
          // ── KAMA NI FUNDER TIBA SEHEMU HII ──
          // Tunatunza token na data kwa ajili ya Funder Dashboard mpya
          localStorage.setItem("funderToken", token);
          localStorage.setItem("funderData", JSON.stringify(user));
          
          // Mpeleke moja kwa moja kwenye portal ya funder
          navigate("/funder/portal");
        } else {
          // ── KWA ROLES ZINGINE (Admin, Coordinator, Medical Officer) ──
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(user));

          // Inatumia ile dynamic redirect inayotoka kwenye backend
          navigate(response.data.redirect);
        }
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else if (err.response?.status === 403) {
        setError("Your account has been deactivated. Contact Admin.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      loading && setLoading(false);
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

      {/* Background decorations */}
      <div style={{
        position: "absolute", top: -100, right: -100, width: 400, height: 400,
        borderRadius: "50%", background: "rgba(249,168,37,0.06)"
      }} />
      <div style={{
        position: "absolute", bottom: -80, left: -80, width: 300, height: 300,
        borderRadius: "50%", background: "rgba(249,168,37,0.04)"
      }} />

      {/* Top bar */}
      <div style={{
        padding: "1.2rem 2rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", position: "relative", zIndex: 1
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 38, height: 38, background: "#F9A825", borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#0D3B1F", fontSize: "1rem"
          }}>
            <i className="fas fa-heartbeat"></i>
          </div>
          <div>
            <div style={{
              color: "#fff", fontFamily: "'Playfair Display', serif",
              fontSize: "0.9rem", fontWeight: 700
            }}>Arusha City Council</div>
            <div style={{
              color: "rgba(255,255,255,0.5)", fontSize: "0.62rem",
              letterSpacing: "0.04em"
            }}>Health Projects Transparency Portal</div>
          </div>
        </div>
        <Link to="/" style={{
          color: "rgba(255,255,255,0.65)", fontSize: "0.8rem",
          textDecoration: "none", display: "flex", alignItems: "center", gap: 6,
          padding: "0.4rem 0.9rem", borderRadius: 7,
          border: "1px solid rgba(255,255,255,0.15)"
        }}>
          <i className="fas fa-arrow-left" style={{ fontSize: "0.72rem" }}></i>
          Back to Portal
        </Link>
      </div>

      <div style={{
        flex: 1, display: "flex", alignItems: "center",
        justifyContent: "center", padding: "1rem 1.5rem", position: "relative", zIndex: 1
      }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          <div style={{
            background: "#fff", borderRadius: 18, overflow: "hidden",
            boxShadow: "0 24px 80px rgba(0,0,0,0.3)"
          }}>

            <div style={{
              background: "linear-gradient(135deg, #0D3B1F, #1B5E20)",
              padding: "2rem 2rem 1.8rem", textAlign: "center",
              borderBottom: "3px solid #F9A825"
            }}>
              <div style={{
                width: 56, height: 56, background: "#F9A825",
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", margin: "0 auto 1rem",
                fontSize: "1.4rem", color: "#0D3B1F"
              }}>
                <i className="fas fa-lock"></i>
              </div>
              <h1 style={{
                fontFamily: "'Playfair Display', serif", color: "#fff",
                fontSize: "1.3rem", margin: "0 0 0.3rem", fontWeight: 700
              }}>
                Welcome Back
              </h1>
              <p style={{
                color: "rgba(255,255,255,0.6)", fontSize: "0.8rem",
                margin: 0, fontWeight: 300
              }}>
                Sign in to access your dashboard
              </p>
            </div>

            <div style={{ padding: "2rem" }}>

              {/* Error message */}
              {error && (
                <div style={{
                  background: "#FFEBEE", border: "1px solid #FFCDD2",
                  borderLeft: "4px solid #C62828", borderRadius: 8,
                  padding: "0.75rem 1rem", marginBottom: "1.2rem",
                  display: "flex", alignItems: "center", gap: 8
                }}>
                  <i className="fas fa-exclamation-circle" style={{ color: "#C62828", fontSize: "0.9rem" }}></i>
                  <span style={{ color: "#C62828", fontSize: "0.82rem" }}>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin}>

                {/* Email */}
                <div style={{ marginBottom: "1.1rem" }}>
                  <label style={{
                    display: "block", fontSize: "0.78rem",
                    fontWeight: 600, color: "#3A4F3C", marginBottom: 5
                  }}>
                    Email Address
                  </label>
                  <div style={{ position: "relative" }}>
                    <i className="fas fa-envelope" style={{
                      position: "absolute",
                      left: 13, top: "50%", transform: "translateY(-50%)",
                      color: "#9E9E9E", fontSize: "0.85rem"
                    }}></i>
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(""); }}
                      placeholder="Enter your email address"
                      style={{
                        width: "100%", padding: "0.65rem 1rem 0.65rem 2.4rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8,
                        fontSize: "0.85rem", fontFamily: "'DM Sans', sans-serif",
                        outline: "none", boxSizing: "border-box"
                      }}
                      onFocus={e => e.target.style.borderColor = "#1B5E20"}
                      onBlur={e => e.target.style.borderColor = "#D4DDD4"}
                    />
                  </div>
                </div>

                {/* Password */}
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{
                    display: "block", fontSize: "0.78rem",
                    fontWeight: 600, color: "#3A4F3C", marginBottom: 5
                  }}>
                    Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <i className="fas fa-lock" style={{
                      position: "absolute",
                      left: 13, top: "50%", transform: "translateY(-50%)",
                      color: "#9E9E9E", fontSize: "0.85rem"
                    }}></i>
                    <input
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(""); }}
                      placeholder="Enter your password"
                      style={{
                        width: "100%", padding: "0.65rem 2.8rem 0.65rem 2.4rem",
                        border: "1.5px solid #D4DDD4", borderRadius: 8,
                        fontSize: "0.85rem", fontFamily: "'DM Sans', sans-serif",
                        outline: "none", boxSizing: "border-box"
                      }}
                      onFocus={e => e.target.style.borderColor = "#1B5E20"}
                      onBlur={e => e.target.style.borderColor = "#D4DDD4"}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      style={{
                        position: "absolute", right: 12, top: "50%",
                        transform: "translateY(-50%)", background: "none",
                        border: "none", cursor: "pointer", color: "#9E9E9E",
                        fontSize: "0.85rem", padding: 4
                      }}>
                      <i className={`fas ${showPass ? "fa-eye-slash" : "fa-eye"}`}></i>
                    </button>
                  </div>
                </div>

                {/* Remember me + Forgot password */}
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "1.5rem"
                }}>
                  <label style={{
                    display: "flex", alignItems: "center",
                    gap: 7, cursor: "pointer"
                  }}>
                    <input type="checkbox" checked={remember}
                      onChange={e => setRemember(e.target.checked)}
                      style={{ accentColor: "#1B5E20", width: 14, height: 14 }} />
                    <span style={{ fontSize: "0.78rem", color: "#3A4F3C" }}>Remember me</span>
                  </label>
                  <a href="/forgot-password" style={{
                    fontSize: "0.78rem",
                    color: "#1B5E20", textDecoration: "none", fontWeight: 600
                  }}>
                    Forgot Password?
                  </a>
                </div>

                {/* Login button */}
                <button type="submit" disabled={loading}
                  style={{
                    width: "100%", padding: "0.75rem",
                    background: loading ? "#A5D6A7" : "#1B5E20",
                    color: "#fff", border: "none", borderRadius: 9,
                    fontSize: "0.9rem", fontWeight: 700,
                    cursor: loading ? "not-allowed" : "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    display: "flex", alignItems: "center",
                    justifyContent: "center", gap: 8
                  }}>
                  {loading ? (
                    <>
                      <div style={{
                        width: 16, height: 16,
                        border: "2px solid rgba(255,255,255,0.4)",
                        borderTop: "2px solid #fff", borderRadius: "50%",
                        animation: "spin 0.8s linear infinite"
                      }}></div>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sign-in-alt"></i>
                      Sign In
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Footer note */}
          <p style={{
            textAlign: "center", color: "rgba(255,255,255,0.4)",
            fontSize: "0.72rem", marginTop: "1.2rem"
          }}>
            © 2024 Arusha City Council — Health Projects Monitoring System
          </p>
        </div>
      </div>

      {/* Spinner CSS */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}