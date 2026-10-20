import React, { useState, useEffect } from 'react';
import { Server, CheckCircle2, AlertCircle, RefreshCw, X, Globe, Link2, Sparkles, ExternalLink } from 'lucide-react';
import { getApiBase, setApiBase, pingBackend } from '../api';

export default function ApiConfigModal({ isOpen, onClose, onConfigSaved }) {
  const [urlInput, setUrlInput] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [activeBase, setActiveBase] = useState('');

  useEffect(() => {
    if (isOpen) {
      const current = getApiBase();
      setActiveBase(current);
      setUrlInput(current);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const target = urlInput.trim();
    const result = await pingBackend(target);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = () => {
    const target = urlInput.trim();
    setApiBase(target);
    setActiveBase(target);
    if (onConfigSaved) onConfigSaved(target);
    onClose();
  };

  const handleReset = () => {
    setApiBase('');
    setUrlInput('');
    setActiveBase('');
    if (onConfigSaved) onConfigSaved('');
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content glass-card api-config-modal">
        {/* Header */}
        <div className="modal-header">
          <div className="card-title">
            <Server size={20} color="#38bdf8" />
            <span>Backend Server & Render Deployment Settings</span>
          </div>
          <button onClick={onClose} className="close-btn" title="Close">
            <X size={18} />
          </button>
        </div>

        <p className="modal-lead-text">
          Configure whether this frontend connects to your <b>local Spring Boot server</b> or your{' '}
          <b>deployed Render cloud service</b>.
        </p>

        {/* Current Active Indicator */}
        <div className="active-target-box">
          <div className="target-label-row">
            <span className="target-title">Currently Connected Target:</span>
            <span className={`target-badge ${activeBase ? 'cloud' : 'local'}`}>
              <span className="badge-dot"></span>
              {activeBase ? 'Render Cloud Backend' : 'Localhost / Vite Proxy (Default)'}
            </span>
          </div>
          <code className="target-url-code">
            {activeBase || 'http://localhost:5000 (proxied via /api)'}
          </code>
        </div>

        {/* Form */}
        <div className="form-group" style={{ marginTop: '16px' }}>
          <label className="form-label">
            <Globe size={13} color="#94a3b8" />
            <span>Backend API Base URL (Render URL)</span>
          </label>
          <div className="api-input-wrap">
            <input
              type="url"
              className="form-input"
              placeholder="e.g. https://exam-seating-backend.onrender.com"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setTestResult(null);
              }}
            />
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="btn btn-secondary btn-test-ping"
              title="Test connection to this backend URL"
            >
              <RefreshCw size={14} className={testing ? 'spin' : ''} />
              <span>{testing ? 'Testing...' : 'Test Ping'}</span>
            </button>
          </div>
          <span className="field-hint">
            Leave blank to use local server proxy, or paste your Render backend URL (e.g.{' '}
            <code>https://exam-seating-backend.onrender.com</code>).
          </span>
        </div>

        {/* Test Result Feedback */}
        {testResult && (
          <div className={`ping-result-box ${testResult.ok ? 'success' : 'error'}`}>
            {testResult.ok ? (
              <>
                <CheckCircle2 size={18} color="#10b981" />
                <div>
                  <div className="result-headline">
                    <b>Connected Successfully!</b> ({testResult.latency}ms latency)
                  </div>
                  <div className="result-sub">
                    MongoDB: <b>{testResult.data?.mongoConnected ? 'Active' : 'Disconnected'}</b> &bull; Candidates in
                    DB: <b>{testResult.data?.studentCount ?? 'N/A'}</b>
                  </div>
                </div>
              </>
            ) : (
              <>
                <AlertCircle size={18} color="#f43f5e" />
                <div>
                  <div className="result-headline">
                    <b>Connection Failed ({testResult.latency}ms)</b>
                  </div>
                  <div className="result-sub">
                    {testResult.error}. If using Render Free Tier, the instance may be spinning up (allow 30-45 seconds).
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Render Deployment Tips */}
        <div className="render-deploy-tips">
          <div className="tips-header">
            <Sparkles size={14} color="#f59e0b" />
            <span>How to Deploy Backend on Render with Docker:</span>
          </div>
          <ol className="tips-list">
            <li>Push this repository to your GitHub account.</li>
            <li>In Render Dashboard, click <b>New + &rarr; Web Service</b> and connect your repo.</li>
            <li>Render will automatically detect the <code>Dockerfile</code> and deploy Spring Boot on Java 17.</li>
            <li>Copy your public <code>https://...onrender.com</code> URL and paste it here or into <code>client/.env</code>.</li>
          </ol>
        </div>

        {/* Actions */}
        <div className="modal-actions" style={{ marginTop: '20px' }}>
          <button type="button" onClick={handleReset} className="btn btn-secondary">
            Reset to Local (Default)
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={handleSave} className="btn btn-primary">
              Save & Apply Target
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
