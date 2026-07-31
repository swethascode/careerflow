import { API_BASE_URL } from "../api";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Signup.css";

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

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

function Signup() {

    const navigate = useNavigate();

const [formData, setFormData] = useState({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
});

const [error, setError] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

function handleChange(event) {
  const { name, value } = event.target;

  setFormData((current) => ({
    ...current,
    [name]: value,
  }));
}
async function handleSignup(event) {
  event.preventDefault();
  setError("");

  if (formData.password !== formData.confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/signup/`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
  name: formData.name.trim(),

  username: formData.email
    .trim()
    .toLowerCase(),

  email: formData.email
    .trim()
    .toLowerCase(),

  password: formData.password,
}),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setError(
        data.email?.[0] ||
        data.username?.[0] ||
        data.password?.[0] ||
        "Account creation failed."
      );

      return;
    }

    localStorage.setItem(
      "careerflow-signup-name",
      formData.name.trim()
    );

    navigate("/login", {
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
    <main className="signup-page">
      <span className="signup-decoration signup-decoration--one" />
      <span className="signup-decoration signup-decoration--two" />
      <span className="signup-decoration signup-decoration--three" />

      <section className="signup-card">
        <Link to="/" className="signup-brand">
          <span className="signup-logo">CF</span>
          <span className="signup-brand-text">CareerFlow</span>
        </Link>

        <header className="signup-heading">
          <h1>Create your account</h1>
          <p>Start organizing your career journey today.</p>
        </header>

        <form
  className="signup-form"
  onSubmit={handleSignup}
>
          <label className="signup-field">
            <span className="signup-field-label">Full name</span>

            <span className="signup-input-wrapper">
              <span className="signup-input-icon">
                <UserIcon />
              </span>

             <input
  type="text"
  name="name"
  value={formData.name}
  onChange={handleChange}
  placeholder="Enter your full name"
  autoComplete="name"
  required
/>
            </span>
          </label>

          <label className="signup-field">
            <span className="signup-field-label">Email address</span>

            <span className="signup-input-wrapper">
              <span className="signup-input-icon">
                <MailIcon />
              </span>

             <input
  type="email"
  name="email"
  value={formData.email}
  onChange={handleChange}
  placeholder="you@example.com"
  autoComplete="email"
  required
/>
            </span>
          </label>

          <label className="signup-field">
            <span className="signup-field-label">Password</span>

            <span className="signup-input-wrapper">
              <span className="signup-input-icon">
                <LockIcon />
              </span>

            <input
  type={showPassword ? "text" : "password"}
  name="password"
  value={formData.password}
  onChange={handleChange}
  placeholder="Create a password"
  autoComplete="new-password"
  required
/>

              <button
                type="button"
                className="signup-eye-button"
                aria-label={
                    showPassword
                    ? "Hide password"
                    : "show password"
                }
                onClick={() =>
                    setShowPassword((current) => !current)
                }
              >
                <EyeIcon />
              </button>
            </span>
          </label>

          <label className="signup-field">
            <span className="signup-field-label">Confirm password</span>

            <span className="signup-input-wrapper">
              <span className="signup-input-icon">
                <LockIcon />
              </span>

             <input
  type={showConfirmPassword ? "text" : "password"}
  name="confirmPassword"
  value={formData.confirmPassword}
  onChange={handleChange}
  placeholder="Confirm your password"
  autoComplete="new-password"
  required
/>
              <button
                type="button"
                className="signup-eye-button"
                aria-label={
                    showConfirmPassword
                    ? "Hide confirmed password"
                    : "Show confirmed password"
                }
                onClick={() =>
                    setShowConfirmPassword(
                        (current) => !current
                    )
                }
              >
                <EyeIcon />
              </button>
            </span>
          </label>

          <label className="signup-terms">
            <input type="checkbox" required />

            <span>
              I agree to the <a href="#terms">Terms</a> and{" "}
              <a href="#privacy">Privacy Policy</a>
            </span>
          </label>
        {error && (
  <p className="signup-error">
    {error}
  </p>
)}
          <button type="submit" className="signup-submit">
            Create account
          </button>

          <div className="signup-divider">
            <span>OR</span>
          </div>

          <button type="button" className="signup-google">
            <span className="signup-google-icon">
              <GoogleIcon />
            </span>

            <span>Continue with Google</span>
          </button>
        </form>

        <p className="signup-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

export default Signup;