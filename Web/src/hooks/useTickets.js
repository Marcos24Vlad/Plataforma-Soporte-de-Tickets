import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const useTickets = (token) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  const getTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get(`${API_BASE}/tickets/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTickets(res.data);
    } catch (err) {
      console.error("Error fetching tickets", err);
    } finally {
      setLoading(false);
    }
  };

  const updateTicketStatus = async (id, action) => {
    try {
      await axios.patch(`${API_BASE}/tickets/${id}/${action}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      getTickets();
    } catch (err) {
      console.error("Error updating ticket", err);
    }
  };

  useEffect(() => {
    if (token) getTickets();
  }, [token]);

  return { tickets, loading, getTickets, updateTicketStatus };
};
