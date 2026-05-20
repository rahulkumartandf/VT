import React, { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

export default function LocalDataStoreApp() {
  const [customers, setCustomers] = useState([]);
  const [flashMessage, setFlashMessage] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showAdminView, setShowAdminView] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    vehicleNumber: "",
    vehicleType: "",
    expiryDate: "",
  });

  const storageAvailable = () => {
    try {
      if (typeof window === "undefined") return false;
      if (!window.localStorage) return false;

      const testKey = "test-storage";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    try {
      if (!storageAvailable()) {
        console.warn("localStorage not available");
        setCustomers([]);
        return;
      }

      const savedData = window.localStorage.getItem(
        "vehicle-insurance-data"
      );

      if (
        savedData === null ||
        savedData === undefined ||
        savedData === "undefined" ||
        savedData.trim() === ""
      ) {
        setCustomers([]);
        return;
      }

      let parsedData = [];

      try {
        parsedData = JSON.parse(savedData);
      } catch (parseError) {
        console.error("JSON parse failed", parseError);
        window.localStorage.removeItem("vehicle-insurance-data");
        setCustomers([]);
        return;
      }

      if (Array.isArray(parsedData)) {
        setCustomers(parsedData);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error("Local storage read error", error);
      setCustomers([]);
    }
  }, []);

  useEffect(() => {
    try {
      if (!storageAvailable()) return;

      window.localStorage.setItem(
        "vehicle-insurance-data",
        JSON.stringify(customers)
      );
    } catch (error) {
      console.error("Local storage write error", error);
    }
  }, [customers]);

  useEffect(() => {
    try {
      emailjs.init("54gafnp0xTzGO7ooa");
    } catch (error) {
      console.error("EmailJS initialization failed", error);
    }
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const addCustomer = () => {
    if (
      !form.name ||
      !form.email ||
      !form.vehicleNumber ||
      !form.vehicleType ||
      !form.expiryDate
    ) {
      alert("Please fill all fields");
      return;
    }

    const newCustomer = {
      id: Date.now(),
      name: form.name,
      email: form.email,
      vehicleNumber: form.vehicleNumber,
      vehicleType: form.vehicleType,
      expiryDate: form.expiryDate,
    };

    setCustomers((prev) => [...prev, newCustomer]);

    setForm({
      name: "",
      email: "",
      vehicleNumber: "",
      vehicleType: "",
      expiryDate: "",
    });
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const exportToCSV = () => {
    try {
      if (customers.length === 0) {
        alert("No records available to export");
        return;
      }

      const headers = [
        "Name",
        "Email",
        "Vehicle Number",
        "Vehicle Type",
        "Expiry Date",
      ];

      const rows = customers.map((customer) => [
        customer.name,
        customer.email,
        customer.vehicleNumber,
        customer.vehicleType,
        customer.expiryDate,
      ]);

      const csvData = [headers, ...rows]
        .map((row) =>
          row
            .map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`)
            .join(",")
        )
        .join("\n");

      const blob = new Blob([csvData], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "vehicle_insurance_records.csv";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      alert("CSV exported successfully");
    } catch (error) {
      console.error("Export failed", error);
      alert("CSV export failed");
    }
  };

  const importCSV = (event) => {
    try {
      const file = event.target.files?.[0];

      if (!file) {
        return;
      }

      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const text = e.target?.result || "";

          const rows = text
            .split("\n")
            .map((row) => row.trim())
            .filter((row) => row.length > 0);

          if (rows.length <= 1) {
            alert("CSV file is empty");
            return;
          }

          const dataRows = rows.slice(1);

          const importedCustomers = dataRows.map((row) => {
            const values = row
              .split(",")
              .map((item) => item.replace(/"/g, "").trim());

            return {
              id: Date.now() + Math.random(),
              name: values[0] || "",
              email: values[1] || "",
              vehicleNumber: values[2] || "",
              vehicleType: values[3] || "",
              expiryDate: values[4] || "",
            };
          });

          setCustomers((prev) => [...prev, ...importedCustomers]);

          alert("CSV imported successfully");
        } catch (error) {
          console.error("CSV parsing failed", error);
          alert("Invalid CSV file");
        }
      };

      reader.readAsText(file);
    } catch (error) {
      console.error("Import failed", error);
      alert("CSV import failed");
    }
  };

  const getDaysLeft = (date) => {
    const today = new Date();
    const expiry = new Date(date);

    if (Number.isNaN(expiry.getTime())) {
      return 0;
    }

    const difference = expiry - today;

    return Math.ceil(difference / (1000 * 60 * 60 * 24));
  };

  const getRecordDetails = (customer) => {
    return `Name: ${customer.name}\nEmail: ${customer.email}\nVehicle Number: ${customer.vehicleNumber}\nVehicle Type: ${customer.vehicleType}\nExpiry Date: ${customer.expiryDate}`;
  };

  const sendEmailNotification = async (customer) => {
    try {
      const recipientEmail = customer.email?.trim();

      if (!recipientEmail) {
        alert("Customer email address is missing");
        return;
      }

      const emailTemplateParams = {
        to_email: recipientEmail,
        user_email: recipientEmail,
        customer_email: recipientEmail,
        reply_to: recipientEmail,
        email: recipientEmail,
        recipient: recipientEmail,
        from_name: "Cricket Is Passion Bharat City",
        from_email: "cricketispassionbharatcity@gmail.com",
        customer_name: customer.name || "Customer",
        vehicle_number: customer.vehicleNumber || "N/A",
        vehicle_type: customer.vehicleType || "N/A",
        expiry_date: customer.expiryDate || "N/A",
        message: `Hello ${customer.name}, your vehicle insurance for vehicle number ${customer.vehicleNumber} is expiring on ${customer.expiryDate}. Please renew it before expiry.`,
      };

      console.log("Sending email with params:", emailTemplateParams);

      await emailjs.send(
        "service_c3af1ic",
        "template_ysd0z68",
        emailTemplateParams
      );

      setFlashMessage(`✅ Email notification sent to ${recipientEmail}`);

      setTimeout(() => {
        setFlashMessage("");
      }, 3000);
    } catch (error) {
      console.error("Email send failed", error);

      if (error?.text) {
        alert(`Email sending failed: ${error.text}`);
      } else {
        alert(
          "Email sending failed. Please check EmailJS template variables and recipient email configuration."
        );
      }
    }
  };

  return (
    <>
      {!isAdminLoggedIn ? (
        <AdminLogin onLoginSuccess={() => setIsAdminLoggedIn(true)} />
      ) : showAdminView ? (
        <AdminDashboard
          customers={customers}
          onBack={() => setShowAdminView(false)}
          onLogout={() => {
            setIsAdminLoggedIn(false);
            setShowAdminView(false);
          }}
        />
      ) : (
        <div className="app-main-container">
          <div className="app-content-wrapper">
            <div className="app-card">
              <div className="app-header">
                <div className="app-header-content">
                  <div>
                    <h1 className="app-title">Vehicle Insurance Tracker</h1>
                    <p className="app-subtitle">Smart customer reminders with CSV export & email alerts</p>
                  </div>

                  <div className="app-stats-card">
                    <p className="stats-label">Total Customers</p>
                    <h2 className="stats-value">{customers.length}</h2>
                  </div>
                </div>

                <div className="app-admin-btn-wrapper">
                  <button
                    onClick={() => setShowAdminView(true)}
                    className="app-admin-btn"
                  >
                    📊 Admin Panel
                  </button>
                </div>
              </div>

              <div className="app-body">
                {flashMessage && (
                  <div className="mb-6 bg-emerald-500/20 border border-emerald-400 text-emerald-200 px-5 py-4 rounded-2xl shadow-lg animate-pulse">
                    {flashMessage}
                  </div>
                )}

                <div className="app-form-section">
                  <div className="app-form-grid">
                    <input
                      type="text"
                      name="name"
                      placeholder="Customer Name"
                      value={form.name}
                      onChange={handleChange}
                      className="app-form-input"
                    />

                    <input
                      type="email"
                      name="email"
                      placeholder="Customer Email"
                      value={form.email}
                      onChange={handleChange}
                      className="app-form-input"
                    />

                    <input
                      type="text"
                      name="vehicleNumber"
                      placeholder="Vehicle Number (e.g., KA 01 AB 1234)"
                      value={form.vehicleNumber}
                      onChange={handleChange}
                      className="app-form-input"
                    />

                    <input
                      type="text"
                      name="vehicleType"
                      placeholder="Vehicle Type (e.g., Car, Bike)"
                      value={form.vehicleType}
                      onChange={handleChange}
                      className="app-form-input"
                    />

                    <input
                      type="date"
                      name="expiryDate"
                      value={form.expiryDate}
                      onChange={handleChange}
                      className="app-form-input"
                      style={{ gridColumn: 'span 2' }}
                    />
                  </div>

                  <div className="app-actions-grid">
                    <button
                      onClick={addCustomer}
                      className="app-btn app-btn-primary"
                    >
                      ➕ Add Customer
                    </button>

                    <button
                      onClick={exportToCSV}
                      className="app-btn app-btn-primary"
                    >
                      📥 Export CSV
                    </button>

                    <label className="app-btn app-btn-success" style={{ cursor: 'pointer' }}>
                      📤 Import CSV
                      <input
                        type="file"
                        accept=".csv"
                        onChange={importCSV}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>

                <div className="app-records-section">
                  <div className="app-records-header">
                    <h2 className="app-records-title">Customer Records</h2>
                    <div className="app-tracking-badge">
                      🔄 Live Insurance Tracking
                    </div>
                  </div>

                  {customers.length === 0 ? (
                    <div className="app-empty-state">
                      <p>📋 No customer records available. Add a new customer to get started.</p>
                    </div>
                  ) : (
                    <div className="app-customer-grid">
                      {customers.map((customer) => {
                        const daysLeft = getDaysLeft(customer.expiryDate);

                        return (
                          <div key={customer.id} className="app-customer-card">
                            <div className="app-customer-content">
                              <div>
                                <div className="app-customer-info">
                                  <div className="app-customer-avatar">🚗</div>
                                  <div className="app-customer-details">
                                    <h3 className="app-customer-name">{customer.name}</h3>
                                    <p className="app-customer-email">{customer.email}</p>
                                  </div>
                                </div>

                                <div className="app-customer-meta" style={{ marginTop: '16px' }}>
                                  <div className="app-meta-item">
                                    <p className="app-meta-label">Vehicle Number</p>
                                    <p className="app-meta-value">{customer.vehicleNumber}</p>
                                  </div>

                                  <div className="app-meta-item">
                                    <p className="app-meta-label">Vehicle Type</p>
                                    <p className="app-meta-value">{customer.vehicleType}</p>
                                  </div>

                                  <div className="app-meta-item">
                                    <p className="app-meta-label">Expiry Date</p>
                                    <p className="app-meta-value">{customer.expiryDate}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="app-customer-actions">
                                <div
                                  className={`app-days-badge ${
                                    daysLeft <= 7
                                      ? "app-days-critical"
                                      : daysLeft <= 30
                                      ? "app-days-warning"
                                      : "app-days-healthy"
                                  }`}
                                >
                                  ⏰ {daysLeft} Days Left
                                </div>

                                <button
                                  onClick={() => alert(getRecordDetails(customer))}
                                  className="app-action-btn app-action-secondary"
                                >
                                  👁 View Details
                                </button>

                                <button
                                  onClick={() => sendEmailNotification(customer)}
                                  className="app-action-btn app-action-email"
                                >
                                  ✉ Send Reminder
                                </button>

                                <button
                                  onClick={() => deleteCustomer(customer.id)}
                                  className="app-action-btn app-action-delete"
                                >
                                  🗑 Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
