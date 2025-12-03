import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import AdminDashboard from "../roles/admin/AdminDashboard";
import ClienteDashboard from "../roles/cliente/ClienteDashboard";
import TecnicoDashboard from "../roles/tecnico/TecnicoDashboard";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* Roles */}
        <Route path="/roles/admin/*" element={<AdminDashboard />} />
        <Route path="/roles/cliente/*" element={<ClienteDashboard />} />
        <Route path="/roles/tecnico/*" element={<TecnicoDashboard />} />

        {/* 404 fallback */}
        <Route path="*" element={<div className="text-center p-6">Página no encontrada</div>} />
      </Routes>
    </BrowserRouter>
  );
}
