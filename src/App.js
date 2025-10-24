// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Report from "./pages/Report";
import Volunteer from "./pages/Volunteer";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import Header from "./components/Header";
import Success from "./pages/Success";
import Products from "./pages/Products";
import RegisterProduct from "./pages/RegisterProduct";

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/report" element={<Report />} />
        <Route path="/volunteer" element={<Volunteer />} />
        <Route path="/products" element={<Products />} />
        <Route path="/register-product" element={<RegisterProduct />} />
        <Route path="/success" element={<Success />} />

        {/* Redirect old/alias path to new canonical path */}
        <Route path="/adminlogin" element={<Navigate to="/admin/login" replace />} /> {/* v6 redirect */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
