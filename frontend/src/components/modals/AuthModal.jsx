import React, { useState } from 'react';
import { LogIn, UserPlus, X, Lock, User, Mail, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AuthModal() {
  const { isAuthModalOpen, closeAuth, authMode, setAuthMode, login, register } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
  });

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (authMode === 'login') {
        await login(formData.username.trim(), formData.password);
      } else {
        await register(
          formData.username.trim(),
          formData.password,
          formData.fullName.trim()
        );
      }
      setFormData({ username: '', password: '', fullName: '' });
    } catch (err) {
      toast.error(err.message || 'Authentication failed', 'Security Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title-auth">
      <div className="modal-content auth-modal-content">
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Shield size={20} color="#38bdf8" />
            </div>
            <div>
              <h2 id="modal-title-auth">
                {authMode === 'login' ? 'Operator Sign In' : 'Create Operator Account'}
              </h2>
              <p className="modal-subtitle">
                {authMode === 'login'
                  ? 'Enter credentials to manage biometrics and export records'
                  : 'Register a new authenticated student operator account'}
              </p>
            </div>
          </div>
          <button className="btn-modal-close" onClick={closeAuth} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        {/* Auth Mode Tabs */}
        <div className="auth-tab-buttons" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'login'}
            className={`auth-tab-btn ${authMode === 'login' ? 'active' : ''}`}
            onClick={() => setAuthMode('login')}
          >
            <LogIn size={16} />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'register'}
            className={`auth-tab-btn ${authMode === 'register' ? 'active' : ''}`}
            onClick={() => setAuthMode('register')}
          >
            <UserPlus size={16} />
            <span>Register</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {authMode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-fullname">Full Name <span className="required-star">*</span></label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  placeholder="e.g. Dr. Jane Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-username">Username <span className="required-star">*</span></label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input
                id="auth-username"
                type="text"
                required
                placeholder="Enter your username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password <span className="required-star">*</span></label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={authMode === 'register' ? 8 : 1}
                placeholder={authMode === 'register' ? 'Min. 8 characters' : 'Enter password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={closeAuth} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <span>Authenticating...</span>
              ) : authMode === 'login' ? (
                <>
                  <LogIn size={16} />
                  <span>Sign In</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
