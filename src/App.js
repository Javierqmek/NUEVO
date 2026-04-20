import { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Planes from './pages/Planes';
import Activar from './pages/Activar';
import Tickets from './pages/Tickets';
import Facturacion from './pages/Facturacion';
import Agenda from './pages/Agenda';
import Notificaciones from './pages/Notificaciones';
import Legado from './pages/Legado';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'clientes', label: 'Clientes', icon: '👤' },
  { id: 'planes', label: 'Planes', icon: '📋' },
  { id: 'activar', label: 'Activar Servicio', icon: '⚡' },
  { id: 'tickets', label: 'Tickets', icon: '🎫' },
  { id: 'facturacion', label: 'Facturación', icon: '🧾' },
  { id: 'agenda', label: 'Agenda Técnica', icon: '📅' },
  { id: 'notificaciones', label: 'Notificaciones', icon: '🔔' },
  { id: 'legado', label: 'Sistema Legado', icon: '🖥️' },
];

function App() {
  const [paginaActual, setPaginaActual] = useState('dashboard');

  const renderPagina = () => {
    switch (paginaActual) {
      case 'dashboard': return <Dashboard />;
      case 'clientes': return <Clientes />;
      case 'planes': return <Planes />;
      case 'activar': return <Activar />;
      case 'tickets': return <Tickets />;
      case 'facturacion': return <Facturacion />;
      case 'agenda': return <Agenda />;
      case 'notificaciones': return <Notificaciones />;
      case 'legado': return <Legado />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🌐</span>
          <span style={styles.logoText}>TeleConect</span>
          <span style={styles.logoPeru}>Perú</span>
        </div>
        <nav>
          {menuItems.map(item => (
            <div key={item.id}
              style={{ ...styles.menuItem, ...(paginaActual === item.id ? styles.menuItemActive : {}) }}
              onClick={() => setPaginaActual(item.id)}>
              <span style={styles.menuIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <p style={styles.footerText}>Sistema SOA v1.0</p>
          <p style={styles.footerText}>Lima, Perú</p>
        </div>
      </div>
      <div style={styles.content}>
        <div style={styles.topbar}>
          <h2 style={styles.topbarTitle}>
            {menuItems.find(m => m.id === paginaActual)?.icon}{' '}
            {menuItems.find(m => m.id === paginaActual)?.label}
          </h2>
          <span style={styles.topbarBadge}>TeleConect Perú S.A.C.</span>
        </div>
        <div style={styles.pageContent}>
          {renderPagina()}
        </div>
      </div>
    </div>
  );
}

const styles = {
  app: { display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif', backgroundColor: '#f0f4f8' },
  sidebar: { width: '220px', backgroundColor: '#1F3864', display: 'flex', flexDirection: 'column', boxShadow: '2px 0 8px rgba(0,0,0,0.2)' },
  logo: { padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon: { fontSize: '24px' },
  logoText: { color: 'white', fontWeight: 'bold', fontSize: '18px' },
  logoPeru: { color: '#60a5fa', fontWeight: 'bold', fontSize: '18px' },
  menuItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '15px' },
  menuItemActive: { backgroundColor: '#2E75B6', color: 'white', borderLeft: '4px solid #60a5fa' },
  menuIcon: { fontSize: '18px' },
  sidebarFooter: { marginTop: 'auto', padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' },
  footerText: { color: 'rgba(255,255,255,0.4)', fontSize: '11px', margin: '2px 0' },
  content: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  topbar: { backgroundColor: 'white', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.08)' },
  topbarTitle: { margin: 0, fontSize: '20px', color: '#1F3864' },
  topbarBadge: { backgroundColor: '#EBF3FB', color: '#2E75B6', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' },
  pageContent: { flex: 1, padding: '28px', overflowY: 'auto' },
};

export default App;