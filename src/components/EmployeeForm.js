import React, { useState, useEffect } from "react";
import "./EmployeeForm.css";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

const EmployeeForm = () => {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employeeName: "",
    employeeEmail: "",
    employeePhone: "",
    employeeAddress: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const employeesCollection = collection(db, "employees");

  // Fetch employees from Firestore in real-time
  useEffect(() => {
    const unsubscribe = onSnapshot(employeesCollection, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        ...doc.data(),
        employeeId: doc.id,
      }));
      setEmployees(data);
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update employee in Firestore
        const empRef = doc(db, "employees", editingId);
        await updateDoc(empRef, form);
        setMessage({ text: "✅ Employee updated successfully!", type: "success" });
      } else {
        // Add employee to Firestore
        await addDoc(employeesCollection, form);
        setMessage({ text: "✅ Employee added successfully!", type: "success" });
      }

      // Reset form
      setForm({
        employeeName: "",
        employeeEmail: "",
        employeePhone: "",
        employeeAddress: "",
      });
      setEditingId(null);
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "❌ Error saving employee", type: "error" });
    }
  };

  const handleEdit = (emp) => {
    setForm({
      employeeName: emp.employeeName,
      employeeEmail: emp.employeeEmail,
      employeePhone: emp.employeePhone,
      employeeAddress: emp.employeeAddress,
    });
    setEditingId(emp.employeeId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (employeeId) => {
    if (window.confirm("❌ Are you sure you want to delete this employee?")) {
      try {
        const empRef = doc(db, "employees", employeeId);
        await deleteDoc(empRef);
        setMessage({ text: "🗑️ Employee deleted successfully!", type: "delete" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } catch (err) {
        console.error(err);
        setMessage({ text: "❌ Error deleting employee", type: "error" });
      }
    }
  };

  // Split employees into sections of 10
  const sections = [];
  for (let i = 0; i < employees.length; i += 10) {
    sections.push(employees.slice(i, i + 10));
  }

  return (
    <div className="employee-wrapper">
      <div className="employee-card">
        <h2 className="form-title">👨‍💼 Employee Management</h2>

        {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

        <form onSubmit={handleSubmit} className="form">
          <input
            name="employeeName"
            placeholder="Full Name"
            value={form.employeeName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="employeeEmail"
            placeholder="Email Address"
            value={form.employeeEmail}
            onChange={handleChange}
            required
          />
          <input
            name="employeePhone"
            placeholder="Phone Number"
            value={form.employeePhone}
            onChange={handleChange}
            required
          />
          <input
            name="employeeAddress"
            placeholder="Home Address"
            value={form.employeeAddress}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId ? "✏️ Update Employee" : "➕ Add Employee"}
          </button>
        </form>

        {employees.length > 0 && (
          <div className="list-section">
            <h3>📋 Employee Dashboard</h3>
            {sections.map((section, idx) => (
              <div key={idx} className="employee-section">
                <h4 className="section-title">Section {idx + 1}</h4>
                <div className="employee-grid">
                  {section.map((e) => (
                    <div key={e.employeeId} className="employee-card-item">
                      <h4 className="emp-name">{e.employeeName}</h4>
                      <p className="emp-email">{e.employeeEmail}</p>
                      <p className="emp-meta">
                        📞 {e.employeePhone} <br />
                        📍 {e.employeeAddress || "N/A"}
                      </p>

                      <div className="card-actions">
                        <button className="edit-btn" onClick={() => handleEdit(e)}>
                          ✏️ Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(e.employeeId)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeForm;
