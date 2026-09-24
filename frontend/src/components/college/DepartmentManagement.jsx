import React, { useState, useEffect, useCallback } from 'react';
import { Building, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function DepartmentManagement({ collegeId, onRefreshStats }) {
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newDept, setNewDept] = useState({
    name: '',
    code: '',
    headName: '',
  });

  const fetchDepartments = useCallback(async () => {
    if (!collegeId) return;
    setLoading(true);
    try {
      const data = await api.college.getDepartments(collegeId);
      setDepartments(data || []);
    } catch (err) {
      toast.error(err.message, 'Failed to Load Departments');
    } finally {
      setLoading(false);
    }
  }, [collegeId, toast]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const handleAddDept = async (e) => {
    e.preventDefault();
    if (!newDept.name || !newDept.code) {
      toast.warning('Department Name and Code are required.', 'Required');
      return;
    }

    try {
      await api.college.addDepartment(collegeId, newDept);
      toast.success(`Department ${newDept.name} (${newDept.code}) added!`, 'Department Added');
      setIsAddModalOpen(false);
      setNewDept({ name: '', code: '', headName: '' });
      fetchDepartments();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Add Department');
    }
  };

  const handleDeleteDept = async (deptId, name) => {
    if (!window.confirm(`Are you sure you want to delete department ${name}?`)) return;
    try {
      await api.college.deleteDepartment(collegeId, deptId);
      toast.success(`Department ${name} deleted.`, 'Deleted');
      fetchDepartments();
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Delete');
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
            Academic Departments
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '4px 0 0 0' }}>
            Configure institutional faculties, campus departments, and department heads
          </p>
        </div>

        <button
          className="college-btn-action college-btn-primary"
          onClick={() => setIsAddModalOpen(true)}
        >
          <Plus size={16} />
          <span>Add Department</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {departments.length === 0 ? (
          <div style={{ color: '#64748b', padding: '2rem' }}>
            No departments defined yet. Click "Add Department" to create one.
          </div>
        ) : (
          departments.map((dept) => (
            <div key={dept.departmentId} className="college-panel-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'rgba(0, 212, 255, 0.12)',
                      color: '#00d4ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Building size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                      {dept.name}
                    </h3>
                    <span className="college-code-tag" style={{ marginTop: '4px', display: 'inline-block' }}>
                      {dept.code}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteDept(dept.departmentId, dept.name)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                  title="Delete department"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.82rem', color: '#94a3b8' }}>
                <div>Head of Dept: <span style={{ color: '#f1f5f9', fontWeight: 500 }}>{dept.headName || 'Not Assigned'}</span></div>
              </div>
            </div>
          ))
        )}
      </div>

      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Department</h3>
              <button className="btn-close-modal" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddDept} style={{ padding: '1.25rem' }}>
              <div className="college-form-group">
                <label>Department Name *</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="e.g. Robotics & Automation"
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  required
                />
              </div>

              <div className="college-form-group">
                <label>Department Code *</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="e.g. ROB"
                  value={newDept.code}
                  onChange={(e) => setNewDept({ ...newDept, code: e.target.value })}
                  required
                />
              </div>

              <div className="college-form-group">
                <label>Department Head Name</label>
                <input
                  type="text"
                  className="college-form-input"
                  placeholder="e.g. Dr. Jane Goodall"
                  value={newDept.headName}
                  onChange={(e) => setNewDept({ ...newDept, headName: e.target.value })}
                />
              </div>

              <button type="submit" className="college-btn-submit" style={{ marginTop: '1rem' }}>
                <CheckCircle2 size={16} />
                <span>Save Department</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
