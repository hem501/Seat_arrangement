import React from 'react';
import { Layers, Sparkles } from 'lucide-react';

export default function Header({ dbStatus, onStartTour }) {
  return (
    <header className="app-header no-print">
      <div className="brand-section" id="tour-brand">
        <div className="brand-icon-wrapper">
          <Layers size={26} color="#ffffff" />
        </div>
        <div>
          <h1 className="brand-title">VPPCOE Exam Seating Portal</h1>
          <p className="brand-subtitle">
            Automated Multi-Group Interleaved Seating Engine &bull; MongoDB Integrated
          </p>
        </div>
      </div>

      <div className="header-status">
        <button
          id="tour-walkthrough-btn"
          className="walkthrough-btn"
          onClick={onStartTour}
          title="Interactive step-by-step walkthrough of the application"
        >
          <Sparkles size={16} color="#38bdf8" />
          <span>App Walkthrough</span>
        </button>

        <div id="tour-mongo-badge" className="mongo-badge" title="Real-time MongoDB Connection">
          <span className="mongo-dot"></span>
          <span>
            MongoDB: {dbStatus?.mongoConnected ? 'Active' : 'Connecting...'} (
            {dbStatus?.studentCount || 0} Students)
          </span>
        </div>
      </div>
    </header>
  );
}
