import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  Server,
  Calendar,
  ShieldCheck,
  Settings2,
  Activity,
} from 'lucide-react';
import { getApiBase } from '../api';
import ApiConfigModal from './ApiConfigModal';

export default function Header({ dbStatus, onStartTour, onRefreshMeta }) {
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const activeBase = getApiBase();

  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <>
      <header className="app-header no-print">
        {/* Top College Institutional Bar */}
        <div className="header-institution-bar">
          <div className="institution-badges-wrap">
            <span className="inst-badge primary">Affiliated to University of Mumbai</span>
            <span className="inst-badge naac">NAAC 'A' Grade Accredited</span>
            <span className="inst-badge aicte">Approved by AICTE New Delhi</span>
            <span className="inst-badge iso">DTE Code: 3146</span>
          </div>
          <div className="institution-cell-tag">
            <ShieldCheck size={13} color="#10b981" />
            <span>CENTRAL EXAMINATION & CONFIDENTIAL SEATING CELL</span>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="header-main-row">
          {/* College Crest & Title */}
          <div className="brand-section" id="tour-brand">
            <div className="brand-icon-wrapper">
              <Layers size={28} color="#ffffff" />
            </div>
            <div className="brand-text-block">
              <div className="brand-crest-sub">
                VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS
              </div>
              <h1 className="brand-title">Automated Exam Seating Arrangement Portal</h1>
              <p className="brand-subtitle">
                Dual-Branch Interleaved Serpentine Allocation Engine &bull; Spring Boot Cloud &bull; MongoDB Atlas
              </p>
            </div>
          </div>

          {/* Right Control Strip */}
          <div className="header-status">
            {/* Academic Session & Shift Pill */}
            <div className="session-pill hidden-mobile" title="Current Academic Term">
              <Calendar size={13} color="#94a3b8" />
              <span>A.Y. 2026-27 &bull; {currentDate}</span>
            </div>

            {/* Automated Keep-Alive Worker Pill */}
            <div
              className="keepalive-badge"
              title="Automated Keep-Alive: Pings backend every 9 minutes so Render cloud service never goes to sleep"
            >
              <Activity size={13} className="pulse-heartbeat" color="#10b981" />
              <span>Keep-Alive: <b>9m Ping Active</b></span>
            </div>

            {/* Cloud Backend / Render Connection Pill (Clickable) */}
            <button
              onClick={() => setConfigModalOpen(true)}
              className={`cloud-backend-btn ${activeBase ? 'is-cloud' : 'is-local'}`}
              title="Click to configure Render Cloud API URL or test connection"
            >
              <Server size={14} />
              <div className="backend-btn-text">
                <span className="backend-type-label">
                  {activeBase ? 'Cloud Backend (Render)' : 'Localhost Backend (5000)'}
                </span>
                <span className="backend-status-sub">
                  {dbStatus?.mongoConnected ? 'Active' : 'Checking...'} &bull; API Settings
                </span>
              </div>
              <Settings2 size={13} className="settings-gear" />
            </button>

            {/* MongoDB Atlas Cluster Pill */}
            <div id="tour-mongo-badge" className="mongo-badge" title="MongoDB Atlas Cloud Database">
              <span className={`mongo-dot ${dbStatus?.mongoConnected ? 'connected' : 'connecting'}`}></span>
              <span>
                Atlas: <b>{dbStatus?.mongoConnected ? 'Online' : 'Connecting...'}</b> (
                {dbStatus?.studentCount || 290} Candidates)
              </span>
            </div>

            {/* App Walkthrough Tour Button */}
            <button
              id="tour-walkthrough-btn"
              className="walkthrough-btn"
              onClick={onStartTour}
              title="Interactive step-by-step tour of the examination portal"
            >
              <Sparkles size={14} color="#38bdf8" />
              <span>System Tour</span>
            </button>
          </div>
        </div>
      </header>

      {/* Render / API Settings Modal */}
      <ApiConfigModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        onConfigSaved={() => {
          if (onRefreshMeta) onRefreshMeta();
        }}
      />
    </>
  );
}
