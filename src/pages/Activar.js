import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Activar() {
  const [clientes, setClientes] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [form, setForm] = useState({ clienteId: '', planId: '', direccion: '' });
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resClientes, resPlanes] = await Promise.all([
        axios.get(`${API}/api/cliente/listar`),
        axios.get(`${API}/api/planes/listar`)
      ]);
      setClientes(resClientes.data.clientes);
      setPlanes(resPlanes.data.planes);
    } catch (error) {
      console.error(error);
    }
  };

  const activarServicio = async () => {
    try {
      setCargando(true);
      setResultado(null);
      const res = await axios.post(`${API}/api/orquestador/activar-servicio`, form);
      setResultado({ tipo: 'exito', data: res.data });
    } catch (error) {
      setResultado({ tipo: 'error', data: { mensaje: '❌ Error al activar servicio' } });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      {/* FORMULARIO */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>⚡ Activar Servicio de Telecomunicaciones</h3>
        <p style={styles.desc}>Este proceso activa automáticamente la provisión, genera la factura y notifica al cliente.</p>

        <div style={styles.grid}>
          <div>
            <label style={styles.label}>Seleccionar Cliente</label>
            <select style={styles.select} value={form.clienteId}
              onChange={e => setForm({ ...form, clienteId: e.target.value })}>
              <option value="">-- Selecciona un cliente --</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.nombre} {c.apellido} - DNI: {c.dni}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={styles.label}>Seleccionar Plan</label>
            <select style={styles.select} value={form.planId}
              onChange={e => setForm({ ...form, planId: e.target.value })}>
              <option value="">-- Selecciona un plan --</option>
              {planes.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} - S/. {p.precio}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={styles.label}>Dirección de instalación</label>
          <input style={styles.input} placeholder="Ej: Av. Principal 123, Miraflores, Lima"
            value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
        </div>

        <button style={{ ...styles.btn, opacity: cargando ? 0.7 : 1 }}
          onClick={activarServicio} disabled={cargando}>
          {cargando ? '⏳ Activando servicio...' : '⚡ Activar Servicio Ahora'}
        </button>
      </div>

      {/* RESULTADO */}
      {resultado && (
        <div style={{ ...styles.card, borderLeft: `4px solid ${resultado.tipo === 'exito' ? '#10b981' : '#ef4444'}` }}>
          <h3 style={styles.cardTitle}>
            {resultado.tipo === 'exito' ? '✅ Servicio Activado Exitosamente' : '❌ Error en la Activación'}
          </h3>

          {resultado.tipo === 'exito' && (
            <>
              {/* RESUMEN */}
              <div style={styles.resumenGrid}>
                <div style={styles.resumenItem}>
                  <span style={styles.resumenLabel}>Cliente</span>
                  <span style={styles.resumenValor}>{resultado.data.resumen.cliente}</span>
                </div>
                <div style={styles.resumenItem}>
                  <span style={styles.resumenLabel}>Plan</span>
                  <span style={styles.resumenValor}>{resultado.data.resumen.plan}</span>
                </div>
                <div style={styles.resumenItem}>
                  <span style={styles.resumenLabel}>Monto Factura</span>
                  <span style={styles.resumenValor}>S/. {resultado.data.resumen.montoFactura}</span>
                </div>
              </div>

              {/* LOG */}
              <h4 style={{ color: '#1F3864', marginBottom: '12px' }}>📋 Log de Orquestación:</h4>
              <div style={styles.logBox}>
                {resultado.data.log.map((linea, i) => (
                  <p key={i} style={styles.logLinea}>{linea}</p>
                ))}
              </div>
            </>
          )}

          {resultado.tipo === 'error' && (
            <p style={{ color: '#ef4444' }}>{resultado.data.mensaje}</p>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 12px 0', color: '#1F3864', fontSize: '18px' },
  desc: { color: '#6b7280', fontSize: '14px', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '6px' },
  select: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  input: { width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' },
  btn: { backgroundColor: '#1F3864', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold', width: '100%' },
  resumenGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' },
  resumenItem: { backgroundColor: '#f0f7ff', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px' },
  resumenLabel: { fontSize: '12px', color: '#6b7280', fontWeight: 'bold' },
  resumenValor: { fontSize: '16px', color: '#1F3864', fontWeight: 'bold' },
  logBox: { backgroundColor: '#1F3864', borderRadius: '8px', padding: '16px' },
  logLinea: { color: '#60a5fa', fontFamily: 'monospace', fontSize: '13px', margin: '4px 0' },
};

export default Activar;