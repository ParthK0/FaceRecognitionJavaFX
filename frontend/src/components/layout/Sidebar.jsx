import React from 'react';
import {
  ScanFace,
  LayoutDashboard,
  Camera,
  Users,
  FileText,
  X,
  Database
} from 'lucide-react';

export default function Sidebar({ activeTab, onSelectTab, isMobileOpen, onCloseMobile, vectorEngine }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'camera', label: 'Live AI Camera', icon: Camera, badge: 'LIVE' },
    { id: 'students', label: 'Student Roster', icon: Users },
    { id: 'reports', label: 'Attendance Reports', icon: FileText },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'sidebar-mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <ScanFace size={24} />
          </div>
          <div className="brand-info">
            <h2>AetherFace<span>.ai</span></h2>
            <p>Biometrics 2.0</p>
          </div>
          {isMobileOpen && (
            <button
              className="btn-close-sidebar"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="nav-menu" role="tablist" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${item.id}`}
                tabIndex={isActive ? 0 : -1}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge && <span className="badge-live">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="system-status">
          <div className="pulse-dot" aria-hidden="true" />
          <div>
            <div className="status-label">
              <Database size={12} style={{ display: 'inline', marginRight: 4 }} />
              Vector Engine
            </div>
            <div className="status-val">{vectorEngine || 'PostgreSQL pgvector (HNSW)'}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
