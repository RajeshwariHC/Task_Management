import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import './App.css';

export default function App() {
  const [dark, setDark] = useState(false);

  return (
    <div className={dark ? "app-container dark" : "app-container"}>

      <button
        onClick={() => setDark(!dark)}
        style={{
          float: "right",
          marginBottom: "10px",
          padding: "6px 10px",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        {dark ? "☀ Light Mode" : "🌙 Dark Mode"}
      </button>

      <h1 className="text-3xl font-bold text-blue-600 mb-4">
        Task - Demo
      </h1>

      <nav className="space-x-4 mb-6">
        <Link className="text-blue-500 hover:underline" to="/">Login</Link>
        <Link className="text-blue-500 hover:underline" to="/register">Register</Link>
        <Link className="text-blue-500 hover:underline" to="/dashboard">Dashboard</Link>
      </nav>

      <hr />

      <Outlet />
    </div>
  );
}
