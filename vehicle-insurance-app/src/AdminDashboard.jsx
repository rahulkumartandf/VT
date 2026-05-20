import React, { useState } from "react";

export default function AdminDashboard({ customers, onBack, onLogout }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    const storedPassword = localStorage.getItem("admin-password") || "admin123";

    if (oldPassword !== storedPassword) {
      setPasswordError("Current password is incorrect");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long");
      return;
    }

    localStorage.setItem("admin-password", newPassword);
    setPasswordSuccess("✅ Password changed successfully!");

    setTimeout(() => {
      setShowChangePassword(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("");
    }, 2000);
  };

  // Calculate days remaining for policy expiry
  const getDaysRemaining = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    if (Number.isNaN(expiry.getTime())) return 0;
    const difference = expiry - today;
    return Math.ceil(difference / (1000 * 60 * 60 * 24));
  };

  // Determine status color based on days remaining
  const getStatusColor = (daysRemaining) => {
    if (daysRemaining < 0) return "critical";
    if (daysRemaining <= 30) return "warning";
    return "healthy";
  };

  // Calculate statistics
  const expiredCount = customers.filter((c) => getDaysRemaining(c.expiryDate) < 0).length;
  const warningCount = customers.filter((c) => {
    const days = getDaysRemaining(c.expiryDate);
    return days >= 0 && days <= 30;
  }).length;
  const healthyCount = customers.filter((c) => getDaysRemaining(c.expiryDate) > 30).length;

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>📊 Admin Dashboard</h1>
        <div className="admin-header-buttons">
          <button
            onClick={() => setShowChangePassword(true)}
            className="change-password-btn"
          >
            🔐 Change Password
          </button>
          <button onClick={onLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </div>

      {showChangePassword && (
        <div className="modal-overlay" onClick={() => setShowChangePassword(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🔑 Change Password</h2>
              <button
                className="modal-close-btn"
                onClick={() => setShowChangePassword(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="password-form">
              <div className="form-group">
                <label htmlFor="old-password">Current Password:</label>
                <input
                  type="password"
                  id="old-password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-password">New Password:</label>
                <input
                  type="password"
                  id="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Confirm New Password:</label>
                <input
                  type="password"
                  id="confirm-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
              </div>

              {passwordError && (
                <div className="admin-error">{passwordError}</div>
              )}

              {passwordSuccess && (
                <div className="admin-success">{passwordSuccess}</div>
              )}

              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  Update Password
                </button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowChangePassword(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enhanced Stats Cards */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>👥 Total Customers</h3>
          <p className="stat-number">{customers.length}</p>
        </div>
        <div className="stat-card">
          <h3>✅ Active Policies</h3>
          <p className="stat-number">{healthyCount}</p>
        </div>
        <div className="stat-card">
          <h3>⚠️ Expiring Soon</h3>
          <p className="stat-number">{warningCount}</p>
        </div>
        <div className="stat-card">
          <h3>🚨 Expired</h3>
          <p className="stat-number">{expiredCount}</p>
        </div>
      </div>

      <div className="admin-customers-section">
        <h2>📋 Customer Records</h2>
        {customers.length === 0 ? (
          <p className="no-data">No customer records found. Start by adding customers in the main form.</p>
        ) : (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>👤 Name</th>
                  <th>📧 Email</th>
                  <th>🚗 Vehicle Number</th>
                  <th>🏷️ Vehicle Type</th>
                  <th>📅 Policy Expiry</th>
                  <th>⏱️ Days Remaining</th>
                  <th>🎯 Status</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer, index) => {
                  const daysRemaining = getDaysRemaining(customer.expiryDate);
                  const statusColor = getStatusColor(daysRemaining);
                  
                  return (
                    <tr key={index}>
                      <td><strong>{customer.name}</strong></td>
                      <td>{customer.email}</td>
                      <td>{customer.vehicleNumber}</td>
                      <td>{customer.vehicleType}</td>
                      <td>{customer.expiryDate}</td>
                      <td><strong>{daysRemaining} days</strong></td>
                      <td>
                        {statusColor === "critical" && (
                          <span style={{ color: "#ff4757", fontWeight: "bold" }}>
                            🚨 Expired
                          </span>
                        )}
                        {statusColor === "warning" && (
                          <span style={{ color: "#ffa502", fontWeight: "bold" }}>
                            ⚠️ Expiring Soon
                          </span>
                        )}
                        {statusColor === "healthy" && (
                          <span style={{ color: "#2ed573", fontWeight: "bold" }}>
                            ✅ Active
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
