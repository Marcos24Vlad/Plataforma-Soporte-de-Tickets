import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setUser(res.data);
      return res.data; // Retornar los datos del usuario
    } catch (err) {
      console.error("Error al obtener usuario:", err);
      logout();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError("");
      const res = await api.post("/auth/login", { email, password });
      const token = res.data.access_token;
      if (!token) throw new Error("No se recibió token");
      
      localStorage.setItem("token", token);
      
      // Esperar a que fetchUser termine y retornar los datos del usuario
      const userData = await fetchUser();
      return userData; // Ahora retorna el objeto con rol, id, etc.
    } catch (err) {
      console.error("Error en login:", err);
      setError(err.response?.data?.detail || "Error al iniciar sesión");
      throw err; // Lanzar el error para manejarlo en Login.jsx
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);