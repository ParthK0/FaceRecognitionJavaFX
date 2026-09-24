import React, { useState } from 'react';

/**
 * LeaveRequestPanel: Allows students to submit medical/academic leave requests
 * and track real-time approval status from administrative faculty.
 */
export default function LeaveRequestPanel({
  studentId,
  leaveRequests = [],
  onSubmitLeave,
  isSubmitting = false
}) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!startDate || !endDate) {
      setFormError('Please select both start and end dates.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setFormError('End date cannot precede start date.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please describe the reason for your leave request.');
      return;
    }

    try {
      await onSubmitLeave({
        startDate,
        endDate,
        reason: reason.trim(),
        documentUrl: documentUrl.trim() || null
      });

      setFormSuccess('Leave request submitted successfully. It has been routed to faculty review.');
      setStartDate('');
      setEndDate('');
      setReason('');
      setDocumentUrl('');
    } catch (err) {
      setFormError(err.message || 'Failed to submit leave request.');
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || 'PENDING').toUpperCase();
    if (s === 'APPROVED') {
      return <span className="portal-badge badge-present">Approved</span>;
    }
    if (s === 'REJECTED') {
      return <span className="portal-badge badge-absent">Rejected</span>;
    }
    return <span className="portal-badge badge-late">Under Review</span>;
  };

  return (
    <div className="leave-requests-container">
      {/* Submission Form Card */}
      <div className="portal-glass-card leave-form-card">
        <div className="card-section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-amber)" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <div>
            <h3>Apply for Leave of Absence</h3>
            <p className="section-subtext">Approved leaves automatically grant 'EXCUSED' status for class attendance records.</p>
          </div>
        </div>

        {formError && (
          <div className="portal-alert alert-error">
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div className="portal-alert alert-success">
            <span>{formSuccess}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="portal-form">
          <div className="form-row-2">
            <div className="portal-form-group">
              <label>Start Date *</label>
              <input
                type="date"
                required
                className="portal-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="portal-form-group">
              <label>End Date *</label>
              <input
                type="date"
                required
                className="portal-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="portal-form-group">
            <label>Reason & Justification *</label>
            <textarea
              required
              rows={3}
              placeholder="Provide context (e.g. Medical emergency, University hackathon representation, family commitment)..."
              className="portal-textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="portal-form-group">
            <label>Supporting Document Link (Optional)</label>
            <input
              type="url"
              placeholder="https://drive.google.com/... or medical cert link"
              className="portal-input"
              value={documentUrl}
              onChange={(e) => setDocumentUrl(e.target.value)}
            />
          </div>

          <div className="form-submit-row">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="portal-spinner-sm"></span>
                  Submitting Request...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  Submit for Faculty Approval
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Leave Request History */}
      <div className="portal-glass-card leave-history-card">
        <div className="card-section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <div>
            <h3>Submitted Leave Records</h3>
            <p className="section-subtext">Real-time status updates from academic administration.</p>
          </div>
        </div>

        {leaveRequests.length === 0 ? (
          <div className="portal-empty-state">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <p>No leave requests on record. You are in good standing with zero excused absences.</p>
          </div>
        ) : (
          <div className="leave-requests-list">
            {leaveRequests.map((req, idx) => (
              <div key={req.id || idx} className="leave-request-item">
                <div className="leave-item-top">
                  <div className="leave-dates">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>{req.startDate} to {req.endDate}</span>
                  </div>
                  {getStatusBadge(req.status)}
                </div>

                <p className="leave-reason-text">"{req.reason}"</p>

                <div className="leave-item-footer">
                  {req.documentUrl && (
                    <a
                      href={req.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="leave-doc-link"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                      Attached Document
                    </a>
                  )}
                  {req.reviewerName && (
                    <span className="leave-reviewer-tag">
                      Reviewed by: {req.reviewerName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
