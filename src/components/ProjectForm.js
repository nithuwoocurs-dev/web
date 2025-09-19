import React, { useState, useEffect } from "react";
import "./ProjectForm.css";
import { db } from "../firebase/config"; // Your firebase config
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

const ProjectForm = () => {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    projectName: "",
    startDate: "",
    endDate: "",
    projectDescription: "",
    status: "Active",
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const projectsCollection = collection(db, "projects");

  // Fetch projects from Firestore in real-time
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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update project in Firestore
        const projectRef = doc(db, "projects", editingId);
        await updateDoc(projectRef, form);
        setMessage({ text: "✅ Project updated successfully!", type: "success" });
      } else {
        // Add new project to Firestore
        await addDoc(projectsCollection, form);
        setMessage({ text: "✅ Project added successfully!", type: "success" });
      }

      // Reset form
      setForm({
        projectName: "",
        startDate: "",
        endDate: "",
        projectDescription: "",
        status: "Active",
      });
      setEditingId(null);
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "❌ Error saving project", type: "error" });
    }
  };

  const handleEdit = (project) => {
    setForm({
      projectName: project.projectName,
      startDate: project.startDate,
      endDate: project.endDate,
      projectDescription: project.projectDescription,
      status: project.status,
    });
    setEditingId(project.projectId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (projectId) => {
    if (window.confirm("❌ Are you sure you want to delete this project?")) {
      try {
        const projectRef = doc(db, "projects", projectId);
        await deleteDoc(projectRef);
        setMessage({ text: "🗑️ Project deleted successfully!", type: "delete" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } catch (err) {
        console.error(err);
        setMessage({ text: "❌ Error deleting project", type: "error" });
      }
    }
  };

  // Split projects into sections of 10
  const sections = [];
  for (let i = 0; i < projects.length; i += 10) {
    sections.push(projects.slice(i, i + 10));
  }

  return (
    <div className="project-wrapper">
      <div className="project-card">
        <h2 className="form-title">📂 Project Management</h2>

        {message.text && (
          <div className={`message ${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleSubmit} className="form">
          <input
            name="projectName"
            placeholder="Project Name"
            value={form.projectName}
            onChange={handleChange}
            required
          />
          <select name="status" value={form.status} onChange={handleChange}>
            <option>Active</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
          />
          <input
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            required
          />
          <textarea
            name="projectDescription"
            placeholder="Description"
            value={form.projectDescription}
            onChange={handleChange}
          ></textarea>

          <button type="submit">
            {editingId ? "✏️ Update Project" : "➕ Add Project"}
          </button>
        </form>

        {projects.length > 0 && (
          <div className="list-section">
            <h3>📋 Project Dashboard</h3>
            {sections.map((section, idx) => (
              <div key={idx} className="project-section">
                <h4 className="section-title">Section {idx + 1}</h4>
                <div className="project-grid">
                  {section.map((p) => (
                    <div key={p.projectId} className="project-card-item">
                      <h4 className="proj-name">{p.projectName}</h4>
                      <p className="proj-desc">{p.projectDescription || "No description"}</p>
                      <p className="proj-dates">📅 {p.startDate} → {p.endDate}</p>
                      <span className={`status ${p.status.toLowerCase()}`}>
                        {p.status}
                      </span>

                      <div className="card-actions">
                        <button className="edit-btn" onClick={() => handleEdit(p)}>✏️ Edit</button>
                        <button className="delete-btn" onClick={() => handleDelete(p.projectId)}>🗑️ Delete</button>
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

export default ProjectForm;
