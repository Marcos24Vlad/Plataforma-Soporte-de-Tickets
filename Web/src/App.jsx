import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import DashboardAdmin from "./roles/admin/DashboardAdmin";
import DashboardCliente from "./roles/cliente/DashboardCliente";
import DashboardTecnico from "./roles/tecnico/DashboardTecnico";
import Login from "./pages/Login";
import { Outlet } from "react-router-dom";


function MainLayout() {
  return (
    <>
      <Outlet />
    </>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        Cargando...
      </div>
    );
  }

  return (
    <Router>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={!user ? <Login /> : <RedirectByRole user={user} />}
        />

        {/* Rutas con layout */}
        <Route element={<MainLayout />}>
          <Route
            path="/admin"
            element={user?.rol === "admin" ? <DashboardAdmin /> : <Navigate to="/login" />}
          />
          <Route
            path="/cliente"
            element={user?.rol === "cliente" ? <DashboardCliente /> : <Navigate to="/login" />}
          />
          <Route
            path="/tecnico"
            element={user?.rol === "tecnico" ? <DashboardTecnico /> : <Navigate to="/login" />}
          />
          <Route
            path="*"
            element={user ? <RedirectByRole user={user} /> : <Navigate to="/login" />}
          />
        </Route>

      </Routes>
    </Router>
  );
}


const RedirectByRole = ({ user }) => {
  if (!user?.rol) return <Navigate to="/login" />;

  switch (user.rol) {
    case "admin":
      return <Navigate to="/admin" />;
    case "cliente":
      return <Navigate to="/cliente" />;
    case "tecnico":
      return <Navigate to="/tecnico" />;
    default:
      return <Navigate to="/login" />;
  }
};

export default App;
