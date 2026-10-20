import React from 'react';
import { Layers, Sparkles, ShieldCheck, Activity, Award, Calendar } from 'lucide-react';

export default function Header({ dbStatus, onStartTour }) {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="app-header no-print">
      {/* Brand Section with Authentic College Credentials */}
      <div className="brand-section" id="tour-brand">
        <div className="brand-icon-wrapper">
          <Layers size={28} color="#ffffff" />
        </div>
        <div>
          <div className="brand-affiliation">
            <span className="badge-affiliation">Affiliated to University of Mumbai &bull; NAAC Accredited</span>
          </div>
          <h1 className="brand-title">VPPCOE & VA Examination Portal</h1>
          <p className="brand-subtitle">
            Centralized Seating Engine &bull; Multi-Branch Interleaving &bull; Spring Boot & MongoDB
          </p>
        </div>
      </div>

      {/* Control Strip & System Metrics */}
      <div className="header-status">
        {/* Academic Session Pill */}
        <div className="session-pill hidden-mobile" title="Current Examination Session">
          <Calendar size={13} color="#94a3b8" />
          <span>A.Y. 2026-27 &bull; {currentDate}</span>
        </div>

        {/* Interactive App Walkthrough Tour Button */}
        <button
          id="tour-walkthrough-btn"
          className="walkthrough-btn"
          onClick={onStartTour}
          title="Interactive step-by-step tour of the examination portal"
        >
          <Sparkles size={15} color="#38bdf8" />
          <span>App Walkthrough</span>
        </button>

        {/* Live MongoDB Atlas Cluster Status */}
        <div id="tour-mongo-badge" className="mongo-badge" title="Live MongoDB Atlas Cloud Database">
          <span className="mongo-dot"></span>
          <span>
            MongoDB Atlas: <b>{dbStatus?.mongoConnected ? 'Active' : 'Connecting...'}</b> (
            {dbStatus?.studentCount || 290} Candidates)
          </span>
        </div>
      </div>
    </header>
  );
}
