import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ nombre: '', apellido: '', dni: '', email: '', telefono: '' });
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    try {
      const res = await axios.get(`${API}/api/cliente/listar`);
      setClientes(res.data.clientes);
    } catch (error) {
      console.error(error);
    }
  };

  const registrarCliente = async () => {
    try {
      setCargando(true);
      await axios.post(`${API}/api/cliente/registrar`, form);
      setMensaje({ tipo: 'exito', texto: '✅ Cliente registrado exitosamente' });
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '' });
      cargarClientes();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al registrar cliente' });
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 3000);
    }
  };

  return (
    <div>
      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Registrar Nuevo Cliente</h3>
        <div style={styles.grid}>
          <input style={styles.input} placeholder="Nombre" value={form.nombre}
            onChange={e => setForm({ ...form, nombre: e.target.value })} />
          <input style={styles.input} placeholder="Apellido" value={form.apellido}
            onChange={e => setForm({ ...form, apellido: e.target.value })} />
          <input style={styles.input} placeholder="DNI" value={form.dni}
            onChange={e => setForm({ ...form, dni: e.target.value })} />
          <input style={styles.input} placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} />
          <input style={styles.input} placeholder="Teléfono" value={form.telefono}
            onChange={e => setForm({ ...form, telefono: e.target.value })} />
        </div>
        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}
        <button style={styles.btn} onClick={registrarCliente} disabled={cargando}>
          {cargando ? 'Registrando...' : '+ Registrar Cliente'}
        </button>
      </div>

      {/* TABLA */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Clientes Registrados ({clientes.length})</h3>
        <table style={styles.table}>
          <thead>
            <tr>
              {['Nombre', 'Apellido', 'DNI', 'Email', 'Teléfono', 'Estado'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {clientes.map((c, i) => (
              <tr key={c.id} style={{ backgroundColor: i % 2 === 0 ? '#f0f7ff' : 'white' }}>
                <td style={styles.td}>{c.nombre}</td>
                <td style={styles.td}>{c.apellido}</td>
                <td style={styles.td}>{c.dni}</td>
                <td style={styles.td}>{c.email}</td>
                <td style={styles.td}>{c.telefono}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, backgroundColor: c.estado === 'activo' ? '#d1fae5' : '#fee2e2', color: c.estado === 'activo' ? '#065f46' : '#991b1b' }}>
                    {c.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clientes.length === 0 && <p style={styles.empty}>No hay clientes registrados aún.</p>}
      </div>
    </div>
  );
}

const styles = {
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 20px 0', color: '#1F3864', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' },
  input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', width: '100%', boxSizing: 'border-box' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: 'bold' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#1F3864', color: 'white', padding: '12px', textAlign: 'left', fontSize: '13px' },
  td: { padding: '10px 12px', fontSize: '13px', borderBottom: '1px solid #f0f0f0' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Clientes;