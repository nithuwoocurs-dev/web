import React from "react";

const Sidebar = ({ setActivePage, handleLogout }) => {
  return (
    <div className="sidebar">
      <h2>Admin Panel</h2>
      <button onClick={() => setActivePage("projects")}>📂 Projects</button>
      <button onClick={() => setActivePage("employees")}>👨‍💼 Employees</button>
      <button onClick={() => setActivePage("assignments")}>🔄 Assignments</button>

      <div className="logout-section">
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
