
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/Register.css";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();
      setMessage(data.message || "");

      if (response.ok) {
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });

        setTimeout(() => navigate("/login"), 1000);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server");
    }
  };

  const EyeIcon = ({ visible }) => (
    <svg viewBox="0 0 24 24">
      {visible ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1M6.2 6.2C3.9 7.6 2.8 9.6 2.5 12c.5 1.2 1.5 2.7 3.3 4A10 10 0 0 0 12 19c1 0 2-.2 2.9-.5" />
        </>
      ) : (
        <>
          <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );

  return (
    <div className="register-page">

      <div className="register-info">
        <div className="info-content">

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

      <div className="register-form-side">
        <div className="register-card">

          <h2>Create Account</h2>

          <p className="register-subtitle">
            Create your SkillSwap account and start your journey.
          </p>

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>

            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" className="auth-field-icon">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <label>Email Address</label>

            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" className="auth-field-icon">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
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
                name="password"
                placeholder="Create a password (minimum 6 characters)"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            <label>Confirm Password</label>

            <div className="auth-input-wrap">
              <svg viewBox="0 0 24 24" className="auth-field-icon">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>

            <button type="submit">Create Account</button>

          </form>

          {message && (
            <p className="register-message">{message}</p>
          )}

          <p className="account-text">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Register;
