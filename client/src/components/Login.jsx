import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      // Validate credentials requested by user
      if (username.trim() === 'Admin' && password === 'Admin0123') {
        sessionStorage.setItem('coe_admin_auth', 'true');
        sessionStorage.setItem('coe_admin_user', 'Admin');
        onLoginSuccess('Admin');
      } else {
        setError('Invalid credentials! Access restricted to authorized Controller of Examinations personnel.');
        setIsSubmitting(false);
      }
    }, 300);
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-card-container">
        {/* Institutional College Header */}
        <div className="login-college-header">
          <img src="/college-logo.png" alt="VPPCOE Official Seal" className="login-crest-logo" />
          <h2 className="login-college-name">
            VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS
          </h2>
          <p className="login-college-sub">
            Approved by AICTE New Delhi &bull; Affiliated to University of Mumbai &bull; Accredited by NAAC 'A' Grade
          </p>
          <div className="login-coe-divider">
            <span>CENTRAL EXAMINATION & CONFIDENTIAL SEATING DIVISION</span>
          </div>
        </div>

        {/* Login Authentication Card */}
        <div className="glass-card login-form-card">
          <div className="login-title-row">
            <div className="login-shield-icon">
              <ShieldCheck size={26} color="#1e40af" />
            </div>
            <div>
              <h3 className="login-title">Administrator Authentication</h3>
              <p className="login-subtitle">
                Restricted portal access. Sign in with designated administrative credentials.
              </p>
            </div>
          </div>

          {error && (
            <div className="login-error-alert">
              <AlertCircle size={16} color="#dc2626" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">
                <User size={13} color="#64748b" />
                <span>Admin Username</span>
              </label>
              <div className="login-input-wrapper">
                <input
                  type="text"
                  className="form-input login-input"
                  placeholder="Enter username (e.g. Admin)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <Lock size={13} color="#64748b" />
                <span>Admin Password</span>
              </label>
              <div className="login-input-wrapper password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input login-input"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle-btn"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary login-submit-btn"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Examination Portal'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="login-notice-footer">
            <span>Official University Examination Seating Automation Portal &bull; Confidential</span>
          </div>
        </div>
      </div>
    </div>
  );
}
