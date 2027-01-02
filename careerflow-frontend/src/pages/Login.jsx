import { API_BASE_URL } from "../api";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Login.css";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function Login() {
    const navigate = useNavigate();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [error, setError] = useState("");
const [isLoading, setIsLoading] = useState(false);

// Used by both the login form and the demo button
async function signIn(path, body) {
  setError("");
  setIsLoading(true);


  try {
    const response = await fetch(
      `${API_BASE_URL}${path}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setError(
        data.message ||
        "Incorrect email or password."
      );


      return;
    }
localStorage.removeItem("careerflow-user");
localStorage.removeItem("careerflow-preferences");
localStorage.removeItem("careerflow-ai-chat-history");
localStorage.removeItem("careerflow-ai-messages");
localStorage.removeItem("careerflow-mock-interviews");

localStorage.setItem(
  "careerflow-token",
  data.token
);

const profileResponse = await fetch(
  `${API_BASE_URL}/api/profile/`,
  {
    headers: {
      Authorization: `Token ${data.token}`,
    },
  }
);

if (!profileResponse.ok) {
  throw new Error(
    "Could not load the user profile."
  );
}

const profileData =
  await profileResponse.json();

localStorage.setItem(
  "careerflow-user",
  JSON.stringify({
    name: profileData.name || "User",
    email: profileData.email || "",
    role: profileData.role || "Job Seeker",
  })
);

    localStorage.setItem(
      "careerflow-authenticated",
      "true"
    );

navigate("/dashboard", {
      replace: true,
    });

      } catch (error) {
    console.error(error);

    setError(
      "Could not connect to CareerFlow backend."
    );
  } finally {
    setIsLoading(false);
  }
}

function handleLogin(event) {
  event.preventDefault();

  signIn("/api/login/", {
    email: email.trim().toLowerCase(),
    password: password,
  });
}

function handleDemo() {
  signIn("/api/demo-login/", {});
}

  return (
    <main className="login-page">
      <span className="login-decoration login-decoration--one" />
      <span className="login-decoration login-decoration--two" />
      <span className="login-decoration login-decoration--three" />

      <section className="login-card">
        <Link to="/" className="login-brand">
          <span className="login-logo">CF</span>
          <span className="login-brand-text">CareerFlow</span>
        </Link>

        <header className="login-heading">
          <h1>Welcome back</h1>
          <p>Sign in to continue your career journey.</p>
        </header>

        <form 
        className="login-form"
        onSubmit={handleLogin}>
          <label className="login-field">
            <span className="login-field-label">Email address</span>

            <span className="login-input-wrapper">
              <span className="login-input-icon">
                <MailIcon />
              </span>

             <input
  type="email"
  value={email}
  onChange={(event) =>
    setEmail(event.target.value)
  }
  placeholder="you@example.com"
  autoComplete="email"
  required
/>
            </span>
          </label>

          <label className="login-field">
            <span className="login-field-label">Password</span>

            <span className="login-input-wrapper">
              <span className="login-input-icon">
                <LockIcon />
              </span>

             <input
  type={showPassword ? "text" : "password"}
  value={password}
  onChange={(event) =>
    setPassword(event.target.value)
  }
  placeholder="Enter your password"
  autoComplete="current-password"
  required
/>
             <button
  type="button"
  className="login-eye-button"
  aria-label={
    showPassword
      ? "Hide password"
      : "Show password"
  }
  onClick={() =>
    setShowPassword((current) => !current)
  }
>
  <EyeIcon />
</button>
            </span>
          </label>

        {error && (
            <p className="login-error">
                {error}
            </p>
        )}
          {isLoading && (
            <p className="login-wait" role="status">
              Signing in. The first time can take about a minute while the
              server wakes up.
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={isLoading}
          >
            Sign in
          </button>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="login-demo"
            onClick={handleDemo}
            disabled={isLoading}
          >
            Try demo account
          </button>
        </form>

        <p className="login-switch">
          Don&apos;t have an account?{" "}
          <Link to="/signup">Create account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;