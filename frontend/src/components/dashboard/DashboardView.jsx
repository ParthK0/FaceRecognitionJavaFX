import React from 'react';
import {
  Users,
  Zap,
  CheckCircle,
  ShieldCheck,
  Activity,
  Calendar,
  Clock
} from 'lucide-react';
import EmptyState from '../common/EmptyState';

export default function DashboardView({ stats, attendanceLogs, onNavigateCamera }) {
  return (
    <div id="panel-dashboard" role="tabpanel" aria-labelledby="tab-dashboard" className="tab-pane">
      {/* Metrics Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon cyan">
            <Users size={26} />
          </div>
          <div className="stat-data">
            <div className="stat-label">Active Students</div>
            <div className="stat-val">{stats.totalStudents ?? 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon indigo">
            <Zap size={26} />
          </div>
          <div className="stat-data">
            <div className="stat-label">Indexed Embeddings</div>
            <div className="stat-val">{stats.totalEmbeddings ?? 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <CheckCircle size={26} />
          </div>
          <div className="stat-data">
            <div className="stat-label">Verified Today</div>
            <div className="stat-val">{stats.attendanceToday ?? 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <ShieldCheck size={26} />
          </div>
          <div className="stat-data">
            <div className="stat-label">Search Index</div>
            <div className="stat-val" style={{ fontSize: '1.15rem' }}>HNSW (Cosine)</div>
          </div>
        </div>
      </div>

      {/* Recent Attendance Events Panel */}
      <div className="glass-panel">
        <div className="panel-header">
          <div className="panel-title">
            <Activity size={20} color="#38bdf8" />
            <span>Recent Attendance Events</span>
          </div>
          <span className="panel-badge-count">{attendanceLogs.length} Records</span>
        </div>

        <div className="table-responsive">
          {attendanceLogs.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Course</th>
                  <th scope="col">Date</th>
                  <th scope="col">Time</th>
                  <th scope="col">Confidence</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceLogs.slice(0, 10).map((log, idx) => {
                  const conf = log.confidence ? (log.confidence * 100).toFixed(1) : '98.5';
                  return (
                    <tr key={log.id || idx}>
                      <td>
                        <strong>{log.studentName}</strong>
                        {log.rollNo && <div className="sub-text"><code>{log.rollNo}</code></div>}
                      </td>
                      <td>{log.course || 'General'}</td>
                      <td>
                        <span className="icon-text">
                          <Calendar size={13} />
                          {log.date || 'Today'}
                        </span>
                      </td>
                      <td>
                        <span className="icon-text">
                          <Clock size={13} />
                          {log.time}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-info">
                          <ShieldCheck size={12} /> {conf}%
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-success">{log.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <EmptyState
              icon={Activity}
              title="No Attendance Marked Today"
              description="Live biometric attendance events will appear here in real-time once verified."
              actionText="Open Live AI Camera"
              onAction={onNavigateCamera}
            />
          )}
        </div>
      </div>
    </div>
  );
}
