import React, { useEffect, useState } from "react";
import api from "../../api/api";
import { useAuth } from "../../hooks/useAuth";
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  MessageSquare,
  Paperclip,
  Filter,
  Send,
  ChevronRight,
  TrendingUp,
  User,
  Target,
  Upload,
  X,
  FileImage,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const BotonLogout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 bg-gradient-to-r from-[#D47039] to-[#704737] hover:from-[#704737] hover:to-[#D47039] text-[#FCFCFC] rounded-xl shadow-lg transition-all transform hover:scale-105 font-medium"
    >
      Cerrar sesión
    </button>
  );
};

const DashboardTecnico = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [filter, setFilter] = useState("pendiente");
  const [loading, setLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tickets", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTickets(res.data);
    } catch (err) {
      console.error("Error al obtener tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTickets = tickets.filter(
    (t) => t.estado?.toLowerCase() === filter
  );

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
      const res = await api.get(`/comments/${ticketId}`);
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
      console.error("Detalles del error:", err.response?.data);  // ← Añade esto
      console.log("Datos enviados:", {
        ticket_id: selectedTicket.id,
        autor_id: user.id,
        comentario: newComment,
      });
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const maxFiles = 10;
    
    if (uploadedImages.length + files.length > maxFiles) {
      alert(`Máximo ${maxFiles} imágenes permitidas`);
      return;
    }

    files.forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setUploadedImages((prev) => [
            ...prev,
            { id: Date.now() + Math.random(), file, preview: reader.result },
          ]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (id) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id));
  };

  const getPriorityColor = (priority) => {
    const colors = {
      baja: "bg-emerald-100 text-emerald-700 border-emerald-300",
      media: "bg-yellow-100 text-yellow-700 border-yellow-300",
      alta: "bg-red-100 text-red-700 border-red-300",
    };
    return colors[priority] || colors.baja;
  };

  const getStatusConfig = (status) => {
    const configs = {
      pendiente: { color: "bg-yellow-500", icon: Clock, label: "Pendiente" },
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
        color: "bg-red-500",
        icon: XCircle,
        label: "No Resuelto",
      },
      cancelado: { color: "bg-gray-500", icon: XCircle, label: "Cancelado" },
    };
    return configs[status] || configs.pendiente;
  };

  const stats = [
    {
      label: "Pendientes",
      value: tickets.filter((t) => t.estado === "pendiente").length,
      color: "bg-gradient-to-br from-yellow-500 to-yellow-600",
      icon: Clock,
    },
    {
      label: "En Proceso",
      value: tickets.filter((t) => t.estado === "en_proceso").length,
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      icon: TrendingUp,
    },
    {
      label: "Resueltos",
      value: tickets.filter((t) => t.estado === "resuelto").length,
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      icon: CheckCircle,
    },
    {
      label: "Alta Prioridad",
      value: tickets.filter((t) => t.prioridad === "alta").length,
      color: "bg-gradient-to-br from-red-500 to-red-600",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCFCFC] via-orange-50 to-orange-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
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
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#D47039] to-[#704737] bg-clip-text text-transparent">
                Panel de Control
              </h1>
              <p className="text-[#0F0606] opacity-70 mt-1">
                Gestiona tus tickets de soporte técnico
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-lg border-2 border-[#D47039]">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D47039] to-[#704737] flex items-center justify-center">
                <User className="w-5 h-5 text-[#FCFCFC]" />
              </div>
              <div>
                <p className="text-sm text-[#0F0606] opacity-60">Bienvenido</p>
                <p className="font-semibold text-[#0F0606]">
                  {user?.nombre || user?.username || "Técnico"}
                </p>
              </div>
            </div>
            <BotonLogout />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className={`${stat.color} rounded-2xl p-6 text-white shadow-xl transform transition hover:scale-105 border-2 border-white/20`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/90 text-sm font-medium">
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

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-xl border-2 border-[#D47039]/20 overflow-hidden">
            {/* Filters */}
            <div className="bg-gradient-to-r from-[#FCFCFC] to-orange-50 p-6 border-b-2 border-[#D47039]/20">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-[#D47039]" />
                <h2 className="text-lg font-semibold text-[#0F0606]">
                  Filtrar Tickets
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "pendiente",
                  "en_proceso",
                  "resuelto",
                  "no_resuelto",
                  "cancelado",
                ].map((f) => {
                  const config = getStatusConfig(f);
                  const Icon = config.icon;
                  return (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-medium transition-all transform hover:scale-105 ${
                        filter === f
                          ? `${config.color} text-white border-transparent shadow-lg`
                          : "bg-white text-[#0F0606] border-[#D47039]/30 hover:border-[#D47039]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {config.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tickets */}
            <div className="p-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#D47039] border-t-transparent"></div>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="text-center py-12">
                  <AlertTriangle className="w-16 h-16 text-[#D47039]/30 mx-auto mb-4" />
                  <p className="text-[#0F0606] opacity-60 text-lg">
                    No hay tickets en esta categoría
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTickets.map((t) => {
                    const statusConfig = getStatusConfig(t.estado);
                    const StatusIcon = statusConfig.icon;
                    return (
                      <div
                        key={t.id}
                        onClick={() => fetchTicketDetails(t.id)}
                        className={`group p-5 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-xl ${
                          selectedTicket?.id === t.id
                            ? "border-[#D47039] bg-orange-50 shadow-lg"
                            : "border-[#D47039]/20 bg-white hover:border-[#D47039]"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-12 h-12 rounded-xl ${statusConfig.color} flex items-center justify-center flex-shrink-0 shadow-md`}
                          >
                            <StatusIcon className="w-6 h-6 text-white" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div>
                                <h3 className="font-semibold text-[#0F0606] group-hover:text-[#D47039] transition">
                                  #{t.id} - {t.titulo}
                                </h3>
                                <p className="text-sm text-[#0F0606] opacity-60 mt-1 line-clamp-1">
                                  {t.descripcion}
                                </p>
                                {/* MOSTRAR NOMBRE DEL CLIENTE */}
                                {t.cliente_nombre && (
                                  <p className="text-xs text-[#D47039] font-medium mt-1 flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    Cliente: {t.cliente_nombre}
                                  </p>
                                )}
                              </div>
                              <ChevronRight className="w-5 h-5 text-[#0F0606] opacity-40 group-hover:text-[#D47039] group-hover:opacity-100 transition flex-shrink-0" />
                            </div>

                            <div className="flex items-center gap-3 flex-wrap">
                              <select
                                value={t.prioridad}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handlePriorityChange(t.id, e.target.value);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className={`px-3 py-1 rounded-lg border-2 text-sm font-medium ${getPriorityColor(
                                  t.prioridad
                                )}`}
                              >
                                <option value="baja">🟢 Baja</option>
                                <option value="media">🟡 Media</option>
                                <option value="alta">🔴 Alta</option>
                              </select>

                              {t.estado === "pendiente" && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAction(t.id, "aceptar");
                                    }}
                                    className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition flex items-center gap-1 shadow-md"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Aceptar
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAction(t.id, "rechazar");
                                    }}
                                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition flex items-center gap-1 shadow-md"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Rechazar
                                  </button>
                                </div>
                              )}
                              {t.estado === "en_proceso" && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAction(t.id, "resolver");
                                  }}
                                  className="px-3 py-1 bg-gradient-to-r from-[#D47039] to-[#704737] hover:from-[#704737] hover:to-[#D47039] text-white rounded-lg text-sm font-medium transition flex items-center gap-1 shadow-md"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Marcar Resuelto
                                </button>
                              )}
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
          <div className="bg-white rounded-3xl shadow-xl border-2 border-[#D47039]/20 overflow-hidden sticky top-6">
            {selectedTicket ? (
              <>
                {/* Header */}
                <div className="bg-gradient-to-r from-[#D47039] to-[#704737] p-6 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <Target className="w-6 h-6" />
                    <h2 className="text-xl font-bold">
                      Ticket #{selectedTicket.id}
                    </h2>
                  </div>
                  <p className="text-orange-100 text-sm">
                    {selectedTicket.titulo}
                  </p>
                  {/* MOSTRAR NOMBRE DEL CLIENTE EN EL DETALLE */}
                  {selectedTicket.cliente_nombre && (
                    <p className="text-orange-200 text-xs mt-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {selectedTicket.cliente_nombre}
                    </p>
                  )}
                </div>

                <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto">
                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F0606] opacity-60 uppercase mb-2">
                      Descripción
                    </h3>
                    <p className="text-[#0F0606] bg-orange-50 p-4 rounded-xl border border-[#D47039]/20">
                      {selectedTicket.descripcion}
                    </p>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-[#D47039]/20">
                      <p className="text-xs text-[#0F0606] opacity-60 mb-1">
                        Estado
                      </p>
                      <p className="font-semibold text-[#0F0606] capitalize">
                        {selectedTicket.estado.replace("_", " ")}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-[#D47039]/20">
                      <p className="text-xs text-[#0F0606] opacity-60 mb-1">
                        Prioridad
                      </p>
                      <p className="font-semibold text-[#0F0606] capitalize">
                        {selectedTicket.prioridad}
                      </p>
                    </div>
                  </div>

                  {/* Attachments */}
                  {selectedTicket.attachments &&
                    selectedTicket.attachments.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-[#0F0606] opacity-60 uppercase mb-3 flex items-center gap-2">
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
                              className="flex items-center gap-3 p-3 bg-orange-50 hover:bg-orange-100 border border-[#D47039]/30 rounded-xl transition group"
                            >
                              <Paperclip className="w-5 h-5 text-[#D47039]" />
                              <span className="text-sm font-medium text-[#D47039] group-hover:text-[#704737]">
                                {a.tipo_archivo.toUpperCase()}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Comments */}
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F0606] opacity-60 uppercase mb-3 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Comentarios ({comments.length})
                    </h3>
                    <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                      {comments.length === 0 ? (
                        <p className="text-sm text-[#0F0606] opacity-40 text-center py-6 bg-orange-50 rounded-xl">
                          Sin comentarios aún
                        </p>
                      ) : (
                        comments.map((c) => (
                          <div
                            key={c.id}
                            className="bg-orange-50 p-4 rounded-xl border border-[#D47039]/20"
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D47039] to-[#704737] flex items-center justify-center">
                                <User className="w-4 h-4 text-white" />
                              </div>
                              <span className="font-semibold text-[#0F0606] text-sm">
                                {c.autor_nombre}
                              </span>
                            </div>
                            <p className="text-sm text-[#0F0606] opacity-80 ml-10">
                              {c.comentario}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add Comment */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleAddComment()
                        }
                        placeholder="Escribe un comentario..."
                        className="flex-1 px-4 py-3 border-2 border-[#D47039]/30 rounded-xl focus:border-[#D47039] focus:outline-none transition"
                      />
                      <button
                        onClick={handleAddComment}
                        className="px-4 py-3 bg-gradient-to-r from-[#D47039] to-[#704737] hover:from-[#704737] hover:to-[#D47039] text-white rounded-xl transition shadow-lg"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center">
                <Target className="w-16 h-16 text-[#D47039]/30 mx-auto mb-4" />
                <p className="text-[#0F0606] opacity-60">
                  Selecciona un ticket para ver los detalles
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTecnico;