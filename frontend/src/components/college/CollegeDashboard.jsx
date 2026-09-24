import React from 'react';
import {
  Users,
  CheckCircle2,
  TrendingUp,
  Building,
  GraduationCap,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  UserPlus,
  FileSpreadsheet,
  Camera
} from 'lucide-react';

export default function CollegeDashboard({
  dashboardData,
  onNavigateTab,
  onOpenAddStudent,
  onOpenBulkImport,
  onLaunchKiosk
}) {
  if (!dashboardData) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#94a3b8' }}>
        <p>Loading institutional metrics...</p>
      </div>
    );
  }

  const {
    collegeName,
    collegeCode,
    subscriptionPlan,
    totalStudents = 0,
    totalFaculty = 0,
    totalDepartments = 0,
    attendanceToday = 0,
    attendanceRateToday = 0,
    weeklyGrowthRate = 4.8,
    lowAttendanceAlertCount = 0,
    trendDays = [],
    departmentBreakdown = [],
    recentLogs = []
  } = dashboardData;

  const maxTrendCount = Math.max(...trendDays.map((d) => d.count || 0), 10);

  return (
    <div>
      {/* Top Welcome Banner & Quick Action Buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            {collegeName}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '4px 0 0 0' }}>
            Biometric Telemetry & Attendance Overview • Enterprise pgvector Index Active
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            className="college-btn-action"
            onClick={onOpenAddStudent}
            style={{ background: 'rgba(0, 212, 255, 0.12)', color: '#00d4ff', borderColor: 'rgba(0, 212, 255, 0.3)' }}
          >
            <UserPlus size={16} />
            <span>Enroll Student</span>
          </button>

          <button className="college-btn-action" onClick={onOpenBulkImport}>
            <FileSpreadsheet size={16} />
            <span>Bulk CSV Import</span>
          </button>

          <button className="college-btn-action college-btn-primary" onClick={onLaunchKiosk}>
            <Camera size={16} />
            <span>Launch Live Kiosk</span>
          </button>
        </div>
      </div>

      {/* 6 Core KPI Metrics */}
      <div className="college-kpi-grid">
        {/* KPI 1: Total Enrolled */}
        <div className="college-kpi-card">
          <div className="college-kpi-header">
            <span className="college-kpi-title">Total Enrolled Students</span>
            <div className="college-kpi-icon" style={{ color: '#00d4ff', background: 'rgba(0, 212, 255, 0.1)' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="college-kpi-value">{totalStudents}</div>
          <div className="college-kpi-subtext">
            <span>Quota: {dashboardData.maxStudents || 1000}</span>
            <span style={{ marginLeft: 'auto', color: '#38bdf8' }}>
              {Math.min(100, Math.round((totalStudents / (dashboardData.maxStudents || 1000)) * 100))}% Used
            </span>
          </div>
        </div>

        {/* KPI 2: Today's Attendance */}
        <div className="college-kpi-card">
          <div className="college-kpi-header">
            <span className="college-kpi-title">Today's Attendance</span>
            <div className="college-kpi-icon" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="college-kpi-value">{attendanceRateToday}%</div>
          <div className="college-kpi-subtext">
            <span className="college-kpi-trend-positive">
              {attendanceToday} verified present
            </span>
          </div>
        </div>

        {/* KPI 3: Weekly Trend */}
        <div className="college-kpi-card">
          <div className="college-kpi-header">
            <span className="college-kpi-title">Weekly Attendance Trend</span>
            <div className="college-kpi-icon" style={{ color: '#a855f7', background: 'rgba(168, 85, 247, 0.1)' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="college-kpi-value">+{weeklyGrowthRate}%</div>
          <div className="college-kpi-subtext">
            <span className="college-kpi-trend-positive">vs. previous 7-day cycle</span>
          </div>
        </div>

        {/* KPI 4: Academic Departments */}
        <div className="college-kpi-card" onClick={() => onNavigateTab('departments')} style={{ cursor: 'pointer' }}>
          <div className="college-kpi-header">
            <span className="college-kpi-title">Academic Departments</span>
            <div className="college-kpi-icon" style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>
              <Building size={18} />
            </div>
          </div>
          <div className="college-kpi-value">{totalDepartments}</div>
          <div className="college-kpi-subtext">
            <span>CSE, AI, ECE & More</span>
            <ArrowUpRight size={14} style={{ marginLeft: 'auto' }} />
          </div>
        </div>

        {/* KPI 5: Faculty Staff */}
        <div className="college-kpi-card" onClick={() => onNavigateTab('faculty')} style={{ cursor: 'pointer' }}>
          <div className="college-kpi-header">
            <span className="college-kpi-title">Active Faculty</span>
            <div className="college-kpi-icon" style={{ color: '#ec4899', background: 'rgba(236, 72, 153, 0.1)' }}>
              <GraduationCap size={18} />
            </div>
          </div>
          <div className="college-kpi-value">{totalFaculty}</div>
          <div className="college-kpi-subtext">
            <span>Professors & Instructors</span>
            <ArrowUpRight size={14} style={{ marginLeft: 'auto' }} />
          </div>
        </div>

        {/* KPI 6: Low Attendance Risk */}
        <div className="college-kpi-card">
          <div className="college-kpi-header">
            <span className="college-kpi-title">Low Attendance Alerts</span>
            <div className="college-kpi-icon" style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' }}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="college-kpi-value">{lowAttendanceAlertCount}</div>
          <div className="college-kpi-subtext">
            <span className="college-kpi-trend-alert">&lt; 75% attendance threshold</span>
          </div>
        </div>
      </div>

      {/* Two Column Section: Trend Chart & Department Breakdown */}
      <div className="college-grid-two-col">
        {/* Left Column: 7-Day Attendance Chart */}
        <div className="college-panel-card">
          <div className="college-panel-header">
            <h3>
              <TrendingUp size={18} color="#00d4ff" />
              <span>7-Day Biometric Attendance Trend</span>
            </h3>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Real-time Daily Audits</span>
          </div>

          <div className="trend-bars-container">
            {trendDays.map((day, idx) => {
              const heightPercent = Math.max(12, Math.round((day.count / maxTrendCount) * 100));
              return (
                <div key={idx} className="trend-bar-column">
                  <div className="trend-bar-count">{day.count}</div>
                  <div
                    className="trend-bar-fill"
                    style={{ height: `${heightPercent}%` }}
                    title={`${day.date}: ${day.count} check-ins`}
                  />
                  <div className="trend-bar-label">{day.dayName}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Department Breakdown */}
        <div className="college-panel-card">
          <div className="college-panel-header">
            <h3>
              <Building size={18} color="#818cf8" />
              <span>Department Attendance</span>
            </h3>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Today's Distribution</span>
          </div>

          <div>
            {departmentBreakdown.map((item, idx) => {
              const totalDept = departmentBreakdown.reduce((sum, d) => sum + (d.count || 0), 0);
              const pct = totalDept > 0 ? Math.round((item.count / totalDept) * 100) : 25;
              return (
                <div key={idx} className="dept-progress-item">
                  <div className="dept-progress-info">
                    <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{item.department}</span>
                    <span style={{ color: '#00d4ff', fontFamily: 'monospace' }}>
                      {item.count} check-ins ({pct}%)
                    </span>
                  </div>
                  <div className="dept-progress-bar-bg">
                    <div className="dept-progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Biometric Attendance Feed */}
      <div className="college-panel-card">
        <div className="college-panel-header">
          <h3>
            <Clock size={18} color="#10b981" />
            <span>Recent Face-Recognition Check-Ins</span>
          </h3>
          <span style={{ fontSize: '0.78rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            Live Audit Stream Active
          </span>
        </div>

        <div className="live-logs-scroll">
          {recentLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
              No check-ins recorded yet today. Launch the live kiosk to stream attendance.
            </div>
          ) : (
            recentLogs.map((log) => (
              <div key={log.id} className="live-log-item">
                <div className="live-log-user">
                  <div className="live-log-avatar">
                    {log.studentName ? log.studentName.charAt(0) : 'S'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.88rem' }}>
                      {log.studentName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Roll No: {log.rollNo} • Course: {log.course}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.82rem', color: '#00d4ff', fontFamily: 'monospace' }}>
                    {log.time}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end' }}>
                    <ShieldCheck size={12} />
                    <span>Cosine: {log.confidence ? Math.round(log.confidence * 100) : 94}%</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
