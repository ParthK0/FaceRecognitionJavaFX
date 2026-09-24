import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  UserPlus,
  FileSpreadsheet,
  Trash2,
  Filter,
  CheckCircle2,
  X,
  Upload,
  AlertCircle
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function StudentManagement({ collegeId, onRefreshStats }) {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Add Form state
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    admissionNo: '',
    email: '',
    phone: '',
    semester: 1,
    academicYear: '2025-2026',
  });

  // Bulk CSV state
  const [bulkCsvText, setBulkCsvText] = useState('');
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const fetchStudents = useCallback(async () => {
    if (!collegeId) return;
    setLoading(true);
    try {
      const resp = await api.college.getStudents(collegeId, {
        query: searchQuery,
        page,
        size: 12,
      });
      setStudents(resp.content || resp || []);
      setTotalPages(resp.totalPages || 1);
    } catch (err) {
      toast.error(err.message, 'Failed to Load Students');
    } finally {
      setLoading(false);
    }
  }, [collegeId, searchQuery, page, toast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.rollNo) {
      toast.warning('Please enter Student Name and Roll Number.', 'Required');
      return;
    }

    try {
      await api.college.addStudent(collegeId, newStudent);
      toast.success(`Student ${newStudent.name} (${newStudent.rollNo}) enrolled successfully!`, 'Enrolled');
      setIsAddModalOpen(false);
      setNewStudent({
        name: '',
        rollNo: '',
        admissionNo: '',
        email: '',
        phone: '',
        semester: 1,
        academicYear: '2025-2026',
      });
      fetchStudents();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Enrollment Failed');
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to remove ${studentName}?`)) return;
    try {
      await api.college.deleteStudent(collegeId, studentId);
      toast.success(`Student ${studentName} removed from roster.`, 'Removed');
      fetchStudents();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Delete');
    }
  };

  const handleProcessBulkCsv = async () => {
    if (!bulkCsvText.trim()) {
      toast.warning('Please paste or upload CSV lines.', 'Empty Data');
      return;
    }

    setBulkProcessing(true);
    try {
      const lines = bulkCsvText.trim().split('\n');
      const rows = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || (i === 0 && line.toLowerCase().includes('roll'))) continue; // skip empty or header
        const parts = line.split(',').map((p) => p.trim());
        if (parts.length >= 2) {
          rows.push({
            rollNumber: parts[0],
            fullName: parts[1],
            admissionNumber: parts[2] || `ADM-${parts[0]}`,
            email: parts[3] || `${parts[0]}@campus.edu`,
            phone: parts[4] || '',
          });
        }
      }

      if (rows.length === 0) {
        toast.warning('No valid rows found. Expected format: rollNumber, fullName, admissionNumber, email, phone', 'Format Error');
        setBulkProcessing(false);
        return;
      }

      const res = await api.college.bulkImportStudents(collegeId, rows);
      toast.success(`Import complete! ${res.successCount} students imported, ${res.failedCount} skipped.`, 'Import Complete');
      setIsBulkModalOpen(false);
      setBulkCsvText('');
      fetchStudents();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Bulk Import Failed');
    } finally {
      setBulkProcessing(false);
    }
  };

  return (
    <div>
      {/* Action Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Student Roster & Face Directory
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '4px 0 0 0' }}>
            Manage campus students, enroll biometrics, and review attendance records
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="college-btn-action" onClick={() => setIsBulkModalOpen(true)}>
            <FileSpreadsheet size={16} />
            <span>Bulk CSV Import</span>
          </button>

          <button
            className="college-btn-action college-btn-primary"
            onClick={() => setIsAddModalOpen(true)}
          >
            <UserPlus size={16} />
            <span>Add Single Student</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1.5rem',
          background: 'rgba(15, 23, 42, 0.6)',
          padding: '0.85rem 1.25rem',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
          />
          <input
            type="text"
            placeholder="Search by student name, roll number, or admission number..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '0.6rem 1rem 0.6rem 2.4rem',
              color: '#f8fafc',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          />
        </div>

        <button
          className="college-btn-action"
          onClick={() => {
            setSearchQuery('');
            setPage(0);
          }}
        >
          <span>Clear Filter</span>
        </button>
      </div>

      {/* Student Data Table */}
      <div className="college-panel-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="college-table-wrapper">
          <table className="college-data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll Number</th>
                <th>Admission No</th>
                <th>Course / Department</th>
                <th>Semester</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                    Loading students from pgvector database...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                    No students found matching your criteria. Use "Add Single Student" or "Bulk CSV Import".
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(168, 85, 247, 0.2))',
                            color: '#00d4ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                          }}
                        >
                          {student.name ? student.name.charAt(0) : 'S'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#f1f5f9' }}>{student.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{student.academicYear || '2025-2026'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="college-code-tag">{student.rollNo}</span>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: '#94a3b8' }}>{student.admissionNo}</td>
                    <td>{student.course || 'Computer Science'}</td>
                    <td>Sem {student.semester || 1}</td>
                    <td>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: 'rgba(16, 185, 129, 0.15)',
                          color: '#10b981',
                          fontWeight: 600,
                        }}
                      >
                        Enrolled
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteStudent(student.id, student.name)}
                        style={{
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: 'none',
                          color: '#ef4444',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                        title="Delete student"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div
            style={{
              padding: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            }}
          >
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Page {page + 1} of {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="college-btn-action"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <button
                className="college-btn-action"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal 1: Add Single Student */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Enroll New Student</h3>
              <button className="btn-close-modal" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} style={{ padding: '1.25rem' }}>
              <div className="college-form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="e.g. Maya Johnson"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="college-form-group">
                  <label>Roll Number *</label>
                  <input
                    type="text"
                    className="college-form-input"
                    placeholder="e.g. 2026-CS-042"
                    value={newStudent.rollNo}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNo: e.target.value })}
                    required
                  />
                </div>

                <div className="college-form-group">
                  <label>Admission No</label>
                  <input
                    type="text"
                    className="college-form-input"
                    placeholder="e.g. ADM-9801"
                    value={newStudent.admissionNo}
                    onChange={(e) => setNewStudent({ ...newStudent, admissionNo: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="college-form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="college-form-input"
                    placeholder="student@campus.edu"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  />
                </div>

                <div className="college-form-group">
                  <label>Semester</label>
                  <select
                    className="college-form-input"
                    value={newStudent.semester}
                    onChange={(e) => setNewStudent({ ...newStudent, semester: parseInt(e.target.value) })}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="college-btn-submit" style={{ marginTop: '1rem' }}>
                <CheckCircle2 size={16} />
                <span>Save and Enroll Student</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Bulk CSV Import */}
      {isBulkModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsBulkModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Bulk Student CSV Import</h3>
              <button className="btn-close-modal" onClick={() => setIsBulkModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '0 0 1rem 0' }}>
                Paste CSV text or copy from your spreadsheet. Columns: <code>rollNumber, fullName, admissionNumber, email, phone</code>
              </p>

              <div style={{ marginBottom: '1rem' }}>
                <textarea
                  className="college-form-input"
                  rows={8}
                  style={{ fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }}
                  placeholder={`2026-CS-001, Sarah Connor, ADM-101, sarah@campus.edu, +919876543210
2026-CS-002, John Doe, ADM-102, john@campus.edu, +919876543211
2026-CS-003, Elena Vance, ADM-103, elena@campus.edu, +919876543212`}
                  value={bulkCsvText}
                  onChange={(e) => setBulkCsvText(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  type="button"
                  className="college-btn-action"
                  onClick={() => {
                    setBulkCsvText(`2026-CS-101, Alex Rivera, ADM-301, alex@campus.edu, +919800000001
2026-CS-102, Liam Chen, ADM-302, liam@campus.edu, +919800000002
2026-CS-103, Priya Sharma, ADM-303, priya@campus.edu, +919800000003
2026-CS-104, Marcus Aurelius, ADM-304, marcus@campus.edu, +919800000004`);
                  }}
                >
                  <span>Load Sample CSV</span>
                </button>

                <button
                  type="button"
                  className="college-btn-submit"
                  style={{ width: 'auto', padding: '0.6rem 1.5rem' }}
                  disabled={bulkProcessing}
                  onClick={handleProcessBulkCsv}
                >
                  <Upload size={16} />
                  <span>{bulkProcessing ? 'Processing...' : 'Import Students'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
