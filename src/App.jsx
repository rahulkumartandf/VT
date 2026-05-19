import React, { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";

export default function LocalDataStoreApp() {
  const [customers, setCustomers] = useState([]);
  const [flashMessage, setFlashMessage] = useState("");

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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 text-white">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-[32px] shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-700 p-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_white,_transparent_40%)]"></div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-black tracking-tight">
                  Vehicle Insurance Tracker
                </h1>
                <p className="mt-2 text-blue-100 text-lg">
                  Smart customer reminders with CSV export & email alerts
                </p>
              </div>

              <div className="bg-white/15 rounded-3xl px-6 py-4 border border-white/20 shadow-lg">
                <p className="text-sm text-blue-100">Total Customers</p>
                <h2 className="text-4xl font-extrabold">
                  {customers.length}
                </h2>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            {flashMessage && (
              <div className="mb-6 bg-emerald-500/20 border border-emerald-400 text-emerald-200 px-5 py-4 rounded-2xl shadow-lg animate-pulse">
                {flashMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <input
                type="text"
                name="name"
                placeholder="Customer Name"
                value={form.name}
                onChange={handleChange}
                className="bg-white/10 border border-white/10 rounded-2xl p-4 text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <input
                type="email"
                name="email"
                placeholder="Customer Email"
                value={form.email}
                onChange={handleChange}
                className="bg-white/10 border border-white/10 rounded-2xl p-4 text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <input
                type="text"
                name="vehicleNumber"
                placeholder="Vehicle Number"
                value={form.vehicleNumber}
                onChange={handleChange}
                className="bg-white/10 border border-white/10 rounded-2xl p-4 text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <input
                type="text"
                name="vehicleType"
                placeholder="Vehicle Type"
                value={form.vehicleType}
                onChange={handleChange}
                className="bg-white/10 border border-white/10 rounded-2xl p-4 text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                className="bg-white/10 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 md:col-span-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              <button
                onClick={addCustomer}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-[1.02] transition-all text-white py-4 rounded-2xl font-bold shadow-xl"
              >
                ➕ Add Customer
              </button>

              <button
                onClick={exportToCSV}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:scale-[1.02] transition-all text-white py-4 rounded-2xl font-bold shadow-xl"
              >
                📥 Export CSV
              </button>

              <label className="bg-gradient-to-r from-emerald-500 to-green-600 hover:scale-[1.02] transition-all text-white py-4 rounded-2xl font-bold shadow-xl text-center cursor-pointer">
                📤 Import CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={importCSV}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-3xl font-black text-white">
                  Customer Records
                </h2>

                <div className="bg-cyan-500/20 border border-cyan-400/20 px-4 py-2 rounded-2xl text-cyan-200 text-sm">
                  Live Insurance Tracking
                </div>
              </div>

              {customers.length === 0 ? (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-12 text-center">
                  <p className="text-slate-300 text-lg">
                    No customer records available.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5">
                  {customers.map((customer) => {
                    const daysLeft = getDaysLeft(customer.expiryDate);

                    return (
                      <div
                        key={customer.id}
                        className="bg-white/10 border border-white/10 rounded-3xl p-6 backdrop-blur-md hover:scale-[1.01] transition-all shadow-2xl"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                          <div>
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-2xl shadow-lg">
                                🚗
                              </div>

                              <div>
                                <h3 className="text-2xl font-bold text-white">
                                  {customer.name}
                                </h3>
                                <p className="text-slate-300">
                                  {customer.email}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-sm">
                              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-slate-400">Vehicle Number</p>
                                <p className="font-bold text-lg text-white">
                                  {customer.vehicleNumber}
                                </p>
                              </div>

                              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-slate-400">Vehicle Type</p>
                                <p className="font-bold text-lg text-white">
                                  {customer.vehicleType}
                                </p>
                              </div>

                              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-slate-400">Expiry Date</p>
                                <p className="font-bold text-lg text-white">
                                  {customer.expiryDate}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-4 lg:min-w-[220px]">
                            <div
                              className={`rounded-2xl px-4 py-3 text-center font-bold shadow-lg ${
                                daysLeft <= 7
                                  ? "bg-red-500 text-white"
                                  : daysLeft <= 30
                                  ? "bg-yellow-400 text-black"
                                  : "bg-emerald-500 text-white"
                              }`}
                            >
                              {daysLeft} Days Left
                            </div>

                            <button
                              onClick={() => alert(getRecordDetails(customer))}
                              className="bg-white/10 hover:bg-white/20 transition-all text-white py-3 rounded-2xl font-semibold border border-white/10"
                            >
                              👁 View Details
                            </button>

                            <button
                              onClick={() => sendEmailNotification(customer)}
                              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:scale-[1.02] transition-all text-white py-3 rounded-2xl font-semibold shadow-xl"
                            >
                              ✉ Send Reminder
                            </button>

                            <button
                              onClick={() => deleteCustomer(customer.id)}
                              className="bg-gradient-to-r from-red-500 to-rose-600 hover:scale-[1.02] transition-all text-white py-3 rounded-2xl font-semibold shadow-xl"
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
  );
}
