import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import AttendanceGauge from './AttendanceGauge';
import StreakCounter from './StreakCounter';
import CalendarHeatmap from './CalendarHeatmap';
import AttendanceHistoryTable from './AttendanceHistoryTable';
import LeaveRequestPanel from './LeaveRequestPanel';
import StudentProfileCard from './StudentProfileCard';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import './student.css';

/**
 * StudentDashboard: Complete self-service portal workspace for students.
 * Supports public profile lookup by roll number, attendance history filtering,
 * calendar heatmaps, leave request filing, and biometric camera verification.
 */
export default function StudentDashboard({ onNavigateHome, onNavigateApp }) {
  const { toggleTheme, isDark } = useTheme();
  const [rollInput, setRollInput] = useState('');
  const [activeRoll, setActiveRoll] = useState(() => localStorage.getItem('aetherface_student_roll') || '');
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'leaves' | 'profile'
  
  // Table pagination & date filters
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch full student portal data
  const loadStudentData = useCallback(async (roll) => {
    if (!roll || !roll.trim()) return;
    setIsLoading(true);
    setErrorMessage('');

    try {
      // 1. Fetch Student Profile
      const studentProfile = await api.portal.lookupStudent(roll.trim());
      setProfile(studentProfile);
      localStorage.setItem('aetherface_student_roll', roll.trim());

      const sId = studentProfile.studentId;

      // 2. Fetch Summary, Heatmap, History & Leaves in parallel
      const [sumRes, heatRes, histRes, leaveRes] = await Promise.allSettled([
        api.portal.getAttendanceSummary(sId),
        api.portal.getHeatmapData(sId),
        api.portal.getAttendanceHistory(sId, { startDate, endDate, page, size: 15 }),
        api.portal.getLeaveRequests(sId)
      ]);

      if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
      if (heatRes.status === 'fulfilled') setHeatmapData(heatRes.value || []);
      if (histRes.status === 'fulfilled' && histRes.value) {
        setHistoryRecords(histRes.value.content || []);
        setTotalPages(histRes.value.totalPages || 1);
        setTotalElements(histRes.value.totalElements || 0);
      }
      if (leaveRes.status === 'fulfilled') setLeaveRequests(leaveRes.value || []);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to find student with that Roll Number.');
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, page]);

  // Initial load if roll exists in state
  useEffect(() => {
    if (activeRoll) {
      loadStudentData(activeRoll);
    }
  }, [activeRoll, loadStudentData]);

  // Handle Lookup form submit
  const handleLookup = (e) => {
    e?.preventDefault();
    if (rollInput.trim()) {
      setActiveRoll(rollInput.trim());
      setPage(0);
    }
  };

  const handleQuickChip = (roll) => {
    setRollInput(roll);
    setActiveRoll(roll);
    setPage(0);
  };

  const handleSignOutStudent = () => {
    localStorage.removeItem('aetherface_student_roll');
    setActiveRoll('');
    setProfile(null);
    setSummary(null);
    setHistoryRecords([]);
    setLeaveRequests([]);
    setHeatmapData([]);
  };

  const handleDateChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
    setPage(0);
  };

  const handleSubmitLeave = async (leaveData) => {
    if (!profile?.studentId) return;
    setIsSubmittingLeave(true);
    try {
      const created = await api.portal.submitLeaveRequest(profile.studentId, leaveData);
      setLeaveRequests(prev => [created, ...prev]);
    } finally {
      setIsSubmittingLeave(false);
    }
  };

  return (
    <div className="student-portal-workspace">
      {/* Top Header */}
      <header className="student-portal-header">
        <div className="portal-nav-left">
          <div className="portal-nav-brand">
            <div className="portal-brand-logo">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="portal-brand-title">AetherFace<span style={{ color: 'var(--accent-cyan)' }}>.ai</span></span>
            <span className="portal-role-tag">Student Self-Service</span>
          </div>
        </div>

        <div className="portal-nav-right">
          {profile && (
            <button className="portal-btn-secondary btn-sm" onClick={handleSignOutStudent}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Switch Roll
            </button>
          )}

          <button
            className="portal-btn-secondary btn-sm"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle visual theme"
          >
            {isDark ? <Sun size={14} color="#f59e0b" /> : <Moon size={14} color="#0284c7" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <button className="portal-btn-secondary btn-sm" onClick={onNavigateHome}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Back to Home
          </button>

          <button className="portal-btn-primary btn-sm" onClick={onNavigateApp}>
            Faculty Console
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="student-portal-body">
        {/* State 1: No Student Selected (Lookup Screen) */}
        {!profile && !isLoading && (
          <div className="portal-glass-card portal-lookup-hero">
            <div className="lookup-hero-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            
            <h1 className="lookup-hero-title">Student Attendance Portal</h1>
            <p className="lookup-hero-desc">
              Enter your University Roll Number or Admission ID to view real-time biometric attendance metrics, streak records, and file leave requests.
            </p>

            {errorMessage && (
              <div className="portal-alert alert-error" style={{ width: '100%', maxWidth: '460px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLookup} className="portal-lookup-form">
              <input
                type="text"
                placeholder="e.g. CS2024-001 or roll number"
                className="portal-input"
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="portal-btn-primary">
                Search
              </button>
            </form>

            <div className="quick-demo-chips">
              <span className="demo-chip-label">Quick Demo Access:</span>
              <button type="button" className="demo-chip" onClick={() => handleQuickChip('CS2024-001')}>
                CS2024-001
              </button>
              <button type="button" className="demo-chip" onClick={() => handleQuickChip('CS2024-002')}>
                CS2024-002
              </button>
              <button type="button" className="demo-chip" onClick={() => handleQuickChip('AI2024-001')}>
                AI2024-001
              </button>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="portal-loading-shimmer" style={{ padding: '3rem 0' }}>
            <div className="shimmer-row" style={{ height: '90px' }}></div>
            <div className="shimmer-row" style={{ height: '140px' }}></div>
            <div className="shimmer-row" style={{ height: '240px' }}></div>
          </div>
        )}

        {/* State 2: Student Loaded (Full Portal Workspace) */}
        {profile && !isLoading && (
          <>
            {/* Student Banner */}
            <div className="student-banner-card">
              <div className="banner-backdrop-accent"></div>
              
              <div className="banner-student-meta">
                <div className="banner-avatar">
                  {profile.fullName?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'ST'}
                </div>
                <div>
                  <h2 className="banner-name">{profile.fullName}</h2>
                  <div className="banner-tags">
                    <span className="banner-tag">Roll: {profile.rollNumber}</span>
                    <span className="banner-tag">{profile.courseName}</span>
                    <span className="banner-tag">Semester {profile.semester || 1}</span>
                    <span className="banner-tag">{profile.academicYear}</span>
                  </div>
                </div>
              </div>

              <div className="banner-controls">
                <span className={`portal-badge ${profile.biometricEnrolled ? 'badge-present' : 'badge-late'}`}>
                  {profile.biometricEnrolled ? 'ArcFace 512-D Active' : 'Biometrics Pending'}
                </span>
              </div>
            </div>

            {/* High Impact Stat Cards Grid */}
            <div className="student-metrics-grid">
              {/* Stat Card 1: Gauge */}
              <div className="portal-glass-card">
                <AttendanceGauge percentage={profile.attendancePercentage || 0} />
              </div>

              {/* Stat Card 2: Streak Counter */}
              <div className="portal-glass-card">
                <StreakCounter
                  currentStreak={profile.currentStreak || 0}
                  longestStreak={profile.longestStreak || 0}
                />
              </div>

              {/* Stat Card 3: Academic Counts Breakdown */}
              <div className="portal-glass-card simple-stat-card">
                <div>
                  <div className="simple-stat-header">
                    <span className="stat-label">Total Verified Sessions</span>
                    <div className="stat-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                  </div>
                  <div className="simple-stat-value">
                    {summary?.totalDays || totalElements || 0}
                  </div>
                </div>

                <div className="simple-stat-breakdown">
                  <span>Present: <strong style={{ color: 'var(--accent-emerald)' }}>{summary?.presentDays || 0}</strong></span>
                  <span>Late: <strong style={{ color: 'var(--accent-amber)' }}>{summary?.lateDays || 0}</strong></span>
                  <span>Absent: <strong style={{ color: 'var(--accent-rose)' }}>{summary?.absentDays || 0}</strong></span>
                  <span>Excused: <strong style={{ color: '#a78bfa' }}>{summary?.excusedDays || 0}</strong></span>
                </div>
              </div>
            </div>

            {/* Portal Tab Navigation */}
            <nav className="portal-tabs-nav">
              <button
                className={`portal-tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
                onClick={() => setActiveTab('attendance')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Attendance Log & Heatmap
              </button>

              <button
                className={`portal-tab-btn ${activeTab === 'leaves' ? 'active' : ''}`}
                onClick={() => setActiveTab('leaves')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                Leave of Absence ({leaveRequests.length})
              </button>

              <button
                className={`portal-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Biometric ID & Profile
              </button>
            </nav>

            {/* Tab 1: Attendance Log & Heatmap */}
            {activeTab === 'attendance' && (
              <>
                <CalendarHeatmap data={heatmapData} year={new Date().getFullYear()} />
                
                <AttendanceHistoryTable
                  records={historyRecords}
                  page={page}
                  totalPages={totalPages}
                  totalElements={totalElements}
                  isLoading={isLoading}
                  startDate={startDate}
                  endDate={endDate}
                  onDateChange={handleDateChange}
                  onPageChange={setPage}
                  studentName={profile.fullName}
                  rollNumber={profile.rollNumber}
                />
              </>
            )}

            {/* Tab 2: Leave Requests */}
            {activeTab === 'leaves' && (
              <LeaveRequestPanel
                studentId={profile.studentId}
                leaveRequests={leaveRequests}
                onSubmitLeave={handleSubmitLeave}
                isSubmitting={isSubmittingLeave}
              />
            )}

            {/* Tab 3: Biometric ID & Profile */}
            {activeTab === 'profile' && (
              <StudentProfileCard
                profile={profile}
                onReEnrollBiometrics={async (vectors) => {
                  // Re-enroll with vectors
                  await api.portal.selfEnroll({
                    fullName: profile.fullName,
                    rollNumber: profile.rollNumber,
                    admissionNumber: profile.admissionNumber,
                    email: profile.email,
                    phone: profile.phone,
                    vectors: vectors
                  });
                  // Reload profile
                  loadStudentData(profile.rollNumber);
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
