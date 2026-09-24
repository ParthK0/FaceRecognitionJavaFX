import React from 'react';
import {
  Menu,
  Download,
  UserPlus,
  LogIn,
  LogOut,
  User,
  Shield,
  Wifi,
  WifiOff,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Header({
  activeTab,
  onOpenMobileMenu,
  onOpenRegisterStudent,
  onExportCsv,
  isOnline,
  isExporting,
  onNavigateHome
}) {
  const { user, isAuthenticated, logout, openAuth } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  const titles = {
    dashboard: {
      title: 'Biometric Intelligence Overview',
      subtitle: 'Live analytics, vector index telemetry, and real-time attendance events'
    },
    camera: {
      title: 'Real-Time Neural Face Recognition',
      subtitle: 'High-throughput edge camera capture with sub-millisecond pgvector matching'
    },
    students: {
      title: 'Enrolled Student Directory',
      subtitle: 'Manage enrolled student biometric records and 512-D neural embeddings'
    },
    reports: {
      title: 'Attendance Audit Ledger',
      subtitle: 'Inspect and export cryptographically verified attendance logs'
    }
  };

  const current = titles[activeTab] || titles.dashboard;

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="btn-hamburger"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="header-title">
          <h1>{current.title}</h1>
          <p>{current.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Back to Homepage Button */}
        {onNavigateHome && (
          <button
            className="btn btn-secondary"
            onClick={onNavigateHome}
            title="Return to Public SaaS Landing Page"
            aria-label="Return to Public Homepage"
          >
            <span>Home</span>
          </button>
        )}

        {/* Theme Toggle Button */}
        <button
          className="btn btn-secondary"
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label="Toggle visual theme"
          style={{ padding: '8px 12px' }}
        >
          {isDark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#0284c7" />}
          <span style={{ fontSize: '12px' }}>{isDark ? 'Light' : 'Dark'}</span>
        </button>

        {/* Connection Status Badge */}
        <div className={`connection-pill ${isOnline ? 'online' : 'offline'}`} title={isOnline ? 'Connected to backend' : 'Backend is unreachable'}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Export CSV Button */}
        <button
          className="btn btn-secondary"
          onClick={onExportCsv}
          disabled={isExporting}
          aria-label="Export attendance records as CSV"
        >
          <Download size={16} />
          <span>{isExporting ? 'Exporting...' : 'Export CSV'}</span>
        </button>

        {/* Register Student Button */}
        <button
          className="btn btn-primary"
          onClick={onOpenRegisterStudent}
          aria-label="Register new student with biometric face vector"
        >
          <UserPlus size={16} />
          <span>Register Student</span>
        </button>

        {/* User Profile / Auth Area */}
        <div className="user-auth-area">
          {isAuthenticated ? (
            <div className="user-profile-badge">
              <div className="user-avatar" title={`Role: ${user.role}`}>
                <User size={16} />
              </div>
              <div className="user-details">
                <span className="user-name">{user.fullName || user.username}</span>
                <span className="user-role-badge">
                  <Shield size={10} style={{ display: 'inline', marginRight: 2 }} />
                  {user.role}
                </span>
              </div>
              <button
                className="btn-icon-logout"
                onClick={logout}
                title="Sign out of AetherFace"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              className="btn btn-auth-signin"
              onClick={() => openAuth('login')}
              aria-label="Sign in"
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
