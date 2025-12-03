import React, { useState, useEffect } from "react";
import {
  Upload,
  Send,
  CheckCircle,
  AlertCircle,
  FileText,
  X,
  Clock,
  TrendingUp,
  XCircle,
  History,
  Eye,
  MessageSquare,
  Paperclip,
  User,
  Target,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";



const COLORS = {
  orange: "#F05A22",
  black: "#000000",
  white: "#FFFFFF",
  // tonos semitransparentes para fondos suaves
  orangeSoft: "rgba(240,90,34,0.08)",
  blackSoft: "rgba(0,0,0,0.06)",
};

const DashboardCliente = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("nuevo");

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messageType, setMessageType] = useState("");

  // Historial states
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    if (activeTab === "historial") {
      fetchTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Fetch tickets del cliente
  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await api.get("/tickets", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      // Filtrar solo los tickets del cliente actual
      const misTickets = res.data.filter((t) => t.cliente_id === user?.id);
      setTickets(misTickets);
    } catch (err) {
      console.error("Error al obtener tickets:", err);
    } finally {
      setLoadingTickets(false);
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
      const response = await api.post("/comments/", {
        ticket_id: selectedTicket.id,
        autor_id: user.id,
        comentario: newComment,
      });
      console.log("✅ Comentario enviado:", response.data);
      setNewComment("");
      fetchComments(selectedTicket.id);
    } catch (err) {
      console.error("Error al enviar comentario:", err);
      console.error("Detalles del error:", err.response?.data);
      console.log("Datos enviados:", {
        ticket_id: selectedTicket.id,
        autor_id: user.id,
        comentario: newComment,
      });
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("titulo", title);
      formData.append("descripcion", description);
      formData.append("prioridad", "media");

      if (file) {
        formData.append("files", file);
      }

      await api.post("/tickets/", formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setMessageType("success");
      setMessage("Ticket enviado correctamente. Te contactaremos pronto.");
      setTitle("");
      setDescription("");
      setFile(null);

      if (activeTab === "historial") {
        fetchTickets();
      }
    } catch (err) {
      console.error("ERROR COMPLETO:", err.response?.data);
      setMessageType("error");
      setMessage("Error al enviar el ticket. Por favor intenta nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };


  const getStatusConfig = (status) => {
    const configs = {
      pendiente: {
        colorStyle: { backgroundColor: COLORS.orange, color: COLORS.white },
        icon: Clock,
        label: "Pendiente",
        badgeStyle: {
          backgroundColor: COLORS.orangeSoft,
          color: COLORS.orange,
          borderColor: COLORS.orange,
        },
      },
      en_proceso: {
        colorStyle: { backgroundColor: COLORS.black, color: COLORS.white },
        icon: TrendingUp,
        label: "En Proceso",
        badgeStyle: {
          backgroundColor: COLORS.blackSoft,
          color: COLORS.black,
          borderColor: "rgba(0,0,0,0.12)",
        },
      },
      resuelto: {
        colorStyle: { backgroundColor: COLORS.black, color: COLORS.white },
        icon: CheckCircle,
        label: "Resuelto",
        badgeStyle: {
          backgroundColor: COLORS.blackSoft,
          color: COLORS.black,
          borderColor: "rgba(0,0,0,0.12)",
        },
      },
      no_resuelto: {
        colorStyle: { backgroundColor: COLORS.orange, color: COLORS.white },
        icon: XCircle,
        label: "No Resuelto",
        badgeStyle: {
          backgroundColor: COLORS.orangeSoft,
          color: COLORS.orange,
          borderColor: COLORS.orange,
        },
      },
      cancelado: {
        colorStyle: { backgroundColor: COLORS.black, color: COLORS.white },
        icon: XCircle,
        label: "Cancelado",
        badgeStyle: {
          backgroundColor: COLORS.blackSoft,
          color: COLORS.black,
          borderColor: "rgba(0,0,0,0.12)",
        },
      },
    };
    return configs[status] || configs.pendiente;
  };

  const getPriorityStyle = (priority) => {
    // Representación visual simple usando la paleta
    if (priority === "baja") {
      return {
        backgroundColor: COLORS.white,
        color: COLORS.black,
        borderColor: "rgba(0,0,0,0.08)",
      };
    }
    if (priority === "media") {
      return {
        backgroundColor: COLORS.orangeSoft,
        color: COLORS.orange,
        borderColor: COLORS.orange,
      };
    }
    return {
      backgroundColor: COLORS.black,
      color: COLORS.white,
      borderColor: "rgba(0,0,0,0.12)",
    };
  };

  return (
    <div
      className="min-h-screen p-4 md:p-8"
      style={{
        background: `linear-gradient(180deg, ${COLORS.white} 0%, ${COLORS.orangeSoft} 50%, ${COLORS.white} 100%)`,
      }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="rounded-3xl shadow-lg p-8 mb-6 border"
          style={{
            background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`,
            borderColor: "rgba(0,0,0,0.08)",
            color: COLORS.white,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo */}
            <img
              src="/Logo_Empresa.png"
              alt="Solid Konexion"
              className="h-24 w-auto object-contain"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
              <div
                //className="w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold"
              >
                {(user?.username || user?.name || "")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div>
                <h1
                  className="text-3xl font-bold"
                  style={{ color: COLORS.white, letterSpacing: "-0.2px" }}
                >
                  Hola, {user?.nombre || user?.username || "Cliente"}
                </h1>
                <p style={{ color: "rgba(255,255,255,0.85)" }}>
                  ¿En qué podemos ayudarte hoy?
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all"
              style={{
                backgroundColor: COLORS.white,
                color: COLORS.black,
                boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
              }}
            >
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setActiveTab("nuevo")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all`}
            style={
              activeTab === "nuevo"
                ? {
                    backgroundColor: COLORS.white,
                    color: COLORS.black,
                    border: `2px solid ${COLORS.black}`,
                  }
                : {
                    backgroundColor: COLORS.white,
                    color: COLORS.black,
                    opacity: 0.9,
                    border: "2px solid transparent",
                  }
            }
          >
            <FileText className="w-5 h-5" />
            Nuevo Ticket
          </button>

          <button
            onClick={() => setActiveTab("historial")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all`}
            style={
              activeTab === "historial"
                ? {
                    backgroundColor: COLORS.white,
                    color: COLORS.black,
                    border: `2px solid ${COLORS.black}`,
                  }
                : {
                    backgroundColor: COLORS.white,
                    color: COLORS.black,
                    opacity: 0.9,
                    border: "2px solid transparent",
                  }
            }
          >
            <History className="w-5 h-5" />
            Mi Historial
          </button>
        </div>

        {/* Nuevo Ticket Tab */}
        {activeTab === "nuevo" && (
          <>
            <div
              className="rounded-3xl shadow-xl p-8 border mb-6"
              style={{ backgroundColor: COLORS.white, borderColor: "rgba(0,0,0,0.06)" }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{
                    background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`,
                    color: COLORS.white,
                  }}
                >
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: COLORS.black }}>
                    Nuevo Ticket de Soporte
                  </h2>
                  <p style={{ color: "rgba(0,0,0,0.6)" }}>
                    Completa el formulario y nos pondremos en contacto
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold" style={{ color: COLORS.black }}>
                    Título del ticket
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl p-4 outline-none transition-all"
                    placeholder="Ej: Problema con el acceso a mi cuenta"
                    required
                    style={{
                      border: `1px solid rgba(0,0,0,0.08)`,
                      backgroundColor: COLORS.white,
                      color: COLORS.black,
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold" style={{ color: COLORS.black }}>
                    Descripción detallada
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl p-4 outline-none transition-all resize-none"
                    rows="5"
                    placeholder="Describe tu problema o consulta con el mayor detalle posible..."
                    required
                    style={{
                      border: `1px solid rgba(0,0,0,0.08)`,
                      backgroundColor: COLORS.white,
                      color: COLORS.black,
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold" style={{ color: COLORS.black }}>
                    Adjuntar archivo (opcional)
                  </label>

                  {!file ? (
                    <label
                      className="flex flex-col items-center justify-center w-full h-32 rounded-xl cursor-pointer transition-all"
                      style={{
                        border: `1px dashed rgba(0,0,0,0.08)`,
                        backgroundColor: COLORS.white,
                      }}
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="mb-2" size={32} color={COLORS.black} />
                        <p className="text-sm font-medium" style={{ color: "rgba(0,0,0,0.6)" }}>
                          Haz clic para subir un archivo
                        </p>
                        <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>
                          JPG, PNG o PDF (máx. 10MB)
                        </p>
                      </div>
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".jpg,.jpeg,.png,.pdf"
                      />
                    </label>
                  ) : (
                    <div
                      className="flex items-center justify-between rounded-xl p-4"
                      style={{
                        backgroundColor: COLORS.white,
                        border: `1px solid rgba(0,0,0,0.06)`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: COLORS.orange, color: COLORS.white }}
                        >
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: COLORS.black }}>
                            {file.name}
                          </p>
                          <p className="text-xs" style={{ color: "rgba(0,0,0,0.5)" }}>
                            {(file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                        style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
                      >
                        <X color={COLORS.orange} size={18} />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-xl py-4 flex items-center justify-center gap-2 font-semibold transition-shadow"
                  style={{
                    background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`,
                    color: COLORS.white,
                    boxShadow: "0 10px 30px rgba(240,90,34,0.12)",
                    opacity: isLoading ? 0.7 : 1,
                    cursor: isLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {isLoading ? (
                    <>
                      <div
                        className="w-5 h-5 rounded-full animate-spin"
                        style={{
                          border: `2px solid ${COLORS.white}`,
                          borderTopColor: "transparent",
                        }}
                      />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send size={20} />
                      Enviar Ticket
                    </>
                  )}
                </button>
              </form>

              {message && (
                <div
                  className="mt-6 p-4 rounded-xl flex items-center gap-3"
                  style={{
                    backgroundColor: messageType === "success" ? "rgba(0,0,0,0.04)" : "rgba(240,90,34,0.06)",
                    border: `1px solid ${messageType === "success" ? "rgba(0,0,0,0.06)" : COLORS.orange}`,
                  }}
                >
                  {messageType === "success" ? (
                    <CheckCircle size={24} color={COLORS.black} />
                  ) : (
                    <AlertCircle size={24} color={COLORS.orange} />
                  )}
                  <p style={{ color: messageType === "success" ? COLORS.black : COLORS.orange, fontWeight: 600 }}>
                    {message}
                  </p>
                </div>
              )}
            </div>

            {/* Info Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <div
                className="rounded-2xl p-6 shadow-md"
                style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: COLORS.orange }}>
                  <span style={{ color: COLORS.white, fontSize: 20 }}>⚡</span>
                </div>
                <h3 className="font-semibold" style={{ color: COLORS.black, marginBottom: 6 }}>
                  Respuesta Rápida
                </h3>
                <p style={{ color: "rgba(0,0,0,0.6)" }}>Te contactamos en menos de 24 horas</p>
              </div>

              <div
                className="rounded-2xl p-6 shadow-md"
                style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: COLORS.black }}>
                  <span style={{ color: COLORS.white, fontSize: 20 }}>🔒</span>
                </div>
                <h3 className="font-semibold" style={{ color: COLORS.black, marginBottom: 6 }}>
                  Datos Seguros
                </h3>
                <p style={{ color: "rgba(0,0,0,0.6)" }}>Tu información está protegida</p>
              </div>

              <div
                className="rounded-2xl p-6 shadow-md"
                style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: COLORS.orange }}>
                  <span style={{ color: COLORS.white, fontSize: 20 }}>💬</span>
                </div>
                <h3 className="font-semibold" style={{ color: COLORS.black, marginBottom: 6 }}>
                  Soporte 24/7
                </h3>
                <p style={{ color: "rgba(0,0,0,0.6)" }}>Estamos aquí para ayudarte</p>
              </div>
            </div>
          </>
        )}

        {/* Historial Tab */}
        {activeTab === "historial" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lista de Tickets */}
            <div className="lg:col-span-2">
              <div
                className="rounded-3xl shadow-xl overflow-hidden"
                style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
              >
                <div style={{ padding: 24, borderBottom: `1px solid rgba(0,0,0,0.04)` }}>
                  <h2 className="text-2xl font-bold" style={{ color: COLORS.black, display: "flex", alignItems: "center", gap: 8 }}>
                    <History className="w-7 h-7" />
                    Mis Tickets
                  </h2>
                  <p style={{ color: "rgba(0,0,0,0.6)", marginTop: 6 }}>Total de tickets: {tickets.length}</p>
                </div>

                <div style={{ padding: 24 }}>
                  {loadingTickets ? (
                    <div className="flex items-center justify-center py-12">
                      <div
                        className="rounded-full"
                        style={{
                          width: 48,
                          height: 48,
                          border: `4px solid ${COLORS.black}`,
                          borderTopColor: "transparent",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                        }}
                      />
                      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText size={64} color={"rgba(0,0,0,0.12)"} />
                      <p style={{ color: "rgba(0,0,0,0.6)", fontSize: 18, marginTop: 12 }}>
                        No tienes tickets registrados
                      </p>
                      <p style={{ color: "rgba(0,0,0,0.4)", marginTop: 6 }}>Crea tu primer ticket en la pestaña "Nuevo Ticket"</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((t) => {
                        const statusConfig = getStatusConfig(t.estado);
                        const StatusIcon = statusConfig.icon;
                        const isSelected = selectedTicket?.id === t.id;
                        return (
                          <div
                            key={t.id}
                            className="group p-5 rounded-2xl transition-all cursor-pointer"
                            onClick={() => fetchTicketDetails(t.id)}
                            style={{
                              border: `1px solid ${isSelected ? COLORS.black : "rgba(0,0,0,0.06)"}`,
                              backgroundColor: isSelected ? COLORS.orangeSoft : COLORS.white,
                              boxShadow: isSelected ? "0 10px 30px rgba(240,90,34,0.06)" : "none",
                            }}
                          >
                            <div className="flex items-start gap-4">
                              <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{
                                  ...statusConfig.colorStyle,
                                }}
                              >
                                <StatusIcon size={22} color={statusConfig.colorStyle.color} />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4 mb-2">
                                  <div className="flex-1">
                                    <h3 className="font-semibold" style={{ color: COLORS.black }}>
                                      #{t.id} - {t.titulo}
                                    </h3>
                                    <p className="text-sm" style={{ color: "rgba(0,0,0,0.6)", marginTop: 6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                                      {t.descripcion}
                                    </p>
                                  </div>
                                  <button
                                    className="px-3 py-1 rounded-lg text-sm font-medium transition flex items-center gap-1"
                                    style={{
                                      background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`,
                                      color: COLORS.white,
                                    }}
                                  >
                                    <Eye size={14} />
                                    Ver
                                  </button>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap mt-3">
                                  <span
                                    className="px-3 py-1 rounded-lg text-xs font-bold"
                                    style={{
                                      backgroundColor: statusConfig.badgeStyle.backgroundColor,
                                      color: statusConfig.badgeStyle.color,
                                      border: `1px solid ${statusConfig.badgeStyle.borderColor}`,
                                    }}
                                  >
                                    {statusConfig.label}
                                  </span>

                                  <span
                                    className="px-3 py-1 rounded-lg text-xs font-bold"
                                    style={{
                                      backgroundColor: getPriorityStyle(t.prioridad).backgroundColor,
                                      color: getPriorityStyle(t.prioridad).color,
                                      border: `1px solid ${getPriorityStyle(t.prioridad).borderColor}`,
                                    }}
                                  >
                                    {t.prioridad === "baja" ? "🟢" : t.prioridad === "media" ? "🟡" : "🔴"} {t.prioridad?.toUpperCase()}
                                  </span>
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

            {/* Detalles del Ticket */}
            <div className="lg:col-span-1">
              <div
                className="rounded-3xl shadow-xl overflow-hidden sticky top-6"
                style={{ backgroundColor: COLORS.white, border: `1px solid rgba(0,0,0,0.06)` }}
              >
                {selectedTicket ? (
                  <>
                    <div style={{ padding: 24, background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`, color: COLORS.white }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                        <Target size={20} />
                        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Ticket #{selectedTicket.id}</h2>
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.9)" }}>{selectedTicket.titulo}</p>
                    </div>

                    <div style={{ padding: 24, maxHeight: "calc(100vh - 250px)", overflowY: "auto" }}>
                      {/* Timeline de Estado */}
                      <div>
                        <h3 style={{ fontSize: 12, fontWeight: 700, color: "rgba(0,0,0,0.6)", textTransform: "uppercase", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                          <Clock size={14} />
                          Estado del Ticket
                        </h3>

                        <div className="space-y-3">
                          {/* Pendiente */}
                          <div className="flex items-start gap-3">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: selectedTicket.estado === "pendiente" ? COLORS.orange : COLORS.blackSoft,
                                color: COLORS.white,
                                boxShadow: selectedTicket.estado === "pendiente" ? `0 6px 18px ${COLORS.orangeSoft}` : "none",
                              }}
                            >
                              {["en_proceso", "resuelto"].includes(selectedTicket.estado) ? (
                                <CheckCircle size={18} color={COLORS.white} />
                              ) : (
                                <Clock size={18} color={COLORS.white} />
                              )}
                            </div>
                            <div className="flex-1 pt-2">
                              <p style={{ fontWeight: 700, color: selectedTicket.estado === "pendiente" ? COLORS.orange : COLORS.black }}>
                                Pendiente
                              </p>
                              <p style={{ color: "rgba(0,0,0,0.6)", fontSize: 12 }}>
                                {selectedTicket.estado === "pendiente" ? "Tu ticket está en espera de revisión" : "Ticket recibido"}
                              </p>
                            </div>
                          </div>

                          {/* Conector */}
                          <div style={{ marginLeft: 40, height: 32, width: 1, backgroundColor: ["en_proceso", "resuelto"].includes(selectedTicket.estado) ? COLORS.black : "rgba(0,0,0,0.06)" }} />

                          {/* En Proceso */}
                          <div className="flex items-start gap-3">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: selectedTicket.estado === "en_proceso" ? COLORS.black : COLORS.blackSoft,
                                color: COLORS.white,
                              }}
                            >
                              {selectedTicket.estado === "resuelto" ? <CheckCircle size={18} color={COLORS.white} /> : <TrendingUp size={18} color={COLORS.white} />}
                            </div>
                            <div className="flex-1 pt-2">
                              <p style={{ fontWeight: 700, color: selectedTicket.estado === "en_proceso" ? COLORS.black : "rgba(0,0,0,0.7)" }}>
                                En Proceso
                              </p>
                              <p style={{ color: "rgba(0,0,0,0.6)", fontSize: 12 }}>
                                {selectedTicket.estado === "en_proceso" ? "Nuestro equipo está trabajando en tu solicitud" : selectedTicket.estado === "resuelto" ? "Ticket procesado" : "Esperando aceptación"}
                              </p>
                            </div>
                          </div>

                          {/* Conector */}
                          <div style={{ marginLeft: 40, height: 32, width: 1, backgroundColor: selectedTicket.estado === "resuelto" ? COLORS.black : "rgba(0,0,0,0.06)" }} />

                          {/* Resuelto / Final */}
                          <div className="flex items-start gap-3">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor:
                                  selectedTicket.estado === "resuelto"
                                    ? COLORS.black
                                    : selectedTicket.estado === "no_resuelto"
                                    ? COLORS.orange
                                    : selectedTicket.estado === "cancelado"
                                    ? COLORS.blackSoft
                                    : "rgba(0,0,0,0.06)",
                                color: COLORS.white,
                              }}
                            >
                              {selectedTicket.estado === "resuelto" ? (
                                <CheckCircle size={18} color={COLORS.white} />
                              ) : selectedTicket.estado === "no_resuelto" || selectedTicket.estado === "cancelado" ? (
                                <XCircle size={18} color={COLORS.white} />
                              ) : (
                                <CheckCircle size={18} color={COLORS.white} />
                              )}
                            </div>
                            <div className="flex-1 pt-2">
                              <p style={{ fontWeight: 700, color: selectedTicket.estado === "resuelto" ? COLORS.black : selectedTicket.estado === "no_resuelto" ? COLORS.orange : "rgba(0,0,0,0.7)" }}>
                                {selectedTicket.estado === "resuelto" ? "Resuelto ✓" : selectedTicket.estado === "no_resuelto" ? "No Resuelto" : selectedTicket.estado === "cancelado" ? "Cancelado" : "Finalizado"}
                              </p>
                              <p style={{ color: "rgba(0,0,0,0.6)", fontSize: 12 }}>
                                {selectedTicket.estado === "resuelto" ? "¡Tu ticket ha sido resuelto exitosamente!" : selectedTicket.estado === "no_resuelto" ? "El ticket no pudo ser resuelto" : selectedTicket.estado === "cancelado" ? "El ticket fue cancelado" : "Esperando resolución"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Descripción */}
                      <div style={{ marginTop: 18 }}>
                        <h3 style={{ fontSize: 12, fontWeight: 700, color: "rgba(0,0,0,0.6)", textTransform: "uppercase", marginBottom: 8 }}>Descripción</h3>
                        <p style={{ color: COLORS.black, backgroundColor: "rgba(0,0,0,0.02)", padding: 12, borderRadius: 12, border: "1px solid rgba(0,0,0,0.04)" }}>
                          {selectedTicket.descripcion}
                        </p>
                      </div>

                      {/* Prioridad */}
                      <div style={{ marginTop: 18 }}>
                        <h3 style={{ fontSize: 12, fontWeight: 700, color: "rgba(0,0,0,0.6)", textTransform: "uppercase", marginBottom: 8 }}>Prioridad</h3>
                        <div style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "8px 14px",
                          borderRadius: 12,
                          border: `1px solid ${getPriorityStyle(selectedTicket.prioridad).borderColor}`,
                          backgroundColor: getPriorityStyle(selectedTicket.prioridad).backgroundColor,
                          color: getPriorityStyle(selectedTicket.prioridad).color,
                          fontWeight: 700
                        }}>
                          <span style={{ fontSize: 18 }}>
                            {selectedTicket.prioridad === "baja" ? "🟢" : selectedTicket.prioridad === "media" ? "🟡" : "🔴"}
                          </span>
                          {selectedTicket.prioridad?.toUpperCase()}
                        </div>
                      </div>

                      {/* Archivos adjuntos */}
                      {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                        <div style={{ marginTop: 18 }}>
                          <h3 style={{ fontSize: 12, fontWeight: 700, color: "rgba(0,0,0,0.6)", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                            <Paperclip size={14} />
                            Archivos Adjuntos
                          </h3>
                          <div style={{ display: "grid", gap: 8 }}>
                            {selectedTicket.attachments.map((a) => (
                              <a
                                key={a.id}
                                href={`http://localhost:8000/${a.archivo_url}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 12,
                                  padding: 12,
                                  borderRadius: 12,
                                  border: `1px solid rgba(0,0,0,0.04)`,
                                  backgroundColor: COLORS.white,
                                  textDecoration: "none",
                                  color: COLORS.black,
                                }}
                              >
                                <Paperclip size={18} />
                                <span style={{ fontWeight: 700 }}>{a.tipo_archivo?.toUpperCase()}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Comentarios */}
                      <div style={{ marginTop: 18 }}>
                        <h3 style={{ fontSize: 12, fontWeight: 700, color: "rgba(0,0,0,0.6)", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                          <MessageSquare size={14} />
                          Comentarios ({comments.length})
                        </h3>

                        <div style={{ display: "grid", gap: 10, maxHeight: 240, overflowY: "auto", marginBottom: 12 }}>
                          {comments.length === 0 ? (
                            <div style={{ padding: 12, borderRadius: 12, backgroundColor: "rgba(0,0,0,0.02)", textAlign: "center", color: "rgba(0,0,0,0.5)" }}>
                              Sin comentarios
                            </div>
                          ) : (
                            comments.map((c) => (
                              <div key={c.id} style={{ padding: 12, borderRadius: 12, backgroundColor: "rgba(0,0,0,0.02)", border: "1px solid rgba(0,0,0,0.03)" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                  <div style={{ width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`, color: COLORS.white }}>
                                    <User size={14} />
                                  </div>
                                  <span style={{ fontWeight: 700 }}>{c.autor_nombre}</span>
                                </div>
                                <p style={{ marginLeft: 40, color: "rgba(0,0,0,0.7)" }}>{c.comentario}</p>
                              </div>
                            ))
                          )}
                        </div>

                        <div style={{ display: "flex", gap: 8 }}>
                          <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && handleAddComment()}
                            placeholder="Agregar comentario..."
                            style={{
                              flex: 1,
                              padding: "12px 14px",
                              borderRadius: 12,
                              border: "1px solid rgba(0,0,0,0.06)",
                              outline: "none",
                              color: COLORS.black,
                            }}
                          />
                          <button
                            onClick={handleAddComment}
                            style={{
                              padding: "10px 14px",
                              borderRadius: 12,
                              background: `linear-gradient(90deg, ${COLORS.orange} 0%, ${COLORS.black} 100%)`,
                              color: COLORS.white,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <MessageSquare size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ padding: 48, textAlign: "center", color: "rgba(0,0,0,0.6)" }}>
                    <Target size={64} color={"rgba(0,0,0,0.12)"} />
                    <p style={{ marginTop: 12 }}>Selecciona un ticket</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCliente;
