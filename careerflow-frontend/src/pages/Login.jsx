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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.92h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.41Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.36l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.93A6.02 6.02 0 0 1 6.08 12c0-.67.12-1.32.31-1.93V7.45H3.04A10 10 0 0 0 2 12c0 1.61.39 3.14 1.04 4.55l3.35-2.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.94c1.47 0 2.78.5 3.82 1.5l2.86-2.86A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.96 5.45l3.35 2.62C7.18 7.7 9.39 5.94 12 5.94Z"
      />
    </svg>
  );
}

function Login() {
    const navigate = useNavigate();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [error, setError] = useState("");

async function handleLogin(event) {
  event.preventDefault();
  setError("");

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/login/`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password,
        }),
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
  }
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

          <div className="login-options">
            <label className="login-remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button type="button" className="login-forgot">
              Forgot password?
            </button>
          </div>

        {error && (
            <p className="login-error">
                {error}
            </p>
        )}
          <button type="submit" className="login-submit">
            Sign in
          </button>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <button type="button" className="login-google">
            <span className="login-google-icon">
              <GoogleIcon />
            </span>

            <span>Continue with Google</span>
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