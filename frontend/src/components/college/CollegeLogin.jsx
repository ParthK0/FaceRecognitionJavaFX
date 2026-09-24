import React, { useState } from 'react';
import { Building2, Lock, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CollegeLogin({ onLoginSuccess, onOpenRegister }) {
  const toast = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      toast.warning('Please enter your Campus Code / Email and Password.', 'Required');
      return;
    }

    setLoading(true);
    try {
      const resp = await api.college.login(identifier.trim(), password);
      toast.success(`Welcome to ${resp.collegeName} Administration Portal!`, 'Logged In');
      onLoginSuccess(resp);
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check your credentials.', 'Access Denied');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    // Fill sample demo college info
    setIdentifier('MIT');
    setPassword('admin123');
  };

  return (
    <div className="college-auth-card">
      <div className="college-auth-header">
        <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '12px', background: 'rgba(0, 212, 255, 0.15)', color: '#00d4ff' }}>
          <Building2 size={32} />
        </div>
        <h2>Institution Admin Portal</h2>
        <p>Sign in to manage student rosters, face recognition telemetry, and attendance audits.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="college-form-group">
          <label>Campus Code or Email</label>
          <input
            type="text"
            className="college-form-input"
            placeholder="e.g. MIT, STANFORD or admin@campus.edu"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="college-form-group">
          <label>Admin Password</label>
          <input
            type="password"
            className="college-form-input"
            placeholder="Enter institution administrative password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="college-btn-submit" disabled={loading} style={{ marginTop: '1.5rem' }}>
          {loading ? (
            <span>Authenticating...</span>
          ) : (
            <>
              <span>Access Institution Console</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'center' }}>
        <button
          type="button"
          onClick={handleDemoLogin}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8',
            padding: '0.5rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
          }}
        >
          <Sparkles size={14} color="#38bdf8" />
          <span>Quick Demo Fill (Code: MIT / Pass: admin123)</span>
        </button>

        <p style={{ fontSize: '0.82rem', color: '#64748b' }}>
          Don't have a registered campus yet?{' '}
          <button
            type="button"
            onClick={onOpenRegister}
            style={{
              background: 'none',
              border: 'none',
              color: '#00d4ff',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Provision Campus
          </button>
        </p>
      </div>
    </div>
  );
}
