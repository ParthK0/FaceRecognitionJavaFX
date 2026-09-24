import React, { useState, useMemo } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Clock,
  ShieldCheck,
  Search
} from 'lucide-react';
import EmptyState from '../common/EmptyState';

export default function ReportsView({ attendanceLogs = [], onExportCsv, isExporting }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = useMemo(() => {
    return attendanceLogs.filter((log) => {
      const name = (log.studentName || '').toLowerCase();
      const roll = (log.rollNo || '').toLowerCase();
      const course = (log.course || '').toLowerCase();
      const term = searchTerm.toLowerCase();
      return name.includes(term) || roll.includes(term) || course.includes(term);
    });
  }, [attendanceLogs, searchTerm]);

  return (
    <div id="panel-reports" role="tabpanel" aria-labelledby="tab-reports" className="tab-pane">
      <div className="glass-panel">
        <div className="panel-header table-actions-header">
          <div className="search-box-wrapper">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search audit records by student, roll number, or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              aria-label="Filter attendance audit records"
            />
          </div>

          <button
            className="btn btn-secondary"
            onClick={onExportCsv}
            disabled={isExporting}
            aria-label="Export filtered attendance audit ledger"
          >
            <Download size={16} />
            <span>{isExporting ? 'Generating CSV...' : 'Download CSV Audit'}</span>
          </button>
        </div>

        <div className="table-responsive">
          {filteredLogs.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Log ID</th>
                  <th scope="col">Student Name</th>
                  <th scope="col">Roll Number</th>
                  <th scope="col">Course</th>
                  <th scope="col">Date</th>
                  <th scope="col">Timestamp</th>
                  <th scope="col">Verification Index</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((r, idx) => (
                  <tr key={r.id || idx}>
                    <td><span className="row-id">#{r.id || (idx + 1)}</span></td>
                    <td><strong>{r.studentName}</strong></td>
                    <td><code>{r.rollNo || 'N/A'}</code></td>
                    <td>{r.course || 'General'}</td>
                    <td>
                      <span className="icon-text">
                        <Calendar size={13} />
                        {r.date || 'Today'}
                      </span>
                    </td>
                    <td>
                      <span className="icon-text">
                        <Clock size={13} />
                        {r.time}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-info">
                        <ShieldCheck size={12} /> HNSW Cosine
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success">{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              icon={FileText}
              title={searchTerm ? 'No Matching Records' : 'Audit Ledger is Empty'}
              description={
                searchTerm
                  ? 'No attendance records match your search filter.'
                  : 'Verified attendance entries marked via the camera kiosk will automatically record here.'
              }
              actionText={searchTerm ? 'Clear Search' : null}
              onAction={searchTerm ? () => setSearchTerm('') : null}
            />
          )}
        </div>
      </div>
    </div>
  );
}
