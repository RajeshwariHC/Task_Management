import React from 'react';
import Tasks from './Tasks';

export default function Dashboard() {
  return (
    <div>
      <h2>Dashboard</h2>

      
      <button
        className="logout-btn"
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/";
        }}
        style={{ marginBottom: "15px" }}
      >
        Logout
      </button>

      
      <Tasks />
    </div>
  );
}
