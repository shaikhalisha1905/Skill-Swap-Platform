
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Style/ForgotPassword.css";

function ForgotPassword() {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  // STEP 1 - Send reset code to email
  const handleSendCode = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage("Reset code has been sent to your email.");
      setStep(2);
    } catch (error) {
      console.error(error);
      setMessage("Server error. Please try again.");
    }
  };

  // STEP 2 - Verify code and reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            resetCode,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage("Password reset successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error(error);
      setMessage("Server error. Please try again.");
    }
  };

  return (
    <div className="forgot-page">

      <div className="forgot-card">

        <div className="forgot-logo">
          Skill<span>Swap</span>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <h1>Forgot Password?</h1>

            <p>
              <br />
              Enter your registered email address.
              We will send you a password reset code.
            </p>

            <form onSubmit={handleSendCode}>

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button type="submit">
                Send Reset Code
              </button>

            </form>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <h1>Reset Password</h1>

            <p>
              <br />
              A 6-digit reset code has been sent to your email.
            </p>

            <form onSubmit={handleResetPassword}>

              <label>Reset Code</label>

              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                maxLength={6}
                required
              />

              <label>New Password</label>

              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <label>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                required
              />

              <button type="submit">
                Reset Password
              </button>

            </form>
          </>
        )}

        {/* MESSAGE */}
        {message && (
          <div className="forgot-message">
            {message}
          </div>
        )}

        <Link to="/login" className="back-login">
          ← Back to Login
        </Link>

      </div>
    </div>
  );
}

export default ForgotPassword;
