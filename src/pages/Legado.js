import { useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Legado() {
  const [dniBuscar, setDniBuscar] = useState('');
  const [resultadoBusqueda, setResultadoBusqueda] = useState(null);
  const [formRegistro, setFormRegistro] = useState({ nombre: '', dni: '', plan: 'BASICO' });
  const [formSinc, setFormSinc] = useState({ nombre: '', dni: '', plan: 'BASICO' });
  const [mensajeReg, setMensajeReg] = useState(null);
  const [mensajeSinc, setMensajeSinc] = useState(null);
  const [cargando, setCargando] = useState(false);

  const buscarCliente = async () => {
    try {
      setCargando(true);
      setResultadoBusqueda(null);
      const res = await axios.get(`${API}/api/legado/consultar-cliente/${dniBuscar}`);
      setResultadoBusqueda({ tipo: 'exito', data: res.data });
    } catch (error) {
      setResultadoBusqueda({ tipo: 'error', data: { mensaje: '❌ Cliente no encontrado en sistema legado' } });
    } finally {
      setCargando(false);
    }
  };

  const registrarEnLegado = async () => {
    try {
      await axios.post(`${API}/api/legado/registrar-cliente`, formRegistro);
      setMensajeReg({ tipo: 'exito', texto: '✅ Cliente registrado en sistema legado' });
      setFormRegistro({ nombre: '', dni: '', plan: 'BASICO' });
      setTimeout(() => setMensajeReg(null), 3000);
    } catch (error) {
      setMensajeReg({ tipo: 'error', texto: '❌ Error: ' + (error.response?.data?.mensaje || 'Error desconocido') });
    }
  };

  const sincronizar = async () => {
    try {
      const res = await axios.post(`${API}/api/legado/sincronizar`, formSinc);
      setMensajeSinc({ tipo: 'exito', texto: `✅ ${res.data.mensaje} — Acción: ${res.data.accion}` });
      setFormSinc({ nombre: '', dni: '', plan: 'BASICO' });
      setTimeout(() => setMensajeSinc(null), 3000);
    } catch (error) {
      setMensajeSinc({ tipo: 'error', texto: '❌ Error al sincronizar' });
    }
  };

  return (
    <div>
      {/* BANNER */}
      <div style={styles.banner}>
        <div>
          <h3 style={styles.bannerTitulo}>🖥️ Sistema Legado v1.0</h3>
          <p style={styles.bannerDesc}>Sistema heredado de TeleConect Perú — Integración SOA con sistema antiguo</p>
        </div>
        <div style={styles.bannerBadge}>LEGADO ACTIVO</div>
      </div>

      {/* EXPLICACIÓN */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>¿Qué es el Sistema Legado?</h3>
        <p style={styles.desc}>El sistema legado representa la plataforma antigua que TeleConect Perú usaba antes de implementar SOA. Este sistema contiene datos históricos de clientes que deben integrarse con el nuevo sistema.</p>
        <div style={styles.flujoGrid}>
          {[
            { icon: '🆕', label: 'Sistema Nuevo', desc: 'Node.js + Firebase' },
            { icon: '🔄', label: 'Sincronización', desc: 'API REST Bridge' },
            { icon: '🖥️', label: 'Sistema Legado', desc: 'LEGADO v1.0' },
          ].map((item, i, arr) => (
            <div key={i} style={styles.flujoItem}>
              <div style={styles.flujoIconBox}>{item.icon}</div>
              <p style={styles.flujoLabel}>{item.label}</p>
              <p style={styles.flujoDesc}>{item.desc}</p>
              {i < arr.length - 1 && <div style={styles.flujoArrow}>⟷</div>}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.dosCols}>
        {/* BUSCAR CLIENTE */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>🔍 Consultar Cliente en Legado</h3>
          <p style={styles.desc}>Busca un cliente por DNI en el sistema antiguo.</p>
          <div style={styles.buscarRow}>
            <input style={styles.input} placeholder="Ingresa DNI (ej: 87654321)"
              value={dniBuscar} onChange={e => setDniBuscar(e.target.value)} />
            <button style={styles.btn} onClick={buscarCliente} disabled={cargando}>
              {cargando ? '⏳' : '🔍 Buscar'}
            </button>
          </div>
          <p style={styles.hint}>DNIs de prueba: 87654321, 11223344, 55667788</p>

          {resultadoBusqueda && (
            <div style={{ ...styles.resultado, borderColor: resultadoBusqueda.tipo === 'exito' ? '#10b981' : '#ef4444' }}>
              {resultadoBusqueda.tipo === 'exito' ? (
                <div>
                  <p style={styles.sistemaTag}>{resultadoBusqueda.data.sistema}</p>
                  <div style={styles.datosGrid}>
                    {Object.entries(resultadoBusqueda.data.datos).map(([key, val]) => (
                      <div key={key} style={styles.datoItem}>
                        <span style={styles.datoKey}>{key}</span>
                        <span style={styles.datoVal}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ color: '#ef4444', margin: 0 }}>{resultadoBusqueda.data.mensaje}</p>
              )}
            </div>
          )}
        </div>

        {/* REGISTRAR EN LEGADO */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>➕ Registrar en Sistema Legado</h3>
          <p style={styles.desc}>Agrega un nuevo cliente directamente al sistema antiguo.</p>
          <div style={{ marginBottom: '12px' }}>
            <label style={styles.label}>Nombre completo</label>
            <input style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              placeholder="Nombre completo" value={formRegistro.nombre}
              onChange={e => setFormRegistro({ ...formRegistro, nombre: e.target.value })} />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={styles.label}>DNI</label>
            <input style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              placeholder="DNI" value={formRegistro.dni}
              onChange={e => setFormRegistro({ ...formRegistro, dni: e.target.value })} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={styles.label}>Plan</label>
            <select style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              value={formRegistro.plan}
              onChange={e => setFormRegistro({ ...formRegistro, plan: e.target.value })}>
              <option value="BASICO">BASICO</option>
              <option value="PREMIUM">PREMIUM</option>
              <option value="EMPRESARIAL">EMPRESARIAL</option>
            </select>
          </div>
          {mensajeReg && (
            <div style={{ ...styles.mensaje, backgroundColor: mensajeReg.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensajeReg.tipo === 'exito' ? '#065f46' : '#991b1b' }}>
              {mensajeReg.texto}
            </div>
          )}
          <button style={styles.btn} onClick={registrarEnLegado}>➕ Registrar en Legado</button>
        </div>
      </div>

      {/* SINCRONIZAR */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>🔄 Sincronizar Sistema Nuevo → Legado</h3>
        <p style={styles.desc}>Sincroniza un cliente del nuevo sistema al legado. Si ya existe lo actualiza, si no existe lo crea.</p>
        <div style={styles.sincGrid}>
          <div>
            <label style={styles.label}>Nombre</label>
            <input style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              placeholder="Nombre completo" value={formSinc.nombre}
              onChange={e => setFormSinc({ ...formSinc, nombre: e.target.value })} />
          </div>
          <div>
            <label style={styles.label}>DNI</label>
            <input style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              placeholder="DNI" value={formSinc.dni}
              onChange={e => setFormSinc({ ...formSinc, dni: e.target.value })} />
          </div>
          <div>
            <label style={styles.label}>Plan</label>
            <select style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
              value={formSinc.plan}
              onChange={e => setFormSinc({ ...formSinc, plan: e.target.value })}>
              <option value="BASICO">BASICO</option>
              <option value="PREMIUM">PREMIUM</option>
              <option value="EMPRESARIAL">EMPRESARIAL</option>
            </select>
          </div>
        </div>
        {mensajeSinc && (
          <div style={{ ...styles.mensaje, backgroundColor: mensajeSinc.tipo === 'exito' ? '#d1fae5' : '#fee2e2', color: mensajeSinc.tipo === 'exito' ? '#065f46' : '#991b1b', marginTop: '12px' }}>
            {mensajeSinc.texto}
          </div>
        )}
        <button style={{ ...styles.btn, marginTop: '16px', backgroundColor: '#1F3864' }} onClick={sincronizar}>
          🔄 Sincronizar con Legado
        </button>
      </div>
    </div>
  );
}

const styles = {
  banner: { backgroundColor: '#1F3864', borderRadius: '12px', padding: '20px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  bannerTitulo: { color: 'white', margin: '0 0 4px 0', fontSize: '18px' },
  bannerDesc: { color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '13px' },
  bannerBadge: { backgroundColor: '#10b981', color: 'white', padding: '6px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 8px 0', color: '#1F3864', fontSize: '18px' },
  desc: { color: '#6b7280', fontSize: '13px', marginBottom: '16px' },
  dosCols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
  sincGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' },
  flujoGrid: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  flujoItem: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  flujoIconBox: { width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#EBF3FB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '8px', border: '2px solid #2E75B6' },
  flujoLabel: { margin: '0 0 2px 0', fontWeight: 'bold', fontSize: '13px', color: '#1F3864' },
  flujoDesc: { margin: 0, fontSize: '11px', color: '#6b7280' },
  flujoArrow: { fontSize: '28px', color: '#2E75B6', margin: '0 12px', marginBottom: '20px' },
  buscarRow: { display: 'flex', gap: '8px', marginBottom: '8px' },
  input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  btn: { backgroundColor: '#2E75B6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' },
  hint: { fontSize: '12px', color: '#9ca3af', margin: '0 0 16px 0' },
  resultado: { border: '2px solid', borderRadius: '8px', padding: '16px', marginTop: '12px' },
  sistemaTag: { backgroundColor: '#1F3864', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontFamily: 'monospace', display: 'inline-block', marginBottom: '12px' },
  datosGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  datoItem: { display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', padding: '8px', borderRadius: '6px' },
  datoKey: { fontSize: '11px', color: '#6b7280', fontFamily: 'monospace', marginBottom: '2px' },
  datoVal: { fontSize: '14px', fontWeight: 'bold', color: '#1F3864' },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '6px' },
  mensaje: { padding: '10px 16px', borderRadius: '8px', fontSize: '14px' },
};

export default Legado;