import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../hooks/useAuth";
import api from "../../api/api";
import {
  Users,
  Ticket,
  Shield,
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  Eye,
  MessageSquare,
  Paperclip,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  Search,
  Filter,
  Target,
  User,
  UserCog,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Upload,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const COLORS = {
  konexion: "#F05A22",
  black: "#000000",
  white: "#FFFFFF",
};

const DashboardAdmin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("tickets");
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [filter, setFilter] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // User Management States
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    nombre: "",
    email: "",
    contraseña: "",
    rol: "cliente",
    // Campos adicionales para cliente
    nombre_usuario: "",
    estado_servicio: "activo",
    plan_internet: "",
    direccion: "",
  });

  // Estados para importación masiva
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("todos");
  const [userPage, setUserPage] = useState(1);
  const userPageSize = 9;

  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (user && user.rol === "admin") {
      fetchUsers();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ===============================
  // TICKETS
  // ===============================
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tickets/", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTickets(res.data);
    } catch (err) {
      console.error("Error al obtener tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteTicket = async (ticketId) => {
    if (!window.confirm("¿Estás seguro de eliminar este ticket?")) return;
    try {
      await api.delete(`/tickets/${ticketId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      if (selectedTicket?.id === ticketId) setSelectedTicket(null);
      alert("Ticket eliminado exitosamente");
    } catch (err) {
      console.error(err);
      alert("Error al eliminar ticket");
    }
  };

  const handlePriorityChange = async (ticketId, prioridad) => {
    try {
      await api.put(
        `/tickets/${ticketId}`,
        { prioridad },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = async (ticketId, action) => {
    try {
      await api.patch(`/tickets/${ticketId}/${action}`, null, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      fetchTickets();
      if (selectedTicket && selectedTicket.id === ticketId) {
        fetchTicketDetails(ticketId);
      }
    } catch (err) {
      console.error(err);
      alert("Error al realizar la acción");
    }
  };

  const fetchTicketDetails = async (ticketId) => {
    try {
      const res = await api.get(`/tickets/${ticketId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setSelectedTicket(res.data);
      fetchComments(ticketId);
    } catch (err) {
      console.error("Error al obtener detalles del ticket:", err);
    }
  };

  const fetchComments = async (ticketId) => {
    try {
      const res = await api.get(`/comments/${ticketId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setComments(res.data);
    } catch (err) {
      console.error("Error al obtener comentarios:", err);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedTicket) return;
    try {
      await api.post(
        "/comments/",
        {
          ticket_id: selectedTicket.id,
          autor_id: user.id,
          comentario: newComment,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      setNewComment("");
      fetchComments(selectedTicket.id);
    } catch (err) {
      console.error("Error al enviar comentario:", err);
    }
  };

  // ===============================
  // USERS CRUD
  // ===============================
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get("/users/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(response.data);
    } catch (error) {
      console.error("Error al obtener usuarios:", error);
    }
  };

  const handleCreateUser = async () => {
    if (!userForm.nombre || !userForm.email || !userForm.contraseña) {
      alert("Por favor completa todos los campos obligatorios");
      return;
    }

    // Validar campos adicionales según el rol
    if (userForm.rol === "cliente") {
      if (!userForm.nombre_usuario || !userForm.plan_internet || !userForm.direccion) {
        alert("Por favor completa todos los campos de cliente");
        return;
      }
    }

    try {
      const userData = {
        nombre: userForm.nombre,
        email: userForm.email,
        contraseña: userForm.contraseña,
        rol: userForm.rol,
      };

      // Si es cliente, agregar campos adicionales
      if (userForm.rol === "cliente") {
        userData.nombre_usuario = userForm.nombre_usuario;
        userData.estado_servicio = userForm.estado_servicio;
        userData.plan_internet = userForm.plan_internet;
        userData.direccion = userForm.direccion;
      }

      await api.post("/users/", userData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      
      fetchUsers();
      setShowUserModal(false);
      setUserForm({
        nombre: "",
        email: "",
        contraseña: "",
        rol: "cliente",
        nombre_usuario: "",
        estado_servicio: "activo",
        plan_internet: "",
        direccion: "",
      });
      alert("Usuario creado exitosamente");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error al crear usuario");
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    try {
      const updateData = {
        nombre: userForm.nombre,
        email: userForm.email,
        rol: userForm.rol,
      };

      if (userForm.contraseña) {
        updateData.contraseña = userForm.contraseña;
      }

      // Si es cliente, agregar campos adicionales
      if (userForm.rol === "cliente") {
        updateData.nombre_usuario = userForm.nombre_usuario;
        updateData.estado_servicio = userForm.estado_servicio;
        updateData.plan_internet = userForm.plan_internet;
        updateData.direccion = userForm.direccion;
      }

      await api.put(`/users/${editingUser.id}`, updateData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      
      fetchUsers();
      setEditingUser(null);
      setShowUserModal(false);
      setUserForm({
        nombre: "",
        email: "",
        contraseña: "",
        rol: "cliente",
        nombre_usuario: "",
        estado_servicio: "activo",
        plan_internet: "",
        direccion: "",
      });
      alert("Usuario actualizado exitosamente");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error al actualizar usuario");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario?")) return;
    try {
      await api.delete(`/users/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      fetchUsers();
      alert("Usuario eliminado exitosamente");
      setUserPage(1);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error al eliminar usuario");
    }
  };

  // ===============================
  // IMPORTACIÓN MASIVA
  // ===============================
  const handleImportUsers = async () => {
    if (!importFile) {
      alert("Por favor selecciona un archivo");
      return;
    }

    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", importFile);

      await api.post("/users/import", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Usuarios importados exitosamente");
      setShowImportModal(false);
      setImportFile(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error al importar usuarios");
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    // Crear CSV de ejemplo
    const headers = [
      "nombre",
      "nombre_usuario",
      "email",
      "contraseña",
      "rol",
      "estado_servicio",
      "plan_internet",
      "direccion",
    ];
    
    const example = [
      "Juan Pérez",
      "juan.perez",
      "juan@ejemplo.com",
      "contraseña123",
      "cliente",
      "activo",
      "100 Mbps",
      "Calle Principal 123",
    ];

    const csvContent = [
      headers.join(","),
      example.join(","),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "plantilla_usuarios.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setUserForm({
      nombre: user.nombre,
      email: user.email,
      contraseña: "",
      rol: user.rol,
      nombre_usuario: user.nombre_usuario || "",
      estado_servicio: user.estado_servicio || "activo",
      plan_internet: user.plan_internet || "",
      direccion: user.direccion || "",
    });
    setShowUserModal(true);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setUserForm({
      nombre: "",
      email: "",
      contraseña: "",
      rol: "cliente",
      nombre_usuario: "",
      estado_servicio: "activo",
      plan_internet: "",
      direccion: "",
    });
    setShowUserModal(true);
  };

  // ===============================
  // FILTERS & HELPERS
  // ===============================
  const getStatusConfig = (status) => {
    const configs = {
      pendiente: { color: "bg-amber-500", icon: Clock, label: "Pendiente" },
      en_proceso: {
        color: "bg-blue-500",
        icon: TrendingUp,
        label: "En Proceso",
      },
      resuelto: {
        color: "bg-emerald-500",
        icon: CheckCircle,
        label: "Resuelto",
      },
      no_resuelto: {
        color: "bg-rose-500",
        icon: XCircle,
        label: "No Resuelto",
      },
      cancelado: { color: "bg-gray-500", icon: XCircle, label: "Cancelado" },
    };
    return configs[status] || configs.pendiente;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      baja: "bg-emerald-100 text-emerald-700 border-emerald-200",
      media: "bg-amber-100 text-amber-700 border-amber-200",
      alta: "bg-rose-100 text-rose-700 border-rose-200",
    };
    return colors[priority] || colors.baja;
  };

  const getRoleColor = (rol) => {
    const colors = {
      admin: "bg-purple-100 text-purple-700 border-purple-200",
      tecnico: "bg-blue-100 text-blue-700 border-blue-200",
      cliente: "bg-slate-100 text-slate-700 border-slate-200",
    };
    return colors[rol] || colors.cliente;
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesFilter =
      filter === "todos" || t.estado?.toLowerCase() === filter;
    const matchesSearch =
      t.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => {
        const matchesRole =
          userRoleFilter === "todos"
            ? true
            : u.rol?.toLowerCase() === userRoleFilter;
        const q = userSearch.trim().toLowerCase();
        const matchesSearch =
          !q ||
          u.nombre?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q);
        return matchesRole && matchesSearch;
      })
      .sort((a, b) => a.nombre?.localeCompare(b.nombre || "") || 0);
  }, [users, userSearch, userRoleFilter]);

  const userTotalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / userPageSize)
  );
  const userPageItems = filteredUsers.slice(
    (userPage - 1) * userPageSize,
    userPage * userPageSize
  );

  useEffect(() => {
    setUserPage(1);
  }, [userSearch, userRoleFilter]);

  const stats = [
    {
      label: "Total Tickets",
      value: tickets.length,
      color: COLORS.konexion,
      icon: Ticket,
    },
    {
      label: "Usuarios",
      value: users.length,
      color: COLORS.konexion,
      icon: Users,
    },
    {
      label: "Pendientes",
      value: tickets.filter((t) => t.estado === "pendiente").length,
      color: COLORS.konexion,
      icon: Clock,
    },
    {
      label: "Resueltos",
      value: tickets.filter((t) => t.estado === "resuelto").length,
      color: COLORS.konexion,
      icon: CheckCircle,
    },
  ];

  return (
    <div
      className="min-h-screen p-6"
      style={{ background: COLORS.white }}
    >
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <img
              src="/Logo_Empresa.png"
              alt="Logo Konexion"
              className="h-24 w-auto object-contain"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div>
              <h1
                className="text-4xl font-bold flex items-center gap-3"
                style={{ color: COLORS.black }}
              >
                Panel de Administrador
              </h1>
              <p className="mt-1" style={{ color: "#444" }}>
                Control total del sistema de tickets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="flex items-center gap-3 px-6 py-3 rounded-2xl shadow-lg border-2"
              style={{
                background: COLORS.black,
                borderColor: COLORS.konexion,
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  background: COLORS.konexion,
                }}
              >
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm" style={{ color: COLORS.white }}>
                  Administrador
                </p>
                <p
                  className="font-semibold"
                  style={{ color: COLORS.white, marginTop: 2 }}
                >
                  {user?.nombre || user?.username || "Admin"}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 font-medium"
              style={{
                background: COLORS.konexion,
                color: COLORS.white,
                border: `2px solid ${COLORS.black}`,
              }}
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl p-6 text-white shadow-xl transform transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${stat.color}, ${COLORS.black})`,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm font-medium">
                      {stat.label}
                    </p>
                    <p className="text-4xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className="w-12 h-12 opacity-80" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setActiveTab("tickets")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all`}
          style={
            activeTab === "tickets"
              ? {
                  background: COLORS.black,
                  color: COLORS.white,
                  boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
                  border: `2px solid ${COLORS.konexion}`,
                }
              : {
                  background: COLORS.white,
                  color: COLORS.black,
                  border: `2px solid rgba(0,0,0,0.06)`,
                }
          }
        >
          <Ticket className="w-5 h-5" />
          Gestión de Tickets
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all`}
          style={
            activeTab === "users"
              ? {
                  background: COLORS.black,
                  color: COLORS.white,
                  boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
                  border: `2px solid ${COLORS.konexion}`,
                }
              : {
                  background: COLORS.white,
                  color: COLORS.black,
                  border: `2px solid rgba(0,0,0,0.06)`,
                }
          }
        >
          <Users className="w-5 h-5" />
          Gestión de Usuarios
        </button>
      </div>

      {/* TICKETS TAB */}
      {activeTab === "tickets" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div
              className="rounded-3xl overflow-hidden border"
              style={{
                background: COLORS.white,
                borderColor: "rgba(0,0,0,0.06)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
              }}
            >
              <div
                className="p-6 border-b"
                style={{
                  background: "#fff",
                  borderBottom: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1 relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar tickets..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl"
                      style={{
                        border: `2px solid rgba(0,0,0,0.06)`,
                        outline: "none",
                        color: COLORS.black,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Filter className="w-5 h-5 text-slate-600" />
                  {[
                    "todos",
                    "pendiente",
                    "en_proceso",
                    "resuelto",
                    "no_resuelto",
                    "cancelado",
                  ].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className="px-4 py-2 rounded-xl font-medium transition-all"
                      style={
                        filter === f
                          ? {
                              background: COLORS.konexion,
                              color: COLORS.white,
                              border: `2px solid ${COLORS.black}`,
                            }
                          : {
                              background: COLORS.white,
                              color: COLORS.black,
                              border: `2px solid rgba(0,0,0,0.06)`,
                            }
                      }
                    >
                      {f === "todos" ? "Todos" : f.replace("_", " ").toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div
                      className="animate-spin rounded-full h-12 w-12 border-4"
                      style={{
                        borderColor: `${COLORS.konexion} transparent transparent transparent`,
                      }}
                    ></div>
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertTriangle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 text-lg">No se encontraron tickets</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredTickets.map((t) => {
                      const statusConfig = getStatusConfig(t.estado);
                      const StatusIcon = statusConfig.icon;
                      const isSelected = selectedTicket?.id === t.id;
                      return (
                        <div
                          key={t.id}
                          className={`group p-5 rounded-2xl border-2 transition`}
                          style={{
                            background: isSelected ? "#fff8f5" : COLORS.white,
                            borderColor: isSelected ? COLORS.konexion : "rgba(0,0,0,0.06)",
                            boxShadow: isSelected ? "0 8px 24px rgba(240,90,34,0.12)" : "none",
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}
                              style={{
                                background: isSelected ? COLORS.konexion : "#111827",
                              }}
                            >
                              <StatusIcon className="w-6 h-6 text-white" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-2">
                                <div className="flex-1">
                                  <h3 className="font-semibold" style={{ color: COLORS.black }}>
                                    #{t.id} - {t.titulo}
                                  </h3>
                                  <p className="text-sm mt-1" style={{ color: "#555" }}>
                                    {t.descripcion}
                                  </p>
                                  {t.cliente_nombre && (
                                    <p className="text-xs mt-1" style={{ color: COLORS.konexion }}>
                                      <User className="w-3 h-3 inline" /> Cliente: {t.cliente_nombre}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <select
                                  value={t.prioridad}
                                  onChange={(e) =>
                                    handlePriorityChange(t.id, e.target.value)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                  className="px-3 py-1 rounded-lg border-2 text-sm font-medium"
                                  style={{
                                    borderColor: "rgba(0,0,0,0.06)",
                                    color: COLORS.black,
                                    background: COLORS.white,
                                  }}
                                >
                                  <option value="baja">🟢 Baja</option>
                                  <option value="media">🟡 Media</option>
                                  <option value="alta">🔴 Alta</option>
                                </select>

                                <button
                                  onClick={() => fetchTicketDetails(t.id)}
                                  className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1"
                                  style={{
                                    background: COLORS.konexion,
                                    color: COLORS.white,
                                    border: `1px solid ${COLORS.black}`,
                                  }}
                                >
                                  <Eye className="w-4 h-4" />
                                  Ver
                                </button>

                                {t.estado === "pendiente" && (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAction(t.id, "aceptar");
                                      }}
                                      className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1"
                                      style={{
                                        background: "#1f9a66",
                                        color: COLORS.white,
                                      }}
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                      Aceptar
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAction(t.id, "rechazar");
                                      }}
                                      className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1"
                                      style={{
                                        background: "#e63946",
                                        color: COLORS.white,
                                      }}
                                    >
                                      <XCircle className="w-4 h-4" />
                                      Rechazar
                                    </button>
                                  </>
                                )}

                                {t.estado === "en_proceso" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAction(t.id, "resolver");
                                    }}
                                    className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1"
                                    style={{
                                      background: "#2563eb",
                                      color: COLORS.white,
                                    }}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Resolver
                                  </button>
                                )}

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTicket(t.id);
                                  }}
                                  className="px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1"
                                  style={{
                                    background: "#e11d48",
                                    color: COLORS.white,
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Eliminar
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ticket Details */}
          <div className="lg:col-span-1">
            <div
              className="rounded-3xl overflow-hidden sticky top-6"
              style={{
                background: COLORS.white,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
              }}
            >
              {selectedTicket ? (
                <>
                  <div style={{ background: COLORS.konexion }} className="p-6 text-white">
                    <div className="flex items-center gap-3 mb-2">
                      <Target className="w-6 h-6" />
                      <h2 className="text-xl font-bold">Ticket #{selectedTicket.id}</h2>
                    </div>
                    <p className="text-white text-sm">{selectedTicket.titulo}</p>
                    {selectedTicket.cliente_nombre && (
                      <p className="text-white text-xs mt-2 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedTicket.cliente_nombre}
                      </p>
                    )}
                  </div>

                  <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">
                        Descripción
                      </h3>
                      <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {selectedTicket.descripcion}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl border" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                        <p className="text-xs text-slate-500 mb-1">Estado</p>
                        <p className="font-semibold text-slate-800 capitalize">
                          {selectedTicket.estado?.replace("_", " ")}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl border" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                        <p className="text-xs text-slate-500 mb-1">Prioridad</p>
                        <p className="font-semibold text-slate-800 capitalize">
                          {selectedTicket.prioridad}
                        </p>
                      </div>
                    </div>

                    {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3 flex items-center gap-2">
                          <Paperclip className="w-4 h-4" />
                          Archivos Adjuntos
                        </h3>
                        <div className="space-y-2">
                          {selectedTicket.attachments.map((a) => (
                            <a
                              key={a.id}
                              href={`http://localhost:8000/${a.archivo_url}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-3 p-3 rounded-xl transition"
                              style={{
                                background: "#fff8f5",
                                border: `1px solid ${COLORS.konexion}`,
                                color: COLORS.konexion,
                              }}
                            >
                              <Paperclip className="w-5 h-5" />
                              <span className="text-sm font-medium">{a.tipo_archivo?.toUpperCase()}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Comentarios ({comments.length})
                      </h3>
                      <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                        {comments.length === 0 ? (
                          <p className="text-sm text-slate-400 text-center py-6 bg-slate-50 rounded-xl">
                            Sin comentarios
                          </p>
                        ) : (
                          comments.map((c) => (
                            <div
                              key={c.id}
                              className="p-4 rounded-xl border"
                              style={{ borderColor: "rgba(0,0,0,0.06)", background: "#fafafa" }}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: COLORS.konexion }}>
                                  <User className="w-4 h-4 text-white" />
                                </div>
                                <span className="font-semibold text-slate-800 text-sm">{c.autor_nombre}</span>
                              </div>
                              <p className="text-sm text-slate-600 ml-10">{c.comentario}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && handleAddComment()}
                          placeholder="Agregar comentario..."
                          className="flex-1 px-4 py-3 rounded-xl"
                          style={{
                            border: `2px solid rgba(0,0,0,0.06)`,
                            outline: "none",
                            color: COLORS.black,
                          }}
                        />
                        <button
                          onClick={handleAddComment}
                          className="px-4 py-3 rounded-xl transition shadow-lg"
                          style={{
                            background: COLORS.konexion,
                            color: COLORS.white,
                            border: `1px solid ${COLORS.black}`,
                          }}
                        >
                          <MessageSquare className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center">
                  <Target className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Selecciona un ticket</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === "users" && (
        <div className="rounded-3xl overflow-hidden" style={{ background: COLORS.white }}>
          <div className="p-6 border-b" style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: COLORS.black }}>
                <UserCog className="w-7 h-7" style={{ color: COLORS.konexion }} />
                Gestión de Usuarios
              </h2>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowImportModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition shadow-lg"
                  style={{
                    background: COLORS.black,
                    color: COLORS.white,
                    border: `2px solid ${COLORS.konexion}`,
                  }}
                >
                  <Upload className="w-5 h-5" />
                  Importar Clientes
                </button>
                <button
                  onClick={openCreateModal}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition shadow-lg"
                  style={{
                    background: COLORS.konexion,
                    color: COLORS.white,
                    border: `1px solid ${COLORS.black}`,
                  }}
                >
                  <Plus className="w-5 h-5" />
                  Nuevo Usuario
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { key: "todos", label: "Todos" },
                  { key: "cliente", label: "Clientes" },
                  { key: "tecnico", label: "Técnicos" },
                  { key: "admin", label: "Admins" },
                ].map((r) => (
                  <button
                    key={r.key}
                    onClick={() => setUserRoleFilter(r.key)}
                    className="px-4 py-2 rounded-xl font-medium transition-all"
                    style={
                      userRoleFilter === r.key
                        ? {
                            background: COLORS.konexion,
                            color: COLORS.white,
                            border: `2px solid ${COLORS.black}`,
                          }
                        : {
                            background: COLORS.white,
                            color: COLORS.black,
                            border: `2px solid rgba(0,0,0,0.06)`,
                          }
                    }
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Buscar usuario..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl"
                  style={{
                    border: `2px solid rgba(0,0,0,0.06)`,
                    color: COLORS.black,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userPageItems.length === 0 ? (
              <div className="col-span-full text-center py-10">
                <AlertTriangle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">No se encontraron usuarios</p>
              </div>
            ) : (
              userPageItems.map((u) => (
                <div
                  key={u.id}
                  className="p-5 rounded-2xl shadow-md transition"
                  style={{
                    background: COLORS.white,
                    border: "1px solid rgba(0,0,0,0.06)",
                  }}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: COLORS.konexion }}>
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold" style={{ color: COLORS.black, overflow: "hidden", textOverflow: "ellipsis" }}>
                        {u.nombre}
                      </h3>
                      <p className="text-sm" style={{ color: "#666", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className="inline-block px-3 py-1 rounded-lg border-2 text-sm font-medium capitalize"
                    style={{
                      borderColor: "rgba(0,0,0,0.06)",
                      color: COLORS.black,
                      background: "#f8f8f8",
                    }}
                  >
                    {u.rol}
                  </span>

                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => openEditModal(u)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl transition"
                      style={{
                        background: COLORS.konexion,
                        color: COLORS.white,
                        border: `1px solid ${COLORS.black}`,
                      }}
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>

                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="flex items-center justify-center px-4 py-2 rounded-xl transition"
                      style={{
                        background: "#e11d48",
                        color: COLORS.white,
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {userTotalPages > 1 && (
            <div className="flex justify-center items-center gap-4 py-6">
              <button
                onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                disabled={userPage === 1}
                className="p-3 rounded-full border-2 transition"
                style={
                  userPage === 1
                    ? { borderColor: "rgba(0,0,0,0.06)", color: "#ccc" }
                    : { borderColor: COLORS.konexion, color: COLORS.black }
                }
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <span style={{ color: COLORS.black, fontWeight: 600 }}>
                Página {userPage} de {userTotalPages}
              </span>

              <button
                onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                disabled={userPage === userTotalPages}
                className="p-3 rounded-full border-2 transition"
                style={
                  userPage === userTotalPages
                    ? { borderColor: "rgba(0,0,0,0.06)", color: "#ccc" }
                    : { borderColor: COLORS.konexion, color: COLORS.black }
                }
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE IMPORTACIÓN MASIVA */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[999]">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-xl border-2" style={{ borderColor: COLORS.konexion }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: COLORS.black }}>
              <FileSpreadsheet className="w-6 h-6" style={{ color: COLORS.konexion }} />
              Importar Clientes Masivamente
            </h2>

            <div className="space-y-4">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-800 font-medium mb-2">📋 Instrucciones:</p>
                <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                  <li>El archivo debe ser Excel (.xlsx, .xls) o CSV (.csv)</li>
                  <li>Debe contener las columnas requeridas</li>
                  <li>El rol debe ser "cliente" para todos</li>
                  <li>Los emails duplicados serán omitidos</li>
                </ul>
              </div>

              <button
                onClick={downloadTemplate}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition"
                style={{
                  background: "#f0f9ff",
                  color: "#0369a1",
                  border: "2px solid #0ea5e9",
                }}
              >
                <Download className="w-5 h-5" />
                Descargar Plantilla CSV
              </button>

              <div className="border-2 border-dashed rounded-xl p-6 text-center" style={{ borderColor: COLORS.konexion }}>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => setImportFile(e.target.files[0])}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-3"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ background: "#fff8f5" }}
                  >
                    <Upload className="w-8 h-8" style={{ color: COLORS.konexion }} />
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color: COLORS.black }}>
                      {importFile ? importFile.name : "Seleccionar archivo"}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Excel o CSV con datos de clientes
                    </p>
                  </div>
                </label>
              </div>

              {importFile && (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-3 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    Archivo seleccionado: {importFile.name}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                }}
                disabled={importing}
                className="px-4 py-2 rounded-xl"
                style={{
                  border: "2px solid rgba(0,0,0,0.06)",
                  background: COLORS.white,
                  color: COLORS.black,
                }}
              >
                <X className="w-4 h-4 inline mr-1" /> Cancelar
              </button>

              <button
                onClick={handleImportUsers}
                disabled={!importFile || importing}
                className="px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: importFile && !importing ? COLORS.konexion : "#ccc",
                  color: COLORS.white,
                  border: `1px solid ${COLORS.black}`,
                }}
              >
                {importing ? (
                  <>
                    <div
                      className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"
                    ></div>
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Importar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE USUARIO (CREAR/EDITAR) */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[999] overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-xl border-2 my-8" style={{ borderColor: COLORS.konexion }}>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: COLORS.black }}>
              {editingUser ? (
                <>
                  <Edit className="w-5 h-5" /> Editar Usuario
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" /> Nuevo Usuario
                </>
              )}
            </h2>

            <div className="space-y-4">
              {/* Campos básicos para todos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nombre completo *"
                  value={userForm.nombre}
                  onChange={(e) =>
                    setUserForm({ ...userForm, nombre: e.target.value })
                  }
                  className="w-full rounded-xl px-4 py-2"
                  style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm({ ...userForm, email: e.target.value })
                  }
                  className="w-full rounded-xl px-4 py-2"
                  style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="password"
                  placeholder={editingUser ? "Nueva contraseña (opcional)" : "Contraseña *"}
                  value={userForm.contraseña}
                  onChange={(e) =>
                    setUserForm({ ...userForm, contraseña: e.target.value })
                  }
                  className="w-full rounded-xl px-4 py-2"
                  style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                />

                <select
                  value={userForm.rol}
                  onChange={(e) =>
                    setUserForm({ ...userForm, rol: e.target.value })
                  }
                  className="w-full rounded-xl px-4 py-2"
                  style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                >
                  <option value="cliente">Cliente</option>
                  <option value="tecnico">Técnico</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              {/* Campos adicionales SOLO para clientes */}
              {userForm.rol === "cliente" && (
                <>
                  <div className="border-t-2 pt-4 mt-4" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                    <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: COLORS.konexion }}>
                      <User className="w-5 h-5" />
                      Información de Cliente
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Nombre de usuario *"
                        value={userForm.nombre_usuario}
                        onChange={(e) =>
                          setUserForm({ ...userForm, nombre_usuario: e.target.value })
                        }
                        className="w-full rounded-xl px-4 py-2"
                        style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                      />

                      <select
                        value={userForm.estado_servicio}
                        onChange={(e) =>
                          setUserForm({ ...userForm, estado_servicio: e.target.value })
                        }
                        className="w-full rounded-xl px-4 py-2"
                        style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                      >
                        <option value="activo">Activo</option>
                        <option value="suspendido">Suspendido</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 mt-4">
                      <input
                        type="text"
                        placeholder="Plan de internet *"
                        value={userForm.plan_internet}
                        onChange={(e) =>
                          setUserForm({ ...userForm, plan_internet: e.target.value })
                        }
                        className="w-full rounded-xl px-4 py-2"
                        style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                      />

                      <textarea
                        placeholder="Direccion completa *"
                        value={userForm.direccion}
                        onChange={(e) =>
                          setUserForm({ ...userForm, direccion: e.target.value })
                        }
                        rows="2"
                        className="w-full rounded-xl px-4 py-2"
                        style={{ border: "2px solid rgba(0,0,0,0.06)", color: COLORS.black }}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Nota informativa para técnicos y admins */}
              {(userForm.rol === "tecnico" || userForm.rol === "admin") && (
                <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-3">
                  <p className="text-sm text-slate-600">
                    ℹ️ Los {userForm.rol === "tecnico" ? "técnicos" : "administradores"} solo requieren los campos básicos
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 rounded-xl"
                style={{
                  border: "2px solid rgba(0,0,0,0.06)",
                  background: COLORS.white,
                  color: COLORS.black,
                }}
              >
                <X className="w-4 h-4 inline mr-1" /> Cancelar
              </button>

              <button
                onClick={editingUser ? handleUpdateUser : handleCreateUser}
                className="px-4 py-2 rounded-xl flex items-center gap-2"
                style={{
                  background: COLORS.konexion,
                  color: COLORS.white,
                  border: `1px solid ${COLORS.black}`,
                }}
              >
                <Save className="w-4 h-4" /> Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardAdmin;