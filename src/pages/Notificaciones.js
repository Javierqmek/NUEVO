import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ clienteId: '', tipo: 'informacion', mensaje: '' });
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('todas');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resNotif, resClientes] = await Promise.all([
        axios.get(`${API}/api/notificaciones/listar`),
        axios.get(`${API}/api/cliente/listar`)
      ]);
      setNotificaciones(resNotif.data.notificaciones);
      setClientes(resClientes.data.clientes);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const enviarNotificacion = async () => {
    try {
      await axios.post(`${API}/api/notificaciones/enviar`, form);
      setMensaje({ tipo: 'exito', texto: '✅ Notificación enviada exitosamente' });
      setForm({ clienteId: '', tipo: 'informacion', mensaje: '' });
      cargarDatos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al enviar notificación' });
    }
  };

  const tiposNotif = {
    activacion: { icon: '⚡', color: '#065f46', bg: '#d1fae5', label: 'Activación' },
    soporte: { icon: '🔧', color: '#1e40af', bg: '#dbeafe', label: 'Soporte' },
    factura: { icon: '🧾', color: '#92400e', bg: '#fef3c7', label: 'Factura' },
    informacion: { icon: '📢', color: '#5b21b6', bg: '#ede9fe', label: 'Información' },
  };

  const notifFiltradas = notificaciones.filter(n => {
    if (filtro === 'todas') return true;
    return n.tipo === filtro;
  });

  return (
    <div>
      {/* RESUMEN */}
      <div style={styles.resumenGrid}>
        {Object.entries(tiposNotif).map(([key, val]) => (
          <div key={key} style={{ ...styles.resumenCard, backgroundColor: val.bg }}>
            <span style={styles.resumenIcon}>{val.icon}</span>
            <div>
              <p style={styles.resumenLabel}>{val.label}</p>
              <p style={{ ...styles.resumenValor, color: val.color }}>
                {notificaciones.filter(n => n.tipo === key).length}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>🔔 Enviar Nueva Notificación</h3>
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
            <label style={styles.label}>Tipo de notificación</label>
            <select style={styles.select} value={form.tipo}
              onChange={e => setForm({ ...form, tipo: e.target.value })}>
              <option value="activacion">⚡ Activación de servicio</option>
              <option value="soporte">🔧 Soporte técnico</option>
              <option value="factura">🧾 Facturación</option>
              <option value="informacion">📢 Información general</option>
            </select>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label style={styles.label}>Mensaje</label>
          <textarea style={styles.textarea}
            placeholder="Escribe el mensaje para el cliente..."
            value={form.mensaje}
            onChange={e => setForm({ ...form, mensaje: e.target.value })} />
        </div>
        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}
        <button style={styles.btn} onClick={enviarNotificacion}>
          🔔 Enviar Notificación
        </button>
      </div>

      {/* LISTA */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>📬 Historial de Notificaciones ({notificaciones.length})</h3>
          <div style={styles.filtros}>
            {['todas', 'activacion', 'soporte', 'factura', 'informacion'].map(f => (
              <button key={f} style={{ ...styles.filtroBtn, ...(filtro === f ? styles.filtroActivo : {}) }}
                onClick={() => setFiltro(f)}>
                {f === 'todas' ? 'Todas' : tiposNotif[f]?.icon + ' ' + tiposNotif[f]?.label}
              </button>
            ))}
          </div>
        </div>

        {cargando ? <p style={styles.empty}>⏳ Cargando...</p> : (
          <div>
            {notifFiltradas.map((n, i) => {
              const tipo = tiposNotif[n.tipo] || tiposNotif.informacion;
              return (
                <div key={n.id} style={{ ...styles.notifRow, backgroundColor: i % 2 === 0 ? '#f9fafb' : 'white' }}>
                  <div style={{ ...styles.notifIconBox, backgroundColor: tipo.bg }}>
                    <span style={styles.notifIcon}>{tipo.icon}</span>
                  </div>
                  <div style={styles.notifInfo}>
                    <div style={styles.notifHeader}>
                      <span style={styles.notifCliente}>{n.nombreCliente || 'Cliente'}</span>
                      <span style={{ ...styles.badge, backgroundColor: tipo.bg, color: tipo.color }}>
                        {tipo.label}
                      </span>
                    </div>
                    <p style={styles.notifMensaje}>{n.mensaje}</p>
                    <p style={styles.notifFecha}>
                      📧 {n.emailCliente} — {new Date(n.fechaEnvio).toLocaleString('es-PE')}
                    </p>
                  </div>
                  <span style={{ ...styles.estadoBadge, backgroundColor: '#d1fae5', color: '#065f46' }}>
                    ✅ {n.estado}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {notifFiltradas.length === 0 && !cargando && (
          <p style={styles.empty}>No hay notificaciones {filtro !== 'todas' ? `de tipo "${filtro}"` : 'registradas'}.</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  resumenGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  resumenCard: { borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  resumenIcon: { fontSize: '36px' },
  resumenLabel: { margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280', fontWeight: 'bold' },
  resumenValor: { margin: 0, fontSize: '24px', fontWeight: 'bold' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' },
  cardTitle: { margin: 0, color: '#1F3864', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '6px' },
  select: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', height: '80px', resize: 'vertical' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: 'bold' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  filtros: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  filtroBtn: { padding: '6px 14px', border: '1px solid #d1d5db', borderRadius: '20px', backgroundColor: 'white', cursor: 'pointer', fontSize: '12px' },
  filtroActivo: { backgroundColor: '#1F3864', color: 'white', border: '1px solid #1F3864' },
  notifRow: { display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '16px', borderRadius: '8px', marginBottom: '8px' },
  notifIconBox: { width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  notifIcon: { fontSize: '20px' },
  notifInfo: { flex: 1 },
  notifHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  notifCliente: { fontWeight: 'bold', fontSize: '14px', color: '#1F3864' },
  notifMensaje: { margin: '0 0 4px 0', fontSize: '13px', color: '#374151' },
  notifFecha: { margin: 0, fontSize: '11px', color: '#9ca3af' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' },
  estadoBadge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Notificaciones;