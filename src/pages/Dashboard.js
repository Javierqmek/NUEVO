import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

function Dashboard() {
  const [stats, setStats] = useState({
    clientes: 0, planes: 0, facturas: 0,
    facturasPendientes: 0, tickets: 0, ticketsAbiertos: 0,
    visitas: 0, notificaciones: 0, montoTotal: 0
  });
  const [ultimosClientes, setUltimosClientes] = useState([]);
  const [ultimosTickets, setUltimosTickets] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resClientes, resPlanes, resFacturas, resTickets, resVisitas, resNotif] = await Promise.all([
        axios.get(`${API}/api/cliente/listar`),
        axios.get(`${API}/api/planes/listar`),
        axios.get(`${API}/api/facturacion/listar`),
        axios.get(`${API}/api/ticketing/listar`),
        axios.get(`${API}/api/agenda/listar`),
        axios.get(`${API}/api/notificaciones/listar`)
      ]);

      const facturas = resFacturas.data.facturas;
      const tickets = resTickets.data.tickets;
      const montoTotal = facturas.reduce((acc, f) => acc + (f.monto || 0), 0);

      setStats({
        clientes: resClientes.data.clientes.length,
        planes: resPlanes.data.planes.length,
        facturas: facturas.length,
        facturasPendientes: facturas.filter(f => f.estado === 'pendiente').length,
        tickets: tickets.length,
        ticketsAbiertos: tickets.filter(t => t.estado === 'abierto' || t.estado === 'en_cola').length,
        visitas: resVisitas.data.visitas.length,
        notificaciones: resNotif.data.notificaciones.length,
        montoTotal: montoTotal.toFixed(2)
      });

      setUltimosClientes(resClientes.data.clientes.slice(-3).reverse());
      setUltimosTickets(tickets.slice(-3).reverse());

    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) return <div style={styles.cargando}>⏳ Cargando dashboard...</div>;

  const kpis = [
    { label: 'Clientes Activos', valor: stats.clientes, icon: '👤', color: '#2E75B6', bg: '#EBF3FB' },
    { label: 'Facturación Total', valor: `S/. ${stats.montoTotal}`, icon: '💰', color: '#065f46', bg: '#d1fae5' },
    { label: 'Facturas Pendientes', valor: stats.facturasPendientes, icon: '🧾', color: '#92400e', bg: '#fef3c7' },
    { label: 'Tickets Abiertos', valor: stats.ticketsAbiertos, icon: '🎫', color: '#991b1b', bg: '#fee2e2' },
    { label: 'Planes Disponibles', valor: stats.planes, icon: '📋', color: '#1F3864', bg: '#e0e7ff' },
    { label: 'Visitas Agendadas', valor: stats.visitas, icon: '📅', color: '#5b21b6', bg: '#ede9fe' },
    { label: 'Notificaciones', valor: stats.notificaciones, icon: '🔔', color: '#065f46', bg: '#d1fae5' },
    { label: 'Tickets Totales', valor: stats.tickets, icon: '📊', color: '#1F3864', bg: '#EBF3FB' },
  ];

  return (
    <div>
      {/* BIENVENIDA */}
      <div style={styles.bienvenida}>
        <div>
          <h2 style={styles.bienvenidaTitulo}>Bienvenido al Panel de Control</h2>
          <p style={styles.bienvenidaDesc}>TeleConect Perú S.A.C. — Sistema SOA de Gestión de Telecomunicaciones</p>
        </div>
        <button style={styles.btnRefresh} onClick={cargarDatos}>🔄 Actualizar</button>
      </div>

      {/* KPIs */}
      <div style={styles.kpiGrid}>
        {kpis.map((kpi, i) => (
          <div key={i} style={{ ...styles.kpiCard, backgroundColor: kpi.bg }}>
            <div style={styles.kpiIcon}>{kpi.icon}</div>
            <div>
              <p style={styles.kpiLabel}>{kpi.label}</p>
              <p style={{ ...styles.kpiValor, color: kpi.color }}>{kpi.valor}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.dosCols}>
        {/* ÚLTIMOS CLIENTES */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>👤 Últimos Clientes Registrados</h3>
          {ultimosClientes.length === 0 && <p style={styles.empty}>No hay clientes aún</p>}
          {ultimosClientes.map((c, i) => (
            <div key={i} style={styles.itemRow}>
              <div style={styles.avatar}>{c.nombre[0]}{c.apellido[0]}</div>
              <div>
                <p style={styles.itemNombre}>{c.nombre} {c.apellido}</p>
                <p style={styles.itemSub}>DNI: {c.dni} — {c.email}</p>
              </div>
              <span style={{ ...styles.badge, backgroundColor: '#d1fae5', color: '#065f46' }}>
                {c.estado}
              </span>
            </div>
          ))}
        </div>

        {/* ÚLTIMOS TICKETS */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>🎫 Últimos Tickets de Soporte</h3>
          {ultimosTickets.length === 0 && <p style={styles.empty}>No hay tickets aún</p>}
          {ultimosTickets.map((t, i) => (
            <div key={i} style={styles.itemRow}>
              <div style={{ ...styles.avatar, backgroundColor: t.prioridad === 'alta' ? '#fee2e2' : '#fef3c7', color: t.prioridad === 'alta' ? '#991b1b' : '#92400e' }}>
                🎫
              </div>
              <div style={{ flex: 1 }}>
                <p style={styles.itemNombre}>{t.descripcion?.slice(0, 40)}...</p>
                <p style={styles.itemSub}>{new Date(t.fechaApertura).toLocaleDateString('es-PE')}</p>
              </div>
              <span style={{ ...styles.badge, backgroundColor: t.estado === 'resuelto' ? '#d1fae5' : '#fee2e2', color: t.estado === 'resuelto' ? '#065f46' : '#991b1b' }}>
                {t.estado}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* FLUJO SOA */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>⚡ Flujo SOA — Activación de Servicio</h3>
        <p style={styles.flujoDesc}>Así funciona el orquestador ESB cuando se activa un nuevo servicio:</p>
        <div style={styles.flujoGrid}>
          {[
            { icon: '👤', label: 'Cliente', desc: 'Verificación' },
            { icon: '📋', label: 'Plan', desc: 'Selección' },
            { icon: '⚙️', label: 'Provisión', desc: 'Activación' },
            { icon: '🧾', label: 'Factura', desc: 'Generación' },
            { icon: '🔔', label: 'Notificación', desc: 'Envío' },
          ].map((paso, i, arr) => (
            <div key={i} style={styles.flujoItem}>
              <div style={styles.flujoIconBox}>{paso.icon}</div>
              <p style={styles.flujoLabel}>{paso.label}</p>
              <p style={styles.flujoDesc2}>{paso.desc}</p>
              {i < arr.length - 1 && <div style={styles.flujoArrow}>→</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  cargando: { textAlign: 'center', padding: '60px', fontSize: '18px', color: '#6b7280' },
  bienvenida: { backgroundColor: '#1F3864', borderRadius: '12px', padding: '24px 28px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  bienvenidaTitulo: { color: 'white', margin: '0 0 6px 0', fontSize: '22px' },
  bienvenidaDesc: { color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '14px' },
  btnRefresh: { backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  kpiCard: { borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  kpiIcon: { fontSize: '32px' },
  kpiLabel: { margin: '0 0 4px 0', fontSize: '12px', color: '#6b7280', fontWeight: 'bold' },
  kpiValor: { margin: 0, fontSize: '24px', fontWeight: 'bold' },
  dosCols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { margin: '0 0 20px 0', color: '#1F3864', fontSize: '18px' },
  itemRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid #f3f4f6' },
  avatar: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#EBF3FB', color: '#2E75B6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 },
  itemNombre: { margin: '0 0 2px 0', fontWeight: 'bold', fontSize: '14px', color: '#1F3864' },
  itemSub: { margin: 0, fontSize: '12px', color: '#6b7280' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap' },
  empty: { textAlign: 'center', color: '#9ca3af', padding: '20px' },
  flujoGrid: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', position: 'relative' },
  flujoItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' },
  flujoIconBox: { width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#EBF3FB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '8px', border: '2px solid #2E75B6' },
  flujoLabel: { margin: '0 0 2px 0', fontWeight: 'bold', fontSize: '13px', color: '#1F3864', textAlign: 'center' },
  flujoDesc2: { margin: 0, fontSize: '11px', color: '#6b7280', textAlign: 'center' },
  flujoArrow: { fontSize: '24px', color: '#2E75B6', margin: '0 4px', marginBottom: '28px' },
  flujoDesc: { color: '#6b7280', fontSize: '14px', marginBottom: '20px' }
};

export default Dashboard;