import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  LayoutDashboard,
  Users,
  Building,
  GraduationCap,
  BarChart3,
  Settings,
  LogOut,
  Camera,
  Home,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import CollegeLogin from './CollegeLogin';
import CollegeDashboard from './CollegeDashboard';
import StudentManagement from './StudentManagement';
import DepartmentManagement from './DepartmentManagement';
import FacultyManagement from './FacultyManagement';
import AttendanceAnalytics from './AttendanceAnalytics';
import CollegeSettings from './CollegeSettings';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import './CollegePortal.css';

export default function CollegePortal({ onNavigateHome, onNavigateApp, onOpenRegisterCollege }) {
  const toast = useToast();
  const { toggleTheme, isDark } = useTheme();

  // Authentication State
  const [activeCollege, setActiveCollege] = useState(() => {
    try {
      const saved = localStorage.getItem('aetherface_active_college');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch Dashboard Telemetry
  const fetchDashboard = useCallback(async () => {
    if (!activeCollege?.collegeId) return;
    try {
      const data = await api.college.getDashboard(activeCollege.collegeId);
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    }
  }, [activeCollege?.collegeId]);

  useEffect(() => {
    if (activeCollege?.collegeId) {
      fetchDashboard();
      const interval = setInterval(() => {
        if (!document.hidden) fetchDashboard();
      }, 20000);
      return () => clearInterval(interval);
    }
  }, [activeCollege, fetchDashboard]);

  const handleLoginSuccess = (loginResp) => {
    const collegeInfo = {
      collegeId: loginResp.collegeId,
      collegeName: loginResp.collegeName,
      collegeCode: loginResp.collegeCode,
      adminName: loginResp.adminName,
      email: loginResp.email,
    };
    if (loginResp.token) {
      localStorage.setItem('aetherface_token', loginResp.token);
    }
    setActiveCollege(collegeInfo);
    localStorage.setItem('aetherface_active_college', JSON.stringify(collegeInfo));
  };

  const handleLogout = () => {
    setActiveCollege(null);
    localStorage.removeItem('aetherface_active_college');
    localStorage.removeItem('aetherface_token');
    toast.info('Signed out of institution administration console.', 'Signed Out');
  };

  return (
    <div className="college-portal-root">
      {/* Top Institutional Header */}
      <header className="college-nav-header">
        <div className="college-brand-container">
          <div className="college-badge-icon">
            <Building2 size={22} />
          </div>
          <div className="college-brand-info">
            <h2>
              <span>{activeCollege ? activeCollege.collegeName : 'Campus Administration'}</span>
              {activeCollege && <span className="college-code-tag">{activeCollege.collegeCode}</span>}
            </h2>
            <p>AetherFace Enterprise • Multi-Tenant Biometric Platform</p>
          </div>
        </div>

        {activeCollege && (
          <nav className="college-nav-tabs">
            <button
              className={`college-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </button>

            <button
              className={`college-tab-btn ${activeTab === 'students' ? 'active' : ''}`}
              onClick={() => setActiveTab('students')}
            >
              <Users size={16} />
              <span>Students</span>
            </button>

            <button
              className={`college-tab-btn ${activeTab === 'departments' ? 'active' : ''}`}
              onClick={() => setActiveTab('departments')}
            >
              <Building size={16} />
              <span>Departments</span>
            </button>

            <button
              className={`college-tab-btn ${activeTab === 'faculty' ? 'active' : ''}`}
              onClick={() => setActiveTab('faculty')}
            >
              <GraduationCap size={16} />
              <span>Faculty</span>
            </button>

            <button
              className={`college-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 size={16} />
              <span>Analytics</span>
            </button>

            <button
              className={`college-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
          </nav>
        )}

        <div className="college-nav-actions">
          <button
            className="college-btn-action"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle visual theme"
          >
            {isDark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#0284c7" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <button className="college-btn-action" onClick={onNavigateHome} title="Return to Portal Directory">
            <Home size={15} />
            <span>Home</span>
          </button>

          <button
            className="college-btn-action"
            onClick={onNavigateApp}
            title="Switch to Face Recognition Kiosk"
          >
            <Camera size={15} />
            <span>Live Kiosk</span>
          </button>

          {activeCollege && (
            <button
              className="college-btn-action"
              onClick={handleLogout}
              style={{ color: '#ef4444' }}
              title="Sign Out of Campus Portal"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <main className="college-body-content">
        {!activeCollege ? (
          <CollegeLogin
            onLoginSuccess={handleLoginSuccess}
            onOpenRegister={onOpenRegisterCollege}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <CollegeDashboard
                dashboardData={dashboardData}
                onNavigateTab={setActiveTab}
                onOpenAddStudent={() => setActiveTab('students')}
                onOpenBulkImport={() => setActiveTab('students')}
                onLaunchKiosk={onNavigateApp}
              />
            )}

            {activeTab === 'students' && (
              <StudentManagement
                collegeId={activeCollege.collegeId}
                onRefreshStats={fetchDashboard}
              />
            )}

            {activeTab === 'departments' && (
              <DepartmentManagement
                collegeId={activeCollege.collegeId}
                onRefreshStats={fetchDashboard}
              />
            )}

            {activeTab === 'faculty' && (
              <FacultyManagement
                collegeId={activeCollege.collegeId}
                onRefreshStats={fetchDashboard}
              />
            )}

            {activeTab === 'analytics' && (
              <AttendanceAnalytics
                collegeId={activeCollege.collegeId}
                dashboardData={dashboardData}
              />
            )}

            {activeTab === 'settings' && (
              <CollegeSettings
                collegeId={activeCollege.collegeId}
                dashboardData={dashboardData}
                onRefreshStats={fetchDashboard}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
