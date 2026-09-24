import {
  ScanFace,
  LayoutDashboard,
  Camera,
  Users,
  FileText,
  X,
  Database,
  Globe,
  Users2,
  GraduationCap,
  Building2
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  onSelectTab,
  isMobileOpen,
  onCloseMobile,
  vectorEngine,
  onNavigateHome,
  onOpenPortalSelector,
  onOpenStudentPortal,
  onOpenCollegePortal
}) {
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
        <div
          className="brand"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            if (onNavigateHome) onNavigateHome();
            if (onCloseMobile) onCloseMobile();
          }}
          title="Return to Public Homepage"
        >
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
              onClick={(e) => {
                e.stopPropagation();
                onCloseMobile();
              }}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Back to Homepage Link */}
        <button
          className="btn-landing-secondary"
          style={{
            margin: '0 8px',
            padding: '8px 12px',
            fontSize: '12px',
            justifyContent: 'center',
            background: 'rgba(56, 189, 248, 0.08)',
            borderColor: 'rgba(56, 189, 248, 0.25)',
            color: 'var(--accent-cyan)'
          }}
          onClick={() => {
            if (onNavigateHome) onNavigateHome();
            if (onCloseMobile) onCloseMobile();
          }}
        >
          <Globe size={14} />
          <span>← Public Homepage</span>
        </button>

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

        {/* College Admin Portal Button */}
        {onOpenCollegePortal && (
          <button
            type="button"
            className="nav-item"
            style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}
            onClick={() => {
              onOpenCollegePortal();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            <Building2 size={17} style={{ color: 'var(--accent-cyan)' }} />
            <span>College Portal</span>
          </button>
        )}

        {/* Student Portal Button */}
        {onOpenStudentPortal && (
          <button
            type="button"
            className="nav-item"
            style={{ borderTop: onOpenCollegePortal ? 'none' : '1px solid rgba(255,255,255,0.06)', paddingTop: onOpenCollegePortal ? '4px' : '14px' }}
            onClick={() => {
              onOpenStudentPortal();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            <GraduationCap size={17} style={{ color: 'var(--accent-cyan)' }} />
            <span>Student Portal</span>
          </button>
        )}

        {/* Switch Portal Button */}
        {onOpenPortalSelector && (
          <button
            type="button"
            className="nav-item"
            style={{ borderTop: onOpenStudentPortal ? 'none' : '1px solid rgba(255,255,255,0.06)', paddingTop: onOpenStudentPortal ? '4px' : '14px' }}
            onClick={() => {
              onOpenPortalSelector();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            <Users2 size={17} style={{ color: 'var(--accent-cyan)' }} />
            <span>Switch Role Portal</span>
          </button>
        )}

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
