import React, { useState } from 'react';

/**
 * AttendanceHistoryTable: Filterable, paginated table of biometric attendance records
 * for a specific student with date filtering, confidence score indicators, and print/export.
 */
export default function AttendanceHistoryTable({
  records = [],
  page = 0,
  totalPages = 1,
  totalElements = 0,
  isLoading = false,
  startDate = '',
  endDate = '',
  onDateChange,
  onPageChange,
  studentName = '',
  rollNumber = ''
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredRecords = records.filter(item => {
    if (statusFilter === 'ALL') return true;
    return (item.status || '').toUpperCase() === statusFilter;
  });

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PRESENT') {
      return (
        <span className="portal-badge badge-present">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Present
        </span>
      );
    }
    if (s === 'LATE') {
      return (
        <span className="portal-badge badge-late">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Late
        </span>
      );
    }
    if (s === 'ABSENT') {
      return (
        <span className="portal-badge badge-absent">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          Absent
        </span>
      );
    }
    return (
      <span className="portal-badge badge-excused">
        Excused
      </span>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="attendance-history-card">
      <div className="history-header">
        <div className="history-title-wrap">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-indigo)" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          <h4>Official Attendance Log</h4>
          <span className="history-count-tag">{totalElements} Total Entries</span>
        </div>

        <div className="history-actions">
          <button className="portal-btn-secondary btn-sm" onClick={handlePrint} title="Print Attendance Statement">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print Statement
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="history-toolbar">
        <div className="filter-group date-filters">
          <label className="filter-label">
            <span>From:</span>
            <input
              type="date"
              className="portal-input-date"
              value={startDate}
              onChange={(e) => onDateChange(e.target.value, endDate)}
            />
          </label>
          <label className="filter-label">
            <span>To:</span>
            <input
              type="date"
              className="portal-input-date"
              value={endDate}
              onChange={(e) => onDateChange(startDate, e.target.value)}
            />
          </label>
          {(startDate || endDate) && (
            <button
              className="filter-clear-btn"
              onClick={() => onDateChange('', '')}
              title="Clear date filters"
            >
              Clear
            </button>
          )}
        </div>

        <div className="filter-group status-filters">
          {['ALL', 'PRESENT', 'LATE', 'ABSENT', 'EXCUSED'].map(st => (
            <button
              key={st}
              className={`status-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="history-table-container">
        {isLoading ? (
          <div className="portal-loading-shimmer">
            <div className="shimmer-row"></div>
            <div className="shimmer-row"></div>
            <div className="shimmer-row"></div>
            <div className="shimmer-row"></div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="portal-empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p>No attendance records found matching this date or status filter.</p>
          </div>
        ) : (
          <table className="portal-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Course / Lecture</th>
                <th>Status</th>
                <th>Biometric Match</th>
                <th>Verification Engine</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((item, idx) => {
                const confPercent = item.confidence ? Math.round(item.confidence * 100) : 95;
                return (
                  <tr key={item.id || idx}>
                    <td className="cell-datetime">
                      <span className="date-text">{item.date || '—'}</span>
                      <span className="time-subtext">{item.time || '—'}</span>
                    </td>
                    <td className="cell-course">
                      <span className="course-name">{item.course || 'General Campus Session'}</span>
                      <span className="roll-subtext">{item.rollNo || rollNumber}</span>
                    </td>
                    <td>{getStatusBadge(item.status)}</td>
                    <td className="cell-confidence">
                      <div className="confidence-meter">
                        <div
                          className="confidence-fill"
                          style={{
                            width: `${confPercent}%`,
                            backgroundColor: confPercent >= 80 ? 'var(--accent-emerald)' : 'var(--accent-amber)'
                          }}
                        ></div>
                      </div>
                      <span className="confidence-label">{confPercent}% Match</span>
                    </td>
                    <td className="cell-engine">
                      <span className="engine-tag">ArcFace 512-D</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="history-pagination">
          <span className="pagination-info">
            Page {page + 1} of {totalPages}
          </span>
          <div className="pagination-buttons">
            <button
              className="pagination-btn"
              disabled={page <= 0 || isLoading}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </button>
            <button
              className="pagination-btn"
              disabled={page >= totalPages - 1 || isLoading}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
