// src/components/TicketForm.jsx
import React, { useState } from "react";

const TicketForm = ({ onCreate }) => {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState("media");
  const [files, setFiles] = useState([]);

  const handleFiles = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo || !descripcion) return alert("Título y descripción son obligatorios.");

    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("descripcion", descripcion);
    formData.append("prioridad", prioridad);

    files.forEach((f, i) => {
      // nombre del campo que espera tu backend, por ejemplo 'files' o 'attachments'
      formData.append("files", f);
    });

    try {
      await onCreate(formData);
      // limpiar
      setTitulo("");
      setDescripcion("");
      setPrioridad("media");
      setFiles([]);
    } catch (err) {
      console.error(err);
      alert("Error al crear ticket.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
      <div>
        <label>Título</label>
        <br />
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
      </div>

      <div>
        <label>Descripción</label>
        <br />
        <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />
      </div>

      <div>
        <label>Prioridad</label>
        <br />
        <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
          <option value="baja">Baja</option>
          <option value="media">Media</option>
          <option value="alta">Alta</option>
        </select>
      </div>

      <div>
        <label>Adjuntos (fotos / pdf)</label>
        <br />
        <input type="file" multiple accept=".png,.jpg,.jpeg,.pdf" onChange={handleFiles} />
        <div style={{ fontSize: 12 }}>{files.length ? `${files.length} archivo(s) listo(s)` : "No hay archivos"}</div>
      </div>

      <button type="submit">Crear ticket</button>
    </form>
  );
};

export default TicketForm;
