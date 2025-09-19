import React, { useState, useEffect } from "react";
import "./AssignmentForm.css";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

const AssignmentForm = () => {
  const [assignments, setAssignments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    projectId: "",
    employeeId: "",
    role: "Frontend Developer",
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const assignmentsCollection = collection(db, "assignments");
  const projectsCollection = collection(db, "projects");
  const employeesCollection = collection(db, "employees");

  // Fetch assignments
  useEffect(() => {
    const unsubscribe = onSnapshot(assignmentsCollection, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));
      setAssignments(data);
    });
    return () => unsubscribe();
  }, []);

  // Fetch projects
  useEffect(() => {
    const unsubscribe = onSnapshot(projectsCollection, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        ...doc.data(),
        projectId: doc.id,
      }));
      setProjects(data);
    });
    return () => unsubscribe();
  }, []);

  // Fetch employees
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
        const assignRef = doc(db, "assignments", editingId);
        await updateDoc(assignRef, form);
        setMessage({ text: "✅ Assignment updated successfully!", type: "success" });
      } else {
        await addDoc(assignmentsCollection, form);
        setMessage({ text: "✅ Assignment added successfully!", type: "success" });
      }

      setForm({ projectId: "", employeeId: "", role: "Frontend Developer" });
      setEditingId(null);
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "❌ Error saving assignment", type: "error" });
    }
  };

  const handleEdit = (assignment) => {
    setForm({
      projectId: assignment.projectId,
      employeeId: assignment.employeeId,
      role: assignment.role,
    });
    setEditingId(assignment.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("❌ Are you sure you want to delete this assignment?")) {
      try {
        const assignRef = doc(db, "assignments", id);
        await deleteDoc(assignRef);
        setMessage({ text: "🗑️ Assignment deleted successfully!", type: "delete" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } catch (err) {
        console.error(err);
        setMessage({ text: "❌ Error deleting assignment", type: "error" });
      }
    }
  };

  // Split assignments into sections of 10
  const sections = [];
  for (let i = 0; i < assignments.length; i += 10) {
    sections.push(assignments.slice(i, i + 10));
  }

  return (
    <div className="assignment-wrapper">
      <div className="assignment-card">
        <h2 className="form-title">📌 Project Assignment</h2>

        {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

        <form onSubmit={handleSubmit} className="form">
          <select name="projectId" value={form.projectId} onChange={handleChange} required>
            <option value="">Select Project</option>
            {projects.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.projectName}
              </option>
            ))}
          </select>

          <select name="employeeId" value={form.employeeId} onChange={handleChange} required>
            <option value="">Select Employee</option>
            {employees.map((e) => (
              <option key={e.employeeId} value={e.employeeId}>
                {e.employeeName}
              </option>
            ))}
          </select>

          <select name="role" value={form.role} onChange={handleChange}>
            <option>Frontend Developer</option>
            <option>Backend Developer</option>
            <option>QA</option>
            <option>Project Manager</option>
          </select>

          <button type="submit">
            {editingId ? "✏️ Update Assignment" : "➕ Assign Employee"}
          </button>
        </form>

        {assignments.length > 0 && (
          <div className="list-section">
            <h3>📋 Assignments Dashboard</h3>
            {sections.map((section, idx) => (
              <div key={idx} className="assignment-section">
                <h4 className="section-title">Section {idx + 1}</h4>
                <div className="assignment-grid">
                  {section.map((a) => {
                    const project = projects.find((p) => p.projectId === a.projectId);
                    const employee = employees.find((e) => e.employeeId === a.employeeId);
                    return (
                      <div key={a.id} className="assignment-card-item">
                        <p>
                          <span className="emp">👨‍💻 {employee?.employeeName || a.employeeId}</span> →{" "}
                          <span className="proj">📂 {project?.projectName || a.projectId}</span>
                          <span className="role"> ({a.role})</span>
                        </p>

                        <div className="card-actions">
                          <button className="edit-btn" onClick={() => handleEdit(a)}>
                            ✏️ Edit
                          </button>
                          <button className="delete-btn" onClick={() => handleDelete(a.id)}>
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentForm;
