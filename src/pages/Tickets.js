import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ clienteId: '', provisionId: '', descripcion: '', prioridad: 'media' });
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [reportando, setReportando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resTickets, resClientes] = await Promise.all([
        axios.get(`${API}/api/ticketing/listar`),
        axios.get(`${API}/api/cliente/listar`)
      ]);
      setTickets(resTickets.data.tickets);
      setClientes(resClientes.data.clientes);
    } catch (error) {
      console.error(error);
    }
  };

  const abrirTicket = async () => {
    try {
      setCargando(true);
      await axios.post(`${API}/api/ticketing/abrir`, form);
      setMensaje({ tipo: 'exito', texto: '✅ Ticket abierto exitosamente' });
      setForm({ clienteId: '', provisionId: '', descripcion: '', prioridad: 'media' });
      cargarDatos();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al abrir ticket' });
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 3000);
    }
  };

  const reportarIncidente = async () => {
    try {
      setReportando(true);
      const res = await axios.post(`${API}/api/orquestador/reportar-incidente`, {
        clienteId: form.clienteId,
        provisionId: form.provisionId,
        descripcion: form.descripcion,
        direccion: 'Lima, Perú'
      });
      setMensaje({ tipo: 'exito', texto: `✅ Incidente en cola: ${res.data.ticketId} — El sistema lo procesará automáticamente` });
      setForm({ clienteId: '', provisionId: '', descripcion: '', prioridad: 'media' });
      cargarDatos();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al reportar incidente' });
    } finally {
      setReportando(false);
      setTimeout(() => setMensaje(null), 5000);
    }
  };

  const cerrarTicket = async (id) => {
    try {
      await axios.put(`${API}/api/ticketing/cerrar/${id}`);
      cargarDatos();
    } catch (error) {
      console.error(error);
    }
  };

  const coloresPrioridad = {
    alta: { bg: '#fee2e2', color: '#991b1b' },
    media: { bg: '#fef3c7', color: '#92400e' },
    baja: { bg: '#d1fae5', color: '#065f46' }
  };

  const coloresEstado = {
    abierto: { bg: '#dbeafe', color: '#1e40af' },
    en_cola: { bg: '#fef3c7', color: '#92400e' },
    en_proceso: { bg: '#e0e7ff', color: '#3730a3' },
    resuelto: { bg: '#d1fae5', color: '#065f46' },
    cerrado: { bg: '#f3f4f6', color: '#6b7280' }
  };

  return (
    <div>
      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Gestión de Tickets de Soporte</h3>
        <div style={styles.grid}>
          <div>
            <label style={styles.label}>Cliente</label>
            <select style={styles.select} value={form.clienteId}
              onChange={e => setForm({ ...form, clienteId: e.target.value })}>
              <option value="">-- Selecciona cliente --</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={styles.label}>Prioridad</label>
            <select style={styles.select} value={form.prioridad}
              onChange={e => setForm({ ...form, prioridad: e.target.value })}>
              <option value="alta">🔴 Alta</option>
              <option value="media">🟡 Media</option>
              <option value="baja">🟢 Baja</option>
            </select>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={styles.label}>Descripción del problema</label>
          <textarea style={styles.textarea} placeholder="Describe el problema del cliente..."
            value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
        </div>
        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}
        <div style={styles.btnGroup}>
          <button style={styles.btn} onClick={abrirTicket} disabled={cargando}>
            {cargando ? 'Abriendo...' : '🎫 Abrir Ticket Manual'}
          </button>
          <button style={styles.btnAsincrono} onClick={reportarIncidente} disabled={reportando}>
            {reportando ? 'Reportando...' : '⚡ Reportar Incidente (Asíncrono)'}
          </button>
        </div>
      </div>

      {/* TABLA DE TICKETS */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Tickets de Soporte ({tickets.length})</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              {['ID Ticket', 'Descripción', 'Prioridad', 'Estado', 'Fecha', 'Acción'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tickets.map((t, i) => (
              <tr key={t.id} style={{ backgroundColor: i % 2 === 0 ? '#f0f7ff' : 'white' }}>
                <td style={styles.td}><span style={styles.idTicket}>{t.id.slice(0, 8)}...</span></td>
                <td style={styles.td}>{t.descripcion}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, ...coloresPrioridad[t.prioridad] }}>
                    {t.prioridad}
                  </span>
                </td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, ...(coloresEstado[t.estado] || coloresEstado.abierto) }}>
                    {t.estado}
                  </span>
                </td>
                <td style={styles.td}>{new Date(t.fechaApertura).toLocaleDateString('es-PE')}</td>
                <td style={styles.td}>
                  {t.estado !== 'cerrado' && t.estado !== 'resuelto' && (
                    <button style={styles.btnCerrar} onClick={() => cerrarTicket(t.id)}>
                      Cerrar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && <p style={styles.empty}>No hay tickets registrados aún.</p>}
      </div>
    </div>
  );
}

const styles = {
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 20px 0', color: '#1F3864', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '6px' },
  select: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', height: '80px', resize: 'vertical' },
  btnGroup: { display: 'flex', gap: '12px' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: 'bold' },
  btnAsincrono: { backgroundColor: '#1F3864', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: 'bold' },
  btnCerrar: { backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#1F3864', color: 'white', padding: '12px', textAlign: 'left', fontSize: '13px' },
  td: { padding: '10px 12px', fontSize: '13px', borderBottom: '1px solid #f0f0f0' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  idTicket: { fontFamily: 'monospace', backgroundColor: '#f3f4f6', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Tickets;