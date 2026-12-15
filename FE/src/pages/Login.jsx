
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add("auth-body");

    return () => {
      document.body.classList.remove("auth-body");
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      const session = JSON.stringify({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        token: result.token,
      });

      localStorage.removeItem("findly_session_v1");
      sessionStorage.removeItem("findly_session_v1");

      const storage = rememberMe
        ? localStorage
        : sessionStorage;

      storage.setItem("findly_session_v1", session);

      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="noise"></div>

      <main className="auth-shell">
        <section className="auth-visual">
          <Link className="brand brand-light" to="/">
            <span className="brand-mark">F</span>
            <span>Findly Campus</span>
          </Link>

          <div className="visual-copy">
            <span className="eyebrow light">
              SMART CAMPUS RECOVERY
            </span>

            <h1>
              Lost it?
              <br />
              <span>Let Findly connect the clues.</span>
            </h1>

            <p>
              A smarter lost &amp; found experience that
              compares category, color, campus zone, date
              and description to find the most probable match.
            </p>

            <div className="glass-card">
              <div className="mini-orb">82%</div>
              <div>
                <strong>Example probable match</strong>
                <p>
                  Black backpack · Library ↔ Academic Block
                </p>
              </div>
            </div>
          </div>

          <div className="visual-footer">
            <span>Built for campus communities</span>
            <span>•</span>
            <span>Final Evaluation · React</span>
          </div>
        </section>

        <section className="auth-panel">
          <div className="mobile-brand">
            <span className="brand-mark">F</span>
            <span>Findly Campus</span>
          </div>

          <div className="auth-card">
            <span className="eyebrow">WELCOME BACK</span>

            <h2>Sign in to continue</h2>

            <p className="muted">
              Access your reports and smart matches.
            </p>

            {message && (
              <div className="form-message error">
                {message}
              </div>
            )}

            <form
              className="stack-form"
              onSubmit={handleLogin}
            >
              <label>
                College email

                <div className="input-wrap">
                  <span className="input-icon">✉</span>

                  <input
                    type="email"
                    placeholder="you@campus.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </label>

              <label>
                Password

                <div className="input-wrap">
                  <span className="input-icon">⌁</span>

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                  />

                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    ◉
                  </button>
                </div>
              </label>

              <div className="form-row">
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(e.target.checked)
                    }
                  />
                  Remember me
                </label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <button
                className="primary-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in →"}
              </button>
            </form>

            <div className="divider">
              <span>new to Findly?</span>
            </div>

            <Link
              className="secondary-btn"
              to="/signup"
            >
              Create student account
            </Link>
          </div>

          <p className="tiny-note">
            Secure authentication powered by Node.js,
            Express, MongoDB and JWT.
          </p>
        </section>
      </main>
    </>
  );
}
