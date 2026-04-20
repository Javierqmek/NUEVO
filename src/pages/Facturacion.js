import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Facturacion() {
  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState(null);
  const [filtro, setFiltro] = useState('todas');

  useEffect(() => {
    cargarFacturas();
  }, []);

  const cargarFacturas = async () => {
    try {
      const res = await axios.get(`${API}/api/facturacion/listar`);
      setFacturas(res.data.facturas);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const pagarFactura = async (id) => {
    try {
      await axios.put(`${API}/api/facturacion/pagar/${id}`);
      setMensaje({ tipo: 'exito', texto: '✅ Factura pagada exitosamente' });
      cargarFacturas();
      setTimeout(() => setMensaje(null), 3000);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: '❌ Error al procesar pago' });
    }
  };

  const facturasFiltradas = facturas.filter(f => {
    if (filtro === 'todas') return true;
    return f.estado === filtro;
  });

  const totalPendiente = facturas.filter(f => f.estado === 'pendiente').reduce((acc, f) => acc + (f.monto || 0), 0);
  const totalPagado = facturas.filter(f => f.estado === 'pagada').reduce((acc, f) => acc + (f.monto || 0), 0);

  return (
    <div>
      {/* RESUMEN */}
      <div style={styles.resumenGrid}>
        <div style={{ ...styles.resumenCard, backgroundColor: '#fef3c7' }}>
          <span style={styles.resumenIcon}>⏳</span>
          <div>
            <p style={styles.resumenLabel}>Total Pendiente</p>
            <p style={{ ...styles.resumenValor, color: '#92400e' }}>S/. {totalPendiente.toFixed(2)}</p>
            <p style={styles.resumenSub}>{facturas.filter(f => f.estado === 'pendiente').length} facturas</p>
          </div>
        </div>
        <div style={{ ...styles.resumenCard, backgroundColor: '#d1fae5' }}>
          <span style={styles.resumenIcon}>✅</span>
          <div>
            <p style={styles.resumenLabel}>Total Cobrado</p>
            <p style={{ ...styles.resumenValor, color: '#065f46' }}>S/. {totalPagado.toFixed(2)}</p>
            <p style={styles.resumenSub}>{facturas.filter(f => f.estado === 'pagada').length} facturas</p>
          </div>
        </div>
        <div style={{ ...styles.resumenCard, backgroundColor: '#EBF3FB' }}>
          <span style={styles.resumenIcon}>🧾</span>
          <div>
            <p style={styles.resumenLabel}>Total Facturas</p>
            <p style={{ ...styles.resumenValor, color: '#1F3864' }}>{facturas.length}</p>
            <p style={styles.resumenSub}>generadas automáticamente</p>
          </div>
        </div>
      </div>

      {/* TABLA */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>🧾 Facturas del Sistema</h3>
          <div style={styles.filtros}>
            {['todas', 'pendiente', 'pagada'].map(f => (
              <button key={f} style={{ ...styles.filtroBtn, ...(filtro === f ? styles.filtroActivo : {}) }}
                onClick={() => setFiltro(f)}>
                {f === 'todas' ? 'Todas' : f === 'pendiente' ? '⏳ Pendientes' : '✅ Pagadas'}
              </button>
            ))}
          </div>
        </div>

        {mensaje && (
          <div style={{ ...styles.mensaje, backgroundColor: mensaje.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensaje.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
            {mensaje.texto}
          </div>
        )}

        {cargando ? <p style={styles.empty}>⏳ Cargando facturas...</p> : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Cliente', 'Plan', 'Monto', 'Estado', 'Emisión', 'Vencimiento', 'Acción'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {facturasFiltradas.map((f, i) => (
                <tr key={f.id} style={{ backgroundColor: i % 2 === 0 ? '#f0f7ff' : 'white' }}>
                  <td style={styles.td}>{f.nombreCliente}</td>
                  <td style={styles.td}>{f.nombrePlan}</td>
                  <td style={styles.td}>
                    <span style={styles.monto}>S/. {f.monto}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, backgroundColor: f.estado === 'pagada' ? '#d1fae5' : '#fef3c7', color: f.estado === 'pagada' ? '#065f46' : '#92400e' }}>
                      {f.estado === 'pagada' ? '✅ Pagada' : '⏳ Pendiente'}
                    </span>
                  </td>
                  <td style={styles.td}>{new Date(f.fechaEmision).toLocaleDateString('es-PE')}</td>
                  <td style={styles.td}>{new Date(f.fechaVencimiento).toLocaleDateString('es-PE')}</td>
                  <td style={styles.td}>
                    {f.estado === 'pendiente' && (
                      <button style={styles.btnPagar} onClick={() => pagarFactura(f.id)}>
                        💳 Pagar
                      </button>
                    )}
                    {f.estado === 'pagada' && (
                      <span style={styles.pagadoText}>— Pagada —</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {facturasFiltradas.length === 0 && !cargando && (
          <p style={styles.empty}>No hay facturas {filtro !== 'todas' ? `con estado "${filtro}"` : 'registradas'}.</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  resumenGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  resumenCard: { borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  resumenIcon: { fontSize: '36px' },
  resumenLabel: { margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280', fontWeight: 'bold' },
  resumenValor: { margin: '0 0 2px 0', fontSize: '24px', fontWeight: 'bold' },
  resumenSub: { margin: 0, fontSize: '12px', color: '#9ca3af' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  cardTitle: { margin: 0, color: '#1F3864', fontSize: '18px' },
  filtros: { display: 'flex', gap: '8px' },
  filtroBtn: { padding: '6px 14px', border: '1px solid #d1d5db', borderRadius: '20px', backgroundColor: 'white', cursor: 'pointer', fontSize: '13px' },
  filtroActivo: { backgroundColor: '#1F3864', color: 'white', border: '1px solid #1F3864' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#1F3864', color: 'white', padding: '12px', textAlign: 'left', fontSize: '13px' },
  td: { padding: '10px 12px', fontSize: '13px', borderBottom: '1px solid #f0f0f0' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  monto: { fontWeight: 'bold', color: '#1F3864', fontSize: '14px' },
  btnPagar: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' },
  pagadoText: { color: '#9ca3af', fontSize: '12px' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' }
};

export default Facturacion;