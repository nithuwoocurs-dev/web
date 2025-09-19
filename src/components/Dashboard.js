import React, { useState } from "react";
import Sidebar from "./Sidebar";
import ProjectForm from "./ProjectForm";
import EmployeeForm from "./EmployeeForm";
import AssignmentForm from "./AssignmentForm";
import "./Dashboard.css";

const Dashboard = () => {
  const [activePage, setActivePage] = useState("projects");

  const handleLogout = () => {
    alert("Logged out ✅");
    window.location.href = "/"; // redirect back to login
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <Sidebar setActivePage={setActivePage} handleLogout={handleLogout} />

      {/* Main Content */}
      <div className="content">
        {activePage === "projects" && <ProjectForm />}
        {activePage === "employees" && <EmployeeForm />}
        {activePage === "assignments" && <AssignmentForm />}
      </div>
    </div>
  );
};

export default Dashboard;
