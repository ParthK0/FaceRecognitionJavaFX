import React from 'react';
import {
  X,
  Building,
  GraduationCap,
  Users2,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export default function PortalSelectorModal({
  isOpen,
  onClose,
  onSelectCollegeAdmin,
  onOpenRegisterCollege,
  onOpenStudentPortal,
  onOpenAuth
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <Sparkles size={24} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h3>Institutional Access Portals</h3>
              <p>Select your operational role or explore multi-tenant environments</p>
            </div>
          </div>
          <button className="btn-close-modal" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="portal-grid">
          {/* Card 1: College / Org Admin */}
          <div
            className="portal-card"
            onClick={() => {
              onClose();
              onSelectCollegeAdmin();
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="portal-icon-box" style={{ background: 'rgba(56, 189, 248, 0.1)', color: 'var(--accent-cyan)' }}>
                <Building size={22} />
              </div>
              <span className="portal-badge-active">Active Demo</span>
            </div>
            <div>
              <h4>College & Org Administrator</h4>
              <p>Launch live AI face-recognition camera, student roster, pgvector telemetry, and audit reports.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '13px', fontWeight: '600', marginTop: 'auto' }}>
              <span>Enter Workspace</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Card 2: Student Portal */}
          <div
            className="portal-card"
            onClick={() => {
              onClose();
              onOpenStudentPortal();
            }}
          >
            <div className="portal-icon-box" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}>
              <GraduationCap size={22} />
            </div>
            <div>
              <h4>Student & Candidate Portal</h4>
              <p>Lookup verified attendance streaks, view confidence scores, and preview self-enrollment.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#818cf8', fontSize: '13px', fontWeight: '600', marginTop: 'auto' }}>
              <span>Open Student Desk</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Card 3: Register New College */}
          <div
            className="portal-card"
            onClick={() => {
              onClose();
              onOpenRegisterCollege();
            }}
          >
            <div className="portal-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <Users2 size={22} />
            </div>
            <div>
              <h4>Register New Institution</h4>
              <p>Provision a new multi-tenant campus environment with isolated HNSW vector indexes in 60s.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '13px', fontWeight: '600', marginTop: 'auto' }}>
              <span>Onboard Campus</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Card 4: Sign in / Operator Auth */}
          <div
            className="portal-card"
            onClick={() => {
              onClose();
              onOpenAuth('login');
            }}
          >
            <div className="portal-icon-box" style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e' }}>
              <ShieldAlert size={22} />
            </div>
            <div>
              <h4>Operator Sign In</h4>
              <p>Access authenticated operations: register new students, export audit reports, and configure thresholds.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f43f5e', fontSize: '13px', fontWeight: '600', marginTop: 'auto' }}>
              <span>Sign In with Credentials</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '24px', padding: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <CheckCircle2 size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
          <span>
            Multi-tenant architecture enforces zero-cross-tenant leakage via PostgreSQL Row Level Security (RLS).
          </span>
        </div>
      </div>
    </div>
  );
}
