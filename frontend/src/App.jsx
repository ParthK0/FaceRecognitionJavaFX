import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardView from './components/dashboard/DashboardView';
import CameraView from './components/camera/CameraView';
import StudentsView from './components/students/StudentsView';
import ReportsView from './components/reports/ReportsView';
import LandingView from './components/landing/LandingView';
import RegisterStudentModal from './components/modals/RegisterStudentModal';
import RegisterCollegeModal from './components/modals/RegisterCollegeModal';
import StudentPortalModal from './components/modals/StudentPortalModal';
import PortalSelectorModal from './components/modals/PortalSelectorModal';
import AuthModal from './components/modals/AuthModal';
import StudentDashboard from './components/student/StudentDashboard';
import CollegePortal from './components/college/CollegePortal';
import { api, createWebSocketClient } from './services/api';

function MainApp() {
  const toast = useToast();
  const { isAuthenticated, openAuth } = useAuth();

  // Primary Platform Mode: 'landing' | 'app' | 'student-portal' | 'college-portal'
  const [viewMode, setViewMode] = useState('landing');

  // Navigation & Workspace State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isRegisterCollegeOpen, setIsRegisterCollegeOpen] = useState(false);
  const [isStudentPortalOpen, setIsStudentPortalOpen] = useState(false);
  const [isPortalSelectorOpen, setIsPortalSelectorOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  // Core Platform Data State
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEmbeddings: 0,
    attendanceToday: 0,
    vectorIndexEngine: 'PostgreSQL pgvector (HNSW)',
  });
  const [students, setStudents] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);

  // Fetch Dashboard & Entity Data
  const fetchData = useCallback(async () => {
    try {
      const [statsData, studentsData, attendanceData] = await Promise.allSettled([
        api.stats.get(),
        api.students.getAll(),
        api.attendance.getRecent(),
      ]);

      if (statsData.status === 'fulfilled') {
        setStats((prev) => ({ ...prev, ...statsData.value }));
        setIsOnline(true);
      } else {
        setIsOnline(false);
      }

      if (studentsData.status === 'fulfilled') {
        setStudents(studentsData.value || []);
      }

      if (attendanceData.status === 'fulfilled') {
        setAttendanceLogs(attendanceData.value || []);
      }
    } catch {
      setIsOnline(false);
    }
  }, []);

  // Initial Load & Lifecycle
  useEffect(() => {
    fetchData();

    // Setup STOMP WebSocket Connection for real-time live attendance streaming
    const stompClient = createWebSocketClient(
      // On new attendance event broadcast
      (newEvent) => {
        setAttendanceLogs((prev) => [newEvent, ...prev]);
        setStats((prev) => ({
          ...prev,
          attendanceToday: (prev.attendanceToday || 0) + 1,
        }));
        toast.info(
          `Face verified: ${newEvent.studentName} (${newEvent.course || 'General'})`,
          'Live Attendance Event'
        );
      },
      // On WebSocket status change
      (connected) => {
        setIsOnline(connected);
      }
    );

    try {
      stompClient.activate();
    } catch {
      // Fallback gracefully
    }

    // Low-frequency heartbeat refresh (pauses when browser tab is inactive to prevent polling storms)
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchData();
      }
    }, 30000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      try {
        stompClient.deactivate();
      } catch {
        // cleanup
      }
    };
  }, [fetchData, toast]);

  // Protected Export CSV Handler
  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await api.attendance.downloadCsv();
      toast.success('Attendance audit report downloaded successfully!', 'Export Complete');
    } catch (err) {
      if (!isAuthenticated) {
        toast.warning('Authentication is required to export reports. Please sign in.', 'Access Required');
        openAuth('login');
      } else {
        toast.error(err.message, 'Export Failed');
      }
    } finally {
      setIsExporting(false);
    }
  };

  // Protected Register Student Handler
  const handleOpenRegisterStudent = () => {
    if (!isAuthenticated) {
      toast.warning('Operator sign-in is required to register new student biometrics.', 'Authentication Required');
      openAuth('login');
      return;
    }
    setIsRegisterModalOpen(true);
  };

  return (
    <>
      {/* VIEW MODE 1: Public SaaS Landing Page */}
      {viewMode === 'landing' ? (
        <LandingView
          onLaunchApp={() => setViewMode('app')}
          onOpenRegisterCollege={() => setIsRegisterCollegeOpen(true)}
          onOpenStudentPortal={() => setViewMode('student-portal')}
          onOpenCollegePortal={() => setViewMode('college-portal')}
          onOpenPortalSelector={() => setIsPortalSelectorOpen(true)}
          onOpenAuth={openAuth}
        />
      ) : viewMode === 'student-portal' ? (
        /* VIEW MODE 2: Student Self-Service Workspace */
        <StudentDashboard
          onNavigateHome={() => setViewMode('landing')}
          onNavigateApp={() => setViewMode('app')}
        />
      ) : viewMode === 'college-portal' ? (
        /* VIEW MODE 3: College Multi-Tenant Administration Portal */
        <CollegePortal
          onNavigateHome={() => setViewMode('landing')}
          onNavigateApp={() => setViewMode('app')}
          onOpenRegisterCollege={() => setIsRegisterCollegeOpen(true)}
        />
      ) : (
        /* VIEW MODE 4: Live Kiosk & Operating Workspace */
        <div className="app-container">
          {/* Sidebar Navigation Drawer */}
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            isMobileOpen={isMobileNavOpen}
            onCloseMobile={() => setIsMobileNavOpen(false)}
            vectorEngine={stats.vectorIndexEngine}
            onNavigateHome={() => setViewMode('landing')}
            onOpenPortalSelector={() => setIsPortalSelectorOpen(true)}
            onOpenStudentPortal={() => setViewMode('student-portal')}
            onOpenCollegePortal={() => setViewMode('college-portal')}
          />

          {/* Main Content Workspace */}
          <main className="main-content" id="main-content">
            <Header
              activeTab={activeTab}
              onOpenMobileMenu={() => setIsMobileNavOpen(true)}
              onOpenRegisterStudent={handleOpenRegisterStudent}
              onExportCsv={handleExportCsv}
              isOnline={isOnline}
              isExporting={isExporting}
              onNavigateHome={() => setViewMode('landing')}
            />

            {/* Persistent Reconnection Banner when Disconnected */}
            {!isOnline && (
              <div className="reconnection-banner" role="alert" aria-live="assertive">
                <AlertTriangle size={15} />
                <span>Disconnected from AetherFace Cloud API — Automated reconnection active.</span>
              </div>
            )}

            <div className="content-body">
              {activeTab === 'dashboard' && (
                <DashboardView
                  stats={stats}
                  attendanceLogs={attendanceLogs}
                  onNavigateCamera={() => setActiveTab('camera')}
                />
              )}

              {activeTab === 'camera' && (
                <CameraView
                  recentMatches={attendanceLogs}
                  onMatchRecorded={() => {
                    fetchData();
                  }}
                />
              )}

              {activeTab === 'students' && (
                <StudentsView
                  students={students}
                  onOpenRegisterStudent={handleOpenRegisterStudent}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  attendanceLogs={attendanceLogs}
                  onExportCsv={handleExportCsv}
                  isExporting={isExporting}
                />
              )}
            </div>
          </main>
        </div>
      )}

      {/* Global Modals Accessible from both Landing and App modes */}
      <RegisterStudentModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onStudentRegistered={fetchData}
      />

      <RegisterCollegeModal
        isOpen={isRegisterCollegeOpen}
        onClose={() => setIsRegisterCollegeOpen(false)}
        onLaunchWorkspace={() => setViewMode('college-portal')}
      />

      <StudentPortalModal
        isOpen={isStudentPortalOpen}
        onClose={() => setIsStudentPortalOpen(false)}
      />

      <PortalSelectorModal
        isOpen={isPortalSelectorOpen}
        onClose={() => setIsPortalSelectorOpen(false)}
        onSelectCollegeAdmin={() => setViewMode('college-portal')}
        onOpenRegisterCollege={() => setIsRegisterCollegeOpen(true)}
        onOpenStudentPortal={() => setViewMode('student-portal')}
        onOpenAuth={openAuth}
      />

      <AuthModal />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
