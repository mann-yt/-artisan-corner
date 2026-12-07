import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { supabase } from "./supabase";

export default function PasswordReset() {
  const [checking, setChecking] = useState(true);
  const [canReset, setCanReset] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" && session) {
        setCanReset(true);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (data.session) {
        setCanReset(true);
      } else {
        setError(sessionError?.message || "This password-reset link is invalid or has expired. Request a new link and try again.");
      }
      setChecking(false);
    }).catch((sessionError) => {
      if (!active) return;
      setError(sessionError.message || "Unable to verify the reset link. Please request a new one.");
      setChecking(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage("Your password has been updated. You can now continue to your account.");
      setPassword("");
      setConfirmPassword("");
      window.setTimeout(() => navigate("/"), 1800);
    } catch (updateError) {
      setError(updateError.message || "Unable to update the password. Request a fresh reset link and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back"><ArrowLeft size={18} /> Back to shop</Link>
      <div className="auth-card">
        <h1>artisan's corner</h1>
        <p className="auth-subtitle">The art of handmade</p>
        <h2>Choose a new password</h2>
        {checking ? (
          <p>Verifying your password-reset link...</p>
        ) : canReset ? (
          <>
            <p>Enter your new password below.</p>
            {message && <p className="auth-notice success" role="status">{message}</p>}
            {error && <p className="auth-notice error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit}>
              <div className="password-field">
                <label className="visually-hidden" htmlFor="reset-new-password">New password</label>
                <input
                  id="reset-new-password"
                  name="new_password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="New password (at least 8 characters)"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <label className="visually-hidden" htmlFor="reset-confirm-password">Confirm new password</label>
              <input
                id="reset-confirm-password"
                name="confirm_password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                minLength={8}
                required
              />
              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Updating password..." : "Update password"}
              </button>
            </form>
          </>
        ) : (
          <>
            {error && <p className="auth-notice error" role="alert">{error}</p>}
            <p>Go back to sign in and request another password-reset email.</p>
            <Link className="auth-submit auth-submit-link" to="/auth">Return to sign in</Link>
          </>
        )}
        {canReset && <p className="auth-switch"><Link to="/auth">Back to sign in</Link></p>}
      </div>
    </div>
  );
}
