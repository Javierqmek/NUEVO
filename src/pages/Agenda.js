import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Agenda() {
  const [visitas, setVisitas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ clienteId: '', ticketId: '', tecnico: '', fechaVisita: '', direccion: '' });
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resVisitas, resClientes, resTickets] = await Promise.all([
        axios.get(`${API}/api/agenda/listar`),
        axios.get(`${API}/api/cliente/listar`),
        axios.get(`${API}/api/ticketing/listar`)
      ]);
      setVisitas(resVisitas.data.visitas);
      setClientes(resClientes.data.clientes);
      setTickets(resTickets.data.tickets);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const agendarVisita = async () => {
    try {
      await axios.post(`${API}/api/agenda/agendar`, form);
      setMensaje({ tipo: 'exito', texto: '✅ Visita técnica agendada exitosamente' });
      setForm({ clienteId: '', ticketId: '', tecnico: '', fechaVisita: '', direccion: '' });
      cargarDatos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al agendar visita' });
    }
  };

  const completarVisita = async (id) => {
    try {
      await axios.put(`${API}/api/agenda/completar/${id}`);
      cargarDatos();
    } catch (error) {
      console.error(error);
    }
  };

  const coloresEstado = {
    programada: { bg: '#dbeafe', color: '#1e40af' },
    completada: { bg: '#d1fae5', color: '#065f46' },
  };

  const tecnicos = ['Carlos Ramírez', 'Juan Torres', 'Luis García', 'Pedro Mendoza', 'Ana Flores'];

  return (
    <div>
      {/* RESUMEN */}
      <div style={styles.resumenGrid}>
        <div style={{ ...styles.resumenCard, backgroundColor: '#dbeafe' }}>
          <span style={styles.resumenIcon}>📅</span>
          <div>
            <p style={styles.resumenLabel}>Visitas Programadas</p>
            <p style={{ ...styles.resumenValor, color: '#1e40af' }}>
              {visitas.filter(v => v.estado === 'programada').length}
            </p>
          </div>
        </div>
        <div style={{ ...styles.resumenCard, backgroundColor: '#d1fae5' }}>
          <span style={styles.resumenIcon}>✅</span>
          <div>
            <p style={styles.resumenLabel}>Visitas Completadas</p>
            <p style={{ ...styles.resumenValor, color: '#065f46' }}>
              {visitas.filter(v => v.estado === 'completada').length}
            </p>
          </div>
        </div>
        <div style={{ ...styles.resumenCard, backgroundColor: '#EBF3FB' }}>
          <span style={styles.resumenIcon}>👷</span>
          <div>
            <p style={styles.resumenLabel}>Total Visitas</p>
            <p style={{ ...styles.resumenValor, color: '#1F3864' }}>{visitas.length}</p>
          </div>
        </div>
      </div>

      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>📅 Agendar Nueva Visita Técnica</h3>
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
            <label style={styles.label}>Ticket relacionado</label>
            <select style={styles.select} value={form.ticketId}
              onChange={e => setForm({ ...form, ticketId: e.target.value })}>
              <option value="">-- Selecciona ticket --</option>
              {tickets.filter(t => t.estado !== 'cerrado' && t.estado !== 'resuelto').map(t => (
                <option key={t.id} value={t.id}>{t.id.slice(0, 8)}... — {t.descripcion?.slice(0, 30)}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={styles.label}>Técnico asignado</label>
            <select style={styles.select} value={form.tecnico}
              onChange={e => setForm({ ...form, tecnico: e.target.value })}>
              <option value="">-- Selecciona técnico --</option>
              {tecnicos.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={styles.label}>Fecha de visita</label>
            <input style={styles.input} type="datetime-local" value={form.fechaVisita}
              onChange={e => setForm({ ...form, fechaVisita: new Date(e.target.value).toISOString() })} />
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={styles.label}>Dirección</label>
          <input style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
            placeholder="Ej: Av. Principal 123, Miraflores, Lima"
            value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
        </div>
        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}
        <button style={styles.btn} onClick={agendarVisita}>
          📅 Agendar Visita
        </button>
      </div>

      {/* TABLA */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>👷 Visitas Técnicas Agendadas</h3>
        {cargando ? <p style={styles.empty}>⏳ Cargando...</p> : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Cliente', 'Técnico', 'Fecha Visita', 'Dirección', 'Estado', 'Acción'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visitas.map((v, i) => (
                <tr key={v.id} style={{ backgroundColor: i % 2 === 0 ? '#f0f7ff' : 'white' }}>
                  <td style={styles.td}>
                    {clientes.find(c => c.id === v.clienteId)?.nombre || 'N/A'}{' '}
                    {clientes.find(c => c.id === v.clienteId)?.apellido || ''}
                  </td>
                  <td style={styles.td}>👷 {v.tecnico}</td>
                  <td style={styles.td}>{new Date(v.fechaVisita).toLocaleDateString('es-PE')}</td>
                  <td style={styles.td}>{v.direccion}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...(coloresEstado[v.estado] || coloresEstado.programada) }}>
                      {v.estado === 'programada' ? '📅 Programada' : '✅ Completada'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {v.estado === 'programada' && (
                      <button style={styles.btnCompletar} onClick={() => completarVisita(v.id)}>
                        ✅ Completar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {visitas.length === 0 && !cargando && <p style={styles.empty}>No hay visitas agendadas aún.</p>}
      </div>
    </div>
  );
}

const styles = {
  resumenGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  resumenCard: { borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  resumenIcon: { fontSize: '36px' },
  resumenLabel: { margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280', fontWeight: 'bold' },
  resumenValor: { margin: 0, fontSize: '24px', fontWeight: 'bold' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 20px 0', color: '#1F3864', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '6px' },
  select: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: 'bold' },
  btnCompletar: { backgroundColor: '#d1fae5', color: '#065f46', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#1F3864', color: 'white', padding: '12px', textAlign: 'left', fontSize: '13px' },
  td: { padding: '10px 12px', fontSize: '13px', borderBottom: '1px solid #f0f0f0' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Agenda;