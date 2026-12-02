
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "./supabase";

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setChecking(false);
    });
  }, []);

  if (checking) {
    return <p style={{ padding: "40px" }}>Checking login...</p>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}
