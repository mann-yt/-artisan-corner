import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { supabase } from "./supabase";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const isLogin = mode === "login";
  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice({ type: "", text: "" });

    const email = form.email.trim();
    if (!email) {
      setNotice({ type: "error", text: "Please enter your email address." });
      return;
    }
    if (isSignup && !form.name.trim()) {
      setNotice({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!isForgot && !form.password) {
      setNotice({ type: "error", text: "Please enter your password." });
      return;
    }

    setLoading(true);
    try {
      if (isForgot) {
        const redirectTo = `${window.location.origin}/reset-password`;
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo,
        });
        if (error) throw error;
        setNotice({
          type: "success",
          text: "If an account exists for this email, a password-reset link has been sent. Check your inbox and spam folder.",
        });
      } else if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: form.password,
        });
        if (error) throw error;
        navigate("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: { data: { full_name: form.name.trim() } },
        });
        if (error) throw error;
        setMode("login");
        setNotice({
          type: "success",
          text: "Registration successful. Check your email for a verification link before signing in.",
        });
      }
    } catch (error) {
      setNotice({ type: "error", text: error.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (nextMode) => {
    setNotice({ type: "", text: "" });
    setMode(nextMode);
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back">
        <ArrowLeft size={18} /> Back to shop
      </Link>

      <div className="auth-card">
        <h1>artisan's corner</h1>
        <p className="auth-subtitle">The art of handmade</p>

        <h2>
          {isForgot ? "Reset your password" : isLogin ? "Welcome back" : "Create your account"}
        </h2>
        <p>
          {isForgot
            ? "Enter the email address linked to your account and we'll send you a reset link."
            : isLogin
              ? "Sign in to continue your handmade journey."
              : "Join our community of handmade lovers."}
        </p>

        {notice.text && (
          <p className={`auth-notice ${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
            {notice.text}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <label className="visually-hidden" htmlFor="auth-name">Full name</label>
              <input
              id="auth-name"
              type="text"
              name="name"
              placeholder="Full name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
              />
            </>
          )}

          <label className="visually-hidden" htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            name="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          {!isForgot && (
            <div className="password-field">
              <label className="visually-hidden" htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
                minLength={6}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isForgot
                ? "Send reset link"
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
          </button>
        </form>

        {isLogin && (
          <button type="button" className="auth-text-button auth-forgot" onClick={() => changeMode("forgot")}>
            Forgot password?
          </button>
        )}

        {isForgot ? (
          <p className="auth-switch">
            Remembered your password?
            <button type="button" onClick={() => changeMode("login")}>Back to sign in</button>
          </p>
        ) : (
          <p className="auth-switch">
            {isLogin ? "New to artisan's corner?" : "Already have an account?"}
            <button type="button" onClick={() => changeMode(isLogin ? "signup" : "login")}>
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
