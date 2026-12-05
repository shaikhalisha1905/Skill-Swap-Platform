
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        setMessage(data.message || "Invalid email or password.");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server");
    }
  };

  return (
    <div className="login-page">

      <div className="login-form-side">
        <div className="login-card">

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Login to continue your SkillSwap journey.
          </p>

          <form onSubmit={handleSubmit}>

            <label>Email Address</label>

            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" className="auth-field-icon">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>

            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" className="auth-field-icon">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24">
                    <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1M6.2 6.2C3.9 7.6 2.8 9.6 2.5 12c.5 1.2 1.5 2.7 3.3 4A10 10 0 0 0 12 19c1 0 2-.2 2.9-.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24">
                    <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <div className="forgot-password">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <button type="submit">Login</button>

          </form>

          {message && (
            <p className="login-message">{message}</p>
          )}

          <p className="account-text">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </p>

        </div>
      </div>

      <div className="login-info">
        <div className="login-info-content">

          <h1>
            Skill<span>Swap</span>
          </h1>

          <h2>Learn. Share. Grow.</h2>

          <p>
            Connect with people, exchange your knowledge,
            and discover new skills together.
          </p>

          <div className="features">
            <div className="feature">
              <span>✓</span>
              <p>Share your skills</p>
            </div>

            <div className="feature">
              <span>✓</span>
              <p>Learn from others</p>
            </div>

            <div className="feature">
              <span>✓</span>
              <p>Grow together</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
