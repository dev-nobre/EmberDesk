import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Zap,
  Users,
  BarChart2,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Resolve faster",
    desc: "Streamline workflows and resolve tickets quickly.",
  },
  {
    icon: Users,
    title: "Collaborate better",
    desc: "Work together and keep every ticket in sync.",
  },
  {
    icon: BarChart2,
    title: "Improve continuously",
    desc: "Gain insights and improve support performance.",
  },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("E-mail ou senha inválidos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        backgroundColor: "var(--color-bg)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Diamantes geométricos — lado esquerdo inferior */}
      <div
        style={{
          position: "absolute",
          bottom: "-30px",
          left: "320px",
          width: "130px",
          height: "130px",
          background: "linear-gradient(135deg, #c2410c, #f97316)",
          opacity: 0.25,
          transform: "rotate(45deg)",
          borderRadius: "10px",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "80px",
          left: "420px",
          width: "80px",
          height: "80px",
          background: "linear-gradient(135deg, #c2410c, #f97316)",
          opacity: 0.15,
          transform: "rotate(45deg)",
          borderRadius: "6px",
          zIndex: 0,
        }}
      />
      {/* Diamante — centro direita */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "46%",
          width: "60px",
          height: "60px",
          background: "linear-gradient(135deg, #c2410c, #f97316)",
          opacity: 0.12,
          transform: "translateY(-50%) rotate(45deg)",
          borderRadius: "5px",
          zIndex: 0,
        }}
      />

      {/* Lado esquerdo — pitch */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px 64px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ marginBottom: "56px" }}>
          <span style={{ fontSize: "22px", fontWeight: "700" }}>
            <span style={{ color: "var(--color-orange-primary)" }}>Ember</span>
            <span style={{ color: "var(--color-text-primary)" }}>Desk</span>
          </span>
        </div>

        <div style={{ marginBottom: "40px" }}>
          <h1
            style={{
              fontSize: "44px",
              fontWeight: "800",
              color: "var(--color-text-primary)",
              lineHeight: "1.1",
              marginBottom: "16px",
              letterSpacing: "-0.5px",
            }}
          >
            Smarter support.
            <br />
            Stronger teams.
          </h1>
          <p
            style={{
              fontSize: "15px",
              color: "var(--color-text-secondary)",
              lineHeight: "1.6",
              maxWidth: "380px",
            }}
          >
            EmberDesk helps IT teams deliver exceptional support and resolve
            issues faster.
          </p>
          <div
            style={{
              width: "36px",
              height: "2px",
              backgroundColor: "var(--color-orange-primary)",
              marginTop: "20px",
              borderRadius: "2px",
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}
            >
              <div
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(249,115,22,0.1)",
                  border: "1px solid rgba(249,115,22,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon
                  size={15}
                  color="var(--color-orange-primary)"
                  strokeWidth={2}
                />
              </div>
              <div>
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "var(--color-text-primary)",
                    marginBottom: "2px",
                  }}
                >
                  {title}
                </p>
                <p
                  style={{
                    fontSize: "13px",
                    color: "var(--color-text-secondary)",
                    lineHeight: "1.5",
                  }}
                >
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lado direito — card de login */}
      <div
        style={{
          width: "520px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "16px",
            overflow: "hidden",
          }}
        >
          {/* Linha laranja no topo do card */}
          <div
            style={{
              height: "3px",
              backgroundColor: "var(--color-orange-primary)",
              width: "100%",
            }}
          />

          <div style={{ padding: "36px 36px 40px" }}>
            <div style={{ textAlign: "center", marginBottom: "28px" }}>
              <h2
                style={{
                  fontSize: "26px",
                  fontWeight: "700",
                  marginBottom: "6px",
                }}
              >
                <span style={{ color: "var(--color-orange-primary)" }}>
                  Ember
                </span>
                <span style={{ color: "var(--color-text-primary)" }}>Desk</span>
              </h2>
              <p
                style={{
                  fontSize: "14px",
                  color: "var(--color-text-secondary)",
                }}
              >
                Sign in to your helpdesk account
              </p>
            </div>

            {error && (
              <div
                style={{
                  marginBottom: "16px",
                  padding: "11px 14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.25)",
                  fontSize: "13px",
                  color: "#ef4444",
                }}
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "var(--color-text-secondary)",
                    marginBottom: "7px",
                  }}
                >
                  Email address
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    size={14}
                    style={{
                      position: "absolute",
                      left: "13px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--color-text-secondary)",
                      pointerEvents: "none",
                    }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    style={{
                      width: "100%",
                      padding: "10px 14px 10px 38px",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.15s",
                    }}
                    onFocus={(e) =>
                      (e.target.style.borderColor =
                        "var(--color-orange-primary)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "var(--color-border)")
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "var(--color-text-secondary)",
                    marginBottom: "7px",
                  }}
                >
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <Lock
                    size={14}
                    style={{
                      position: "absolute",
                      left: "13px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--color-text-secondary)",
                      pointerEvents: "none",
                    }}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    style={{
                      width: "100%",
                      padding: "10px 38px 10px 38px",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.15s",
                    }}
                    onFocus={(e) =>
                      (e.target.style.borderColor =
                        "var(--color-orange-primary)")
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = "var(--color-border)")
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: "absolute",
                      right: "13px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--color-text-secondary)",
                      padding: 0,
                      display: "flex",
                    }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ accentColor: "var(--color-orange-primary)" }}
                  />
                  <span
                    style={{
                      fontSize: "13px",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  style={{
                    fontSize: "13px",
                    color: "var(--color-orange-primary)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "var(--color-orange-primary)",
                  color: "#fff",
                  fontSize: "15px",
                  fontWeight: "600",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.8 : 1,
                  transition: "background-color 0.15s",
                  marginTop: "2px",
                }}
                onMouseEnter={(e) => {
                  if (!loading)
                    e.currentTarget.style.backgroundColor =
                      "var(--color-orange-hover)";
                }}
                onMouseLeave={(e) => {
                  if (!loading)
                    e.currentTarget.style.backgroundColor =
                      "var(--color-orange-primary)";
                }}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div
                  style={{
                    flex: 1,
                    height: "1px",
                    backgroundColor: "var(--color-border)",
                  }}
                />
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  or
                </span>
                <div
                  style={{
                    flex: 1,
                    height: "1px",
                    backgroundColor: "var(--color-border)",
                  }}
                />
              </div>

              <button
                type="button"
                style={{
                  width: "100%",
                  padding: "11px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "transparent",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  fontWeight: "500",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  transition: "border-color 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor =
                    "var(--color-text-secondary)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "var(--color-border)")
                }
              >
                <Shield size={14} />
                Sign in with SSO
              </button>
            </form>

            <p
              style={{
                textAlign: "center",
                fontSize: "13px",
                color: "var(--color-text-secondary)",
                marginTop: "24px",
              }}
            >
              New to EmberDesk?{" "}
              <button
                style={{
                  color: "var(--color-orange-primary)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "13px",
                  padding: 0,
                }}
              >
                Contact your administrator
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
