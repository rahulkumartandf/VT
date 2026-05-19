import React, { useState } from "react";

export default function AdminDashboard({ customers, onLogout }) {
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

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-header-buttons">
          <button
            onClick={() => setShowChangePassword(true)}
            className="change-password-btn"
          >
            🔐 Change Password
          </button>
          <button onClick={onLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {showChangePassword && (
        <div className="modal-overlay" onClick={() => setShowChangePassword(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Change Password</h2>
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

      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Customers</h3>
          <p className="stat-number">{customers.length}</p>
        </div>
      </div>

      <div className="admin-customers-section">
        <h2>Customer Records</h2>
        {customers.length === 0 ? (
          <p className="no-data">No customer records found</p>
        ) : (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Vehicle Number</th>
                  <th>Vehicle Type</th>
                  <th>Policy Expiry</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer, index) => (
                  <tr key={index}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.vehicleNumber}</td>
                    <td>{customer.vehicleType}</td>
                    <td>{customer.expiryDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
