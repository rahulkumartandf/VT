import React, { useState } from "react";

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Get stored credentials from localStorage or use defaults
    const storedUsername = localStorage.getItem("admin-username") || "admin";
    const storedPassword = localStorage.getItem("admin-password") || "admin123";

    setTimeout(() => {
      if (username === storedUsername && password === storedPassword) {
        onLoginSuccess();
        setLoading(false);
      } else {
        setError("Invalid username or password");
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <h1 style={{ fontSize: "48px", margin: "0 0 8px 0" }}>🛡️</h1>
          <h1>Admin Portal</h1>
        </div>
        <p className="admin-subtitle">Vehicle Insurance Management System</p>

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="form-group">
            <label htmlFor="username">👤 Username:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">🔑 Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="admin-error">
              <span>❌ {error}</span>
            </div>
          )}

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading ? "🔄 Logging in..." : "✅ Login to Dashboard"}
          </button>

          <p style={{
            textAlign: "center",
            fontSize: "12px",
            color: "rgba(255, 255, 255, 0.6)",
            marginTop: "16px"
          }}>
            💡 Demo: username: <strong>admin</strong> | password: <strong>admin123</strong>
          </p>
        </form>
      </div>
    </div>
  );
}

