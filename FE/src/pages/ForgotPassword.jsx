
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5001/api/auth";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add("auth-body");

    return () => {
      document.body.classList.remove("auth-body");
    };
  }, []);

  async function authRequest(endpoint, body) {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  }

  function showMessage(text, type = "error") {
    setMessage(text);
    setMessageType(type);
  }

  // STEP 1: Generate Demo OTP

  async function handleSendOtp(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const data = await authRequest("forgot-password", {
        email: normalizedEmail
      });

      setEmail(normalizedEmail);
      setDemoOtp(data.demoOtp);
      setOtp("");
      setResetToken("");
      setStep(2);

      showMessage(
        "Demo OTP generated successfully.",
        "success"
      );

    } catch (error) {
      showMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: Verify OTP

  async function handleVerifyOtp(e) {
    e.preventDefault();

    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      showMessage("Enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const data = await authRequest("verify-otp", {
        email,
        otp
      });

      setResetToken(data.resetToken);
      setDemoOtp("");
      setOtp("");
      setStep(3);

      showMessage(
        "OTP verified successfully.",
        "success"
      );

    } catch (error) {
      showMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // STEP 3: Reset Password

  async function handleResetPassword(e) {
    e.preventDefault();

    setMessage("");

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      showMessage(
        "Password must contain at least 8 characters, uppercase, lowercase and a number, with a maximum of 72 bytes."
      );
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await authRequest("reset-password", {
        email,
        resetToken,
        password
      });

      setResetToken("");
      setPassword("");
      setConfirmPassword("");

      window.alert(
        "Password reset successfully! Please sign in with your new password."
      );

      navigate("/login", { replace: true });

    } catch (error) {
      showMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function restartRecovery() {
    setStep(1);
    setOtp("");
    setDemoOtp("");
    setResetToken("");
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  return (
    <>
      <div className="noise"></div>

      <main className="simple-auth">

        <Link className="brand" to="/login">
          <span className="brand-mark">F</span>
          <span>Findly Campus</span>
        </Link>

        <section className="reset-card">

          {/* Three-step progress */}

          <div className="stepper">

            <div className={`step ${step >= 1 ? "active" : ""}`}>
              <b>1</b>
              <span>Verify email</span>
            </div>

            <div className="step-line"></div>

            <div className={`step ${step >= 2 ? "active" : ""}`}>
              <b>2</b>
              <span>Enter code</span>
            </div>

            <div className="step-line"></div>

            <div className={`step ${step >= 3 ? "active" : ""}`}>
              <b>3</b>
              <span>Reset</span>
            </div>

          </div>

          {/* Status message */}

          {message && (
            <div
              id="authMessage"
              className={`form-message ${messageType}`}
              role="status"
            >
              {message}
            </div>
          )}

          {/* STEP 1 */}

          {step === 1 && (
            <div id="resetStep1" className="reset-step">

              <span className="eyebrow">
                ACCOUNT RECOVERY
              </span>

              <h2>First, verify your email</h2>

              <p className="muted">
                Enter your registered demo account email
                to generate a verification code.
              </p>

              <form
                id="verifyResetEmailForm"
                className="stack-form"
                onSubmit={handleSendOtp}
              >

                <label>
                  Registered email

                  <div className="input-wrap">
                    <span className="input-icon">✉</span>

                    <input
                      id="resetEmail"
                      type="email"
                      placeholder="you@campus.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </label>

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Generating code..."
                    : "Verify email & generate code"}
                  <span>→</span>
                </button>

              </form>
            </div>
          )}

          {/* STEP 2 */}

          {step === 2 && (
            <div id="resetStep2" className="reset-step">

              <span className="eyebrow">
                EMAIL VERIFICATION
              </span>

              <h2>Enter verification code</h2>

              <p className="muted">
                Enter the 6-digit verification code
                generated for {email}.
              </p>

              {demoOtp && (
                <div
                  className="form-message success"
                  style={{
                    textAlign: "center",
                    padding: "16px",
                    margin: "16px 0"
                  }}
                >
                  <strong>Demo OTP</strong>

                  <div
                    style={{
                      fontSize: "28px",
                      fontWeight: "800",
                      letterSpacing: "6px",
                      margin: "10px 0"
                    }}
                  >
                    {demoOtp}
                  </div>

                  <small>
                    Valid for 5 minutes.
                    Local evaluation only.
                  </small>
                </div>
              )}

              <form
                id="verifyResetOtpForm"
                className="stack-form"
                onSubmit={handleVerifyOtp}
              >

                <label>
                  Verification code

                  <div className="input-wrap">

                    <span className="input-icon">#</span>

                    <input
                      id="resetOtp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        )
                      }
                      disabled={loading}
                      required
                    />

                  </div>
                </label>

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Verifying..."
                    : "Verify code"}
                  <span>→</span>
                </button>

              </form>

              <p className="center">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    textDecoration: "underline",
                    font: "inherit"
                  }}
                >
                  Generate new code
                </button>
              </p>

              <p className="center">
                <button
                  type="button"
                  onClick={restartRecovery}
                  disabled={loading}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    textDecoration: "underline",
                    font: "inherit"
                  }}
                >
                  ← Change email
                </button>
              </p>

            </div>
          )}

          {/* STEP 3 */}

          {step === 3 && (
            <div id="resetStep3" className="reset-step">

              <span className="eyebrow">
                CREATE NEW PASSWORD
              </span>

              <h2>Reset your password</h2>

              <p className="muted">
                Create a new password for your
                Findly Campus account.
              </p>

              <form
                id="resetPasswordForm"
                className="stack-form"
                onSubmit={handleResetPassword}
              >

                <label>
                  New password

                  <div className="input-wrap">

                    <span className="input-icon">⚿</span>

                    <input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      maxLength={72}
                      disabled={loading}
                      required
                    />

                  </div>
                </label>

                <label>
                  Confirm password

                  <div className="input-wrap">

                    <span className="input-icon">⚿</span>

                    <input
                      id="confirmNewPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      minLength={8}
                      maxLength={72}
                      disabled={loading}
                      required
                    />

                  </div>
                </label>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) =>
                      setShowPassword(e.target.checked)
                    }
                  />
                  Show password
                </label>

                <p className="muted">
                  Use at least 8 characters, including
                  uppercase, lowercase and a number.
                </p>

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Resetting password..."
                    : "Reset password"}
                  <span>→</span>
                </button>

              </form>

              <p className="center">
                <button
                  type="button"
                  onClick={restartRecovery}
                  disabled={loading}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    textDecoration: "underline",
                    font: "inherit"
                  }}
                >
                  ← Restart recovery
                </button>
              </p>

            </div>
          )}

          <p className="center">
            <Link to="/login">
              ← Back to sign in
            </Link>
          </p>

        </section>
      </main>
    </>
  );
}
