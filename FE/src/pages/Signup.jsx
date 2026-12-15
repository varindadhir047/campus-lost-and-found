
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add("auth-body");

    return () => {
      document.body.classList.remove("auth-body");
    };
  }, []);

  function validPassword(pw) {
    return (
      pw.length >= 8 &&
      /[A-Z]/.test(pw) &&
      /[a-z]/.test(pw) &&
      /[0-9]/.test(pw)
    );
  }

  async function handleSignup(e) {
    e.preventDefault();
    setMessage("");

    if (name.trim().length < 2) {
      return setMessage("Please enter your full name.");
    }

    if (!email.includes("@") || !email.includes(".")) {
      return setMessage("Enter a valid email address.");
    }

    if (!validPassword(password)) {
      return setMessage(
        "Password must contain 8+ characters, uppercase, lowercase and a number."
      );
    }

    if (password !== confirm) {
      return setMessage("Passwords do not match.");
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Registration failed"
        );
      }

      navigate("/login", { replace: true });

    } catch (error) {
      setMessage(error.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="noise"></div>

      <main className="auth-shell compact-visual">
        <section className="auth-visual">

          <Link className="brand brand-light" to="/">
            <span className="brand-mark">F</span>
            <span>Findly Campus</span>
          </Link>

          <div className="visual-copy">
            <span className="eyebrow light">
              JOIN YOUR CAMPUS NETWORK
            </span>

            <h1>
              Every report becomes{" "}
              <span>a useful clue.</span>
            </h1>

            <p>
              Create an account, then start reporting
              and matching items.
            </p>

            <div className="feature-chips">
              <span>✓ Smart ranking</span>
              <span>✓ Campus zones</span>
              <span>✓ Privacy-first demo</span>
            </div>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-card">

            <span className="eyebrow">
              STUDENT REGISTRATION
            </span>

            <h2>Create your account</h2>

            <p className="muted">
              Use a valid email to create your account.
            </p>

            {message && (
              <div
                id="authMessage"
                className="form-message error"
              >
                {message}
              </div>
            )}

            <form
              id="signupForm"
              className="stack-form"
              onSubmit={handleSignup}
            >
              <label>
                Full name

                <div className="input-wrap">
                  <span className="input-icon">●</span>

                  <input
                    id="signupName"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    required
                  />
                </div>
              </label>

              <label>
                College email

                <div className="input-wrap">
                  <span className="input-icon">✉</span>

                  <input
                    id="signupEmail"
                    type="email"
                    placeholder="you@campus.edu"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                  />
                </div>
              </label>

              <label>
                Password

                <div className="input-wrap">
                  <span className="input-icon">⌁</span>

                  <input
                    id="signupPassword"
                    type={
                      showPassword ? "text" : "password"
                    }
                    placeholder="Min 8 chars, upper, lower & number"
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

              <label>
                Confirm password

                <div className="input-wrap">
                  <span className="input-icon">⌁</span>

                  <input
                    id="signupConfirm"
                    type="password"
                    placeholder="Repeat password"
                    value={confirm}
                    onChange={(e) =>
                      setConfirm(e.target.value)
                    }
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
                  ? "Creating account..."
                  : "Create account"}
                <span>→</span>
              </button>
            </form>

            <p className="center muted">
              Already registered?{" "}
              <Link to="/login">Sign in</Link>
            </p>

          </div>
        </section>
      </main>
    </>
  );
}
