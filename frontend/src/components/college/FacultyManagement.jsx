import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, UserPlus, Mail, Phone, Trash2, X, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function FacultyManagement({ collegeId, onRefreshStats }) {
  const toast = useToast();
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newFaculty, setNewFaculty] = useState({
    name: '',
    email: '',
    phone: '',
    designation: 'Assistant Professor',
    departmentId: '',
  });

  const fetchData = useCallback(async () => {
    if (!collegeId) return;
    setLoading(true);
    try {
      const [facData, deptData] = await Promise.all([
        api.college.getFaculty(collegeId),
        api.college.getDepartments(collegeId),
      ]);
      setFaculty(facData || []);
      setDepartments(deptData || []);
    } catch (err) {
      toast.error(err.message, 'Failed to Load Faculty');
    } finally {
      setLoading(false);
    }
  }, [collegeId, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    if (!newFaculty.name || !newFaculty.email) {
      toast.warning('Faculty Name and Email are required.', 'Required');
      return;
    }

    try {
      await api.college.addFaculty(collegeId, {
        ...newFaculty,
        departmentId: newFaculty.departmentId ? parseInt(newFaculty.departmentId) : null,
      });
      toast.success(`Faculty ${newFaculty.name} added successfully!`, 'Faculty Added');
      setIsAddModalOpen(false);
      setNewFaculty({
        name: '',
        email: '',
        phone: '',
        designation: 'Assistant Professor',
        departmentId: '',
      });
      fetchData();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Add Faculty');
    }
  };

  const handleDeleteFaculty = async (facId, name) => {
    if (!window.confirm(`Are you sure you want to remove faculty member ${name}?`)) return;
    try {
      await api.college.deleteFaculty(collegeId, facId);
      toast.success(`Faculty member ${name} removed.`, 'Removed');
      fetchData();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Remove Faculty');
    }
  };

  return (
    <div>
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
            Faculty & Instructors
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '4px 0 0 0' }}>
            Manage professors, lecturers, and department assignments
          </p>
        </div>

        <button
          className="college-btn-action college-btn-primary"
          onClick={() => setIsAddModalOpen(true)}
        >
          <UserPlus size={16} />
          <span>Add Faculty</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {faculty.length === 0 ? (
          <div style={{ color: '#64748b', padding: '2rem' }}>
            No faculty members registered. Click "Add Faculty" to assign instructors.
          </div>
        ) : (
          faculty.map((member) => (
            <div key={member.facultyId} className="college-panel-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: 'rgba(168, 85, 247, 0.12)',
                      color: '#a855f7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <GraduationCap size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                      {member.name}
                    </h3>
                    <div style={{ fontSize: '0.78rem', color: '#00d4ff', marginTop: '2px' }}>
                      {member.designation}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteFaculty(member.facultyId, member.name)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                  title="Remove faculty member"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.82rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Mail size={14} color="#64748b" />
                  <span>{member.email}</span>
                </div>
                {member.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Phone size={14} color="#64748b" />
                    <span>{member.phone}</span>
                  </div>
                )}
                <div style={{ marginTop: '4px' }}>
                  <span className="college-code-tag">
                    {member.departmentName || 'General Faculty'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Faculty Member</h3>
              <button className="btn-close-modal" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddFaculty} style={{ padding: '1.25rem' }}>
              <div className="college-form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="e.g. Dr. Richard Feynman"
                  value={newFaculty.name}
                  onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })}
                  required
                />
              </div>

              <div className="college-form-group">
                <label>Academic Email *</label>
                <input
                  type="email"
                  className="college-form-input"
                  placeholder="faculty@campus.edu"
                  value={newFaculty.email}
                  onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="college-form-group">
                  <label>Designation</label>
                  <select
                    className="college-form-input"
                    value={newFaculty.designation}
                    onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
                  >
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Head of Department">Head of Department (HOD)</option>
                    <option value="Lecturer">Lecturer</option>
                  </select>
                </div>

                <div className="college-form-group">
                  <label>Department</label>
                  <select
                    className="college-form-input"
                    value={newFaculty.departmentId}
                    onChange={(e) => setNewFaculty({ ...newFaculty, departmentId: e.target.value })}
                  >
                    <option value="">Select Department...</option>
                    {departments.map((d) => (
                      <option key={d.departmentId} value={d.departmentId}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="college-form-group">
                <label>Contact Phone</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="+91 9876543210"
                  value={newFaculty.phone}
                  onChange={(e) => setNewFaculty({ ...newFaculty, phone: e.target.value })}
                />
              </div>

              <button type="submit" className="college-btn-submit" style={{ marginTop: '1rem' }}>
                <CheckCircle2 size={16} />
                <span>Save Faculty</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
