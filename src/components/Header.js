// src/components/Header.js
import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ThemeContext } from '../ThemeContext';
import './Header.css';

export default function Header() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  return (
    <header className="header">
      <div className="logo">
        <span className="red-dot" /> WeRespond
      </div>
      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/report">Report</Link>
        <Link to="/volunteer">Volunteer</Link>
        <Link to="/products">Products</Link>
        <Link to="/register-product">Register Product</Link>
        {/* 🚫 Removed Admin link */}
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
          />
          <span className="slider" />
        </label>
      </nav>
    </header>
  );
}
