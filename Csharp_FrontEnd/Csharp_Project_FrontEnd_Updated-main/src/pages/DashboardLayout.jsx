import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} />
      {sidebarOpen && <div className="app-shell__scrim" onClick={() => setSidebarOpen(false)} />}
      <div className="app-shell__main">
        <Navbar onToggleSidebar={() => setSidebarOpen((o) => !o)} />
        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
