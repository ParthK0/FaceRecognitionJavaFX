import React, { useState, useEffect } from 'react';
import { Settings, Save, Shield, Sliders, Globe, Building2, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CollegeSettings({ collegeId, dashboardData, onRefreshStats }) {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    adminName: '',
    phone: '',
    matchingThreshold: 0.85,
    livenessPolicy: 'strict',
    timezone: 'Asia/Kolkata (UTC+05:30)',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (dashboardData) {
      setFormData({
        name: dashboardData.collegeName || '',
        adminName: dashboardData.adminName || 'Institution Admin',
        phone: dashboardData.phone || '',
        matchingThreshold: dashboardData.matchingThreshold || 0.85,
        livenessPolicy: dashboardData.livenessPolicy || 'strict',
        timezone: dashboardData.timezone || 'Asia/Kolkata (UTC+05:30)',
      });
    }
  }, [dashboardData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.college.updateSettings(collegeId, formData);
      toast.success('Campus settings and biometric policy updated successfully!', 'Saved');
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      toast.error(err.message, 'Failed to Save Settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          Institution & Biometric Settings
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '4px 0 0 0' }}>
          Tune pgvector cosine matching sensitivity, anti-spoofing policies, and campus profiles
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Section 1: Institution Details */}
        <div className="college-panel-card" style={{ marginBottom: '1.5rem' }}>
          <div className="college-panel-header">
            <h3>
              <Building2 size={18} color="#00d4ff" />
              <span>Campus Identity</span>
            </h3>
            <span className="college-code-tag">{dashboardData?.collegeCode || 'CODE'}</span>
          </div>

          <div className="college-form-group">
            <label>Institution Name</label>
            <input
              type="text"
              className="college-form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="college-form-group">
              <label>Administrator Contact Name</label>
              <input
                type="text"
                className="college-form-input"
                value={formData.adminName}
                onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
              />
            </div>

            <div className="college-form-group">
              <label>Contact Phone</label>
              <input
                type="text"
                className="college-form-input"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Biometric AI Policy */}
        <div className="college-panel-card" style={{ marginBottom: '1.5rem' }}>
          <div className="college-panel-header">
            <h3>
              <Sliders size={18} color="#a855f7" />
              <span>pgvector Cosine Sensitivity</span>
            </h3>
            <span style={{ color: '#00d4ff', fontFamily: 'monospace', fontWeight: 700 }}>
              {Math.round(formData.matchingThreshold * 100)}% Match
            </span>
          </div>

          <div className="college-form-group">
            <label>
              Cosine Similarity Threshold ({formData.matchingThreshold})
            </label>
            <input
              type="range"
              min="0.60"
              max="0.95"
              step="0.01"
              value={formData.matchingThreshold}
              onChange={(e) => setFormData({ ...formData, matchingThreshold: parseFloat(e.target.value) })}
              style={{ width: '100%', accentColor: '#00d4ff', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
              <span>0.60 (Permissive)</span>
              <span>0.80 (Recommended)</span>
              <span>0.95 (High Security)</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.25rem' }}>
            <div className="college-form-group">
              <label>Liveness Anti-Spoofing Policy</label>
              <select
                className="college-form-input"
                value={formData.livenessPolicy}
                onChange={(e) => setFormData({ ...formData, livenessPolicy: e.target.value })}
              >
                <option value="strict">Strict (Texture + Infrared + Motion)</option>
                <option value="standard">Standard (Blink + Motion)</option>
                <option value="permissive">Permissive (Static Filter)</option>
              </select>
            </div>

            <div className="college-form-group">
              <label>Timezone</label>
              <select
                className="college-form-input"
                value={formData.timezone}
                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
              >
                <option value="Asia/Kolkata (UTC+05:30)">Asia/Kolkata (UTC+05:30)</option>
                <option value="America/New_York (UTC-05:00)">America/New_York (UTC-05:00)</option>
                <option value="Europe/London (UTC+00:00)">Europe/London (UTC+00:00)</option>
                <option value="Asia/Singapore (UTC+08:00)">Asia/Singapore (UTC+08:00)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Subscription Plan Overview */}
        <div className="college-panel-card" style={{ marginBottom: '1.5rem' }}>
          <div className="college-panel-header">
            <h3>
              <Shield size={18} color="#10b981" />
              <span>SaaS Plan: {dashboardData?.subscriptionPlan?.toUpperCase() || 'ENTERPRISE PRO'}</span>
            </h3>
            <span style={{ color: '#10b981', fontSize: '0.78rem' }}>Active License</span>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
            Includes unlimited pgvector HNSW indexing, 50,000 monthly biometric scans, automated daily attendance backups, and sub-millisecond facial recognition verification.
          </p>
        </div>

        <button
          type="submit"
          className="college-btn-submit"
          disabled={saving}
          style={{ width: '100%', padding: '0.85rem' }}
        >
          <Save size={18} />
          <span>{saving ? 'Saving...' : 'Apply Institutional Settings'}</span>
        </button>
      </form>
    </div>
  );
}
