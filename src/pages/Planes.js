import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Planes() {
  const [planes, setPlanes] = useState([]);
  const [form, setForm] = useState({ nombre: '', tipo: 'internet', precio: '', velocidad: '', descripcion: '' });
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarPlanes();
  }, []);

  const cargarPlanes = async () => {
    try {
      const res = await axios.get(`${API}/api/planes/listar`);
      setPlanes(res.data.planes);
    } catch (error) {
      console.error(error);
    }
  };

  const crearPlan = async () => {
    try {
      setCargando(true);
      await axios.post(`${API}/api/planes/crear`, { ...form, precio: parseFloat(form.precio) });
      setMensaje({ tipo: 'exito', texto: '✅ Plan creado exitosamente' });
      setForm({ nombre: '', tipo: 'internet', precio: '', velocidad: '', descripcion: '' });
      cargarPlanes();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al crear plan' });
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 3000);
    }
  };

  return (
    <div>
      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Crear Nuevo Plan</h3>
        <div style={styles.grid}>
          <input style={styles.input} placeholder="Nombre del plan" value={form.nombre}
            onChange={e => setForm({ ...form, nombre: e.target.value })} />
          <select style={styles.input} value={form.tipo}
            onChange={e => setForm({ ...form, tipo: e.target.value })}>
            <option value="internet">Internet</option>
            <option value="telefonia">Telefonía</option>
            <option value="combo">Combo</option>
          </select>
          <input style={styles.input} placeholder="Precio (S/.)" type="number" value={form.precio}
            onChange={e => setForm({ ...form, precio: e.target.value })} />
          <input style={styles.input} placeholder="Velocidad (ej: 100 Mbps)" value={form.velocidad}
            onChange={e => setForm({ ...form, velocidad: e.target.value })} />
        </div>
        <input style={{ ...styles.input, width: '100%', marginBottom: '16px', boxSizing: 'border-box' }}
          placeholder="Descripción del plan" value={form.descripcion}
          onChange={e => setForm({ ...form, descripcion: e.target.value })} />
        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}
        <button style={styles.btn} onClick={crearPlan} disabled={cargando}>
          {cargando ? 'Creando...' : '+ Crear Plan'}
        </button>
      </div>

      {/* TARJETAS DE PLANES */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Planes Disponibles ({planes.length})</h3>
        <div style={styles.planesGrid}>
          {planes.map(plan => (
            <div key={plan.id} style={styles.planCard}>
              <div style={styles.planHeader}>
                <span style={styles.planTipo}>{plan.tipo.toUpperCase()}</span>
                <span style={styles.planPrecio}>S/. {plan.precio}</span>
              </div>
              <h4 style={styles.planNombre}>{plan.nombre}</h4>
              <p style={styles.planVelocidad}>⚡ {plan.velocidad}</p>
              <p style={styles.planDesc}>{plan.descripcion}</p>
              <span style={{ ...styles.badge, backgroundColor: '#d1fae5', color: '#065f46' }}>
                {plan.estado}
              </span>
            </div>
          ))}
        </div>
        {planes.length === 0 && <p style={styles.empty}>No hay planes creados aún.</p>}
      </div>
    </div>
  );
}

const styles = {
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 20px 0', color: '#1F3864', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' },
  input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '15px', cursor: 'pointer', fontWeight: 'bold' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  planesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' },
  planCard: { border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', transition: 'all 0.2s' },
  planHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  planTipo: { backgroundColor: '#EBF3FB', color: '#2E75B6', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' },
  planPrecio: { fontSize: '22px', fontWeight: 'bold', color: '#1F3864' },
  planNombre: { margin: '0 0 8px 0', color: '#1F3864', fontSize: '16px' },
  planVelocidad: { color: '#2E75B6', fontWeight: 'bold', margin: '0 0 8px 0', fontSize: '14px' },
  planDesc: { color: '#6b7280', fontSize: '13px', margin: '0 0 12px 0' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Planes;