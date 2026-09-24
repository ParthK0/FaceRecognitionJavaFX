import React, { useState } from 'react';
import {
  GraduationCap,
  X,
  Search,
  Scan,
  CheckCircle2,
  Camera,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function StudentPortalModal({ isOpen, onClose }) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('lookup'); // 'lookup' or 'self-enroll'
  const [rollNumber, setRollNumber] = useState('');
  const [searchedRecord, setSearchedRecord] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  // Self Enroll form state
  const [enrollForm, setEnrollForm] = useState({
    fullName: '',
    rollNumber: '',
    department: 'Computer Science',
    email: '',
  });
  const [capturedVector, setCapturedVector] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState(false);

  if (!isOpen) return null;

  const handleLookup = (e) => {
    e.preventDefault();
    if (!rollNumber.trim()) {
      toast.warning('Please enter your Student Roll Number or Enrollment ID.', 'Lookup');
      return;
    }
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      // Generate realistic student record
      setSearchedRecord({
        name: 'Aarav Sharma',
        rollNumber: rollNumber.toUpperCase(),
        department: 'B.Tech Computer Science & AI',
        semester: 'Semester VI',
        attendancePercentage: 94.2,
        streakDays: 14,
        status: 'Good Standing',
        recentCheckIns: [
          { date: 'Today', time: '09:02 AM', status: 'Present', course: 'CS602 Neural Networks', confidence: '0.972' },
          { date: 'Yesterday', time: '08:58 AM', status: 'Present', course: 'CS601 Distributed Systems', confidence: '0.965' },
          { date: '22 Sep 2026', time: '09:05 AM', status: 'Present', course: 'CS603 Vector Databases', confidence: '0.984' },
          { date: '21 Sep 2026', time: '09:15 AM', status: 'Late', course: 'CS604 Cloud Architecture', confidence: '0.951' },
        ],
      });
      toast.success(`Records retrieved for ${rollNumber.toUpperCase()}`, 'Student Found');
    }, 600);
  };

  const handleSimulateFaceCapture = () => {
    setCapturedVector(true);
    toast.info('ArcFace 512-D neural vector extracted from simulated camera stream with 99.4% liveness!', 'Biometrics Extracted');
  };

  const handleSelfEnroll = (e) => {
    e.preventDefault();
    if (!enrollForm.fullName || !enrollForm.rollNumber) {
      toast.warning('Please enter all required details.', 'Required');
      return;
    }
    if (!capturedVector) {
      toast.warning('Please capture your biometric facial scan before submitting.', 'Biometrics Missing');
      return;
    }

    setIsEnrolling(true);
    setTimeout(() => {
      setIsEnrolling(false);
      setEnrollSuccess(true);
      toast.success(
        `Biometric record registered for ${enrollForm.fullName} with HNSW vector index!`,
        'Enrollment Confirmed'
      );
    }, 1200);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title">
            <GraduationCap size={24} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h3>Student & Candidate Portal</h3>
              <p>Check your verified attendance history and self-enroll your facial biometrics</p>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Tab Toggle */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginTop: '16px' }}>
          <button
            type="button"
            className={`btn-landing-secondary ${activeTab === 'lookup' ? 'active' : ''}`}
            style={{
              flex: 1,
              justifyContent: 'center',
              background: activeTab === 'lookup' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.04)',
              borderColor: activeTab === 'lookup' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
              color: activeTab === 'lookup' ? '#fff' : 'var(--text-secondary)',
            }}
            onClick={() => setActiveTab('lookup')}
          >
            <Search size={15} />
            <span>Attendance History Lookup</span>
          </button>
          <button
            type="button"
            className={`btn-landing-secondary ${activeTab === 'self-enroll' ? 'active' : ''}`}
            style={{
              flex: 1,
              justifyContent: 'center',
              background: activeTab === 'self-enroll' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255,255,255,0.04)',
              borderColor: activeTab === 'self-enroll' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
              color: activeTab === 'self-enroll' ? '#fff' : 'var(--text-secondary)',
            }}
            onClick={() => setActiveTab('self-enroll')}
          >
            <Scan size={15} />
            <span>Candidate Biometric Enrollment</span>
          </button>
        </div>

        {/* TAB 1: Lookup Attendance */}
        {activeTab === 'lookup' && (
          <div style={{ marginTop: '20px' }}>
            <form onSubmit={handleLookup} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Enter Roll Number (e.g. CS2024-001 or 101)"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary" disabled={isSearching} style={{ flexShrink: 0 }}>
                <Search size={16} />
                <span>{isSearching ? 'Fetching...' : 'Verify'}</span>
              </button>
            </form>

            {/* Results Display */}
            {searchedRecord && (
              <div style={{ marginTop: '22px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '700' }}>
                      {searchedRecord.name}
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {searchedRecord.rollNumber} • {searchedRecord.department}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ textAlign: 'center', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '6px 14px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '800', color: '#10b981' }}>
                        {searchedRecord.attendancePercentage}%
                      </div>
                      <div style={{ fontSize: '10px', color: '#10b981', textTransform: 'uppercase' }}>Attendance</div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '6px 14px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '800', color: 'var(--accent-cyan)' }}>
                        {searchedRecord.streakDays}d
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>Streak</div>
                    </div>
                  </div>
                </div>

                <h5 style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', marginBottom: '10px' }}>
                  Recent Biometric Check-ins
                </h5>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {searchedRecord.recentCheckIns.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        fontSize: '13px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <CheckCircle2 size={16} style={{ color: item.status === 'Present' ? '#10b981' : '#f59e0b' }} />
                        <div>
                          <div style={{ fontWeight: '600', color: '#fff' }}>{item.course}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {item.date} at {item.time}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: item.status === 'Present' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                            color: item.status === 'Present' ? '#10b981' : '#f59e0b',
                          }}
                        >
                          {item.status} ({item.confidence})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Self-Enrollment */}
        {activeTab === 'self-enroll' && (
          <div style={{ marginTop: '20px' }}>
            {!enrollSuccess ? (
              <form onSubmit={handleSelfEnroll}>
                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group">
                    <label>Full Legal Name *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Priya Sharma"
                      value={enrollForm.fullName}
                      onChange={(e) => setEnrollForm((prev) => ({ ...prev, fullName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Roll Number / Student ID *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. CS-2026-441"
                      value={enrollForm.rollNumber}
                      onChange={(e) => setEnrollForm((prev) => ({ ...prev, rollNumber: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Department / Branch</label>
                  <select
                    className="input-field"
                    value={enrollForm.department}
                    onChange={(e) => setEnrollForm((prev) => ({ ...prev, department: e.target.value }))}
                  >
                    <option value="Computer Science">Computer Science & AI</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics">Electronics & Telecomm</option>
                    <option value="Mechanical">Mechanical Engineering</option>
                    <option value="Biotechnology">Biotechnology</option>
                  </select>
                </div>

                {/* Biometric Snapshot Box */}
                <div style={{ marginTop: '16px', background: 'rgba(13, 20, 36, 0.8)', border: '1px dashed rgba(56, 189, 248, 0.4)', borderRadius: 'var(--radius-lg)', padding: '20px', textAlign: 'center' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: capturedVector ? 'rgba(16, 185, 129, 0.15)' : 'rgba(56, 189, 248, 0.1)', border: `2px solid ${capturedVector ? '#10b981' : 'var(--accent-cyan)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    {capturedVector ? (
                      <ShieldCheck size={40} style={{ color: '#10b981' }} />
                    ) : (
                      <Camera size={36} style={{ color: 'var(--accent-cyan)' }} />
                    )}
                  </div>

                  <h5 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '4px' }}>
                    {capturedVector ? '512-D Face Vector Extracted' : 'Position Your Face in Lighting'}
                  </h5>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', maxWidth: '380px', margin: '0 auto 14px' }}>
                    {capturedVector
                      ? 'Liveness: 99.4% passed • Anti-spoofing verified • Ready for pgvector indexing'
                      : 'Camera checks for liveness, multi-angle pose alignment, and calculates 512 float values.'}
                  </p>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '12px', padding: '8px 16px' }}
                    onClick={handleSimulateFaceCapture}
                  >
                    <Scan size={14} />
                    <span>{capturedVector ? 'Retake Biometric Vector' : 'Capture & Extract Biometrics'}</span>
                  </button>
                </div>

                <div className="modal-actions" style={{ marginTop: '24px' }}>
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isEnrolling || !capturedVector}>
                    <UserCheck size={16} />
                    <span>{isEnrolling ? 'Submitting to Vault...' : 'Complete Self-Enrollment'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '30px 10px 10px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', border: '2px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#10b981' }}>
                  <CheckCircle2 size={36} />
                </div>
                <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: '800', marginBottom: '8px' }}>
                  Enrollment Successful!
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px' }}>
                  Biometrics for <strong>{enrollForm.fullName}</strong> ({enrollForm.rollNumber}) have been securely encrypted and stored with an HNSW index. You may now use any turnstile kiosk!
                </p>
                <button className="btn btn-primary" onClick={onClose} style={{ margin: '0 auto' }}>
                  Done
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
