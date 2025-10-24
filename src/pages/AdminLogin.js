// src/pages/AdminLogin.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!supabase) {
      console.error("Supabase client not initialized");
      setErrorMsg("❌ Supabase client is not available. Check configuration.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();

      console.log("Attempting login with:", trimmedEmail);

      // Email/password sign-in
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (error) {
        console.error("Supabase login error:", error);
        setErrorMsg(`❌ Login failed: ${error.message}`);
        return;
      }

      console.log("✅ Login successful, user data:", data);
      const userId = data.user?.id;

      if (!userId) {
        console.error("❌ Login failed: Missing user ID", data);
        setErrorMsg("❌ Login failed: Missing user ID");
        await supabase.auth.signOut();
        return;
      }

      // Check profile in database
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", userId)
        .maybeSingle(); // ✅ Safe: won't throw error if no row found

      console.log("Profile fetch result:", profile);

      if (profileError) {
        console.error("Profile fetch error:", profileError);
        setErrorMsg("❌ Could not fetch profile. Please contact support.");
        await supabase.auth.signOut();
        return;
      }

      if (!profile) {
        console.warn("No profile found for this user ID:", userId);
        setErrorMsg("❌ Profile not found. Please contact the administrator.");
        await supabase.auth.signOut();
        return;
      }

      if (profile.role !== "admin") {
        console.warn("Access denied: User is not admin", profile);
        setErrorMsg("❌ You do not have permission to access the admin panel.");
        await supabase.auth.signOut();
        return;
      }

      // ✅ If admin → navigate to admin dashboard
      console.log("✅ User is admin. Redirecting to admin dashboard...");
      navigate("/admin", { replace: true });

    } catch (err) {
      console.error("Unexpected error during login:", err);
      setErrorMsg("❌ An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "10%" }}>
      <form
        onSubmit={handleLogin}
        style={{
          width: 320,
          padding: 20,
          border: "1px solid #ddd",
          borderRadius: 8,
          backgroundColor: "#fff",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: 20 }}>Admin Login</h2>

        {errorMsg && (
          <p style={{ color: "red", fontSize: 14, marginBottom: 10 }}>
            {errorMsg}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            display: "block",
            width: "100%",
            marginBottom: 10,
            padding: 8,
            borderRadius: 4,
            border: "1px solid #ccc",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            display: "block",
            width: "100%",
            marginBottom: 15,
            padding: 8,
            borderRadius: 4,
            border: "1px solid #ccc",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 10,
            background: loading ? "#999" : "red",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
