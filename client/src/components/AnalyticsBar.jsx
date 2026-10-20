import React from 'react';
import { Users, Armchair, Building2, CheckCircle2, Zap, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function AnalyticsBar({ result, totalDbStudents }) {
  if (!result) {
    return (
      <div className="stats-container no-print" id="tour-analytics-bar">
        <div className="stats-grid">
          <div className="stat-card cyan">
            <div className="stat-header">
              <span className="stat-label">Enrolled Candidates</span>
              <Users size={18} color="#38bdf8" />
            </div>
            <span className="stat-value">{totalDbStudents || 290}</span>
            <span className="stat-sub">Across 4 Engineering Depts</span>
          </div>

          <div className="stat-card purple">
            <div className="stat-header">
              <span className="stat-label">Academic Departments</span>
              <Building2 size={18} color="#c084fc" />
            </div>
            <span className="stat-value">4 Departments</span>
            <span className="stat-sub">CO-A, IT-A, AI-A, ECS-A</span>
          </div>

          <div className="stat-card emerald">
            <div className="stat-header">
              <span className="stat-label">Algorithm Engine</span>
              <CheckCircle2 size={18} color="#34d399" />
            </div>
            <span className="stat-value">Active & Ready</span>
            <span className="stat-sub">Multi-Group Interleaved</span>
          </div>

          <div className="stat-card amber">
            <div className="stat-header">
              <span className="stat-label">Bench Layout</span>
              <Armchair size={18} color="#fbbf24" />
            </div>
            <span className="stat-value">10 Rows &times; 3 Cols</span>
            <span className="stat-sub">Standard 30 Benches / Room</span>
          </div>
        </div>
      </div>
    );
  }

  const {
    totalEligibleStudents = 0,
    totalAllocatedStudents = 0,
    totalAllocatedBenches = 0,
    totalCapacityBenches = 0,
    unseatedStudents = 0,
    spaceSaver = null,
    stats = {},
  } = result;

  const totalCapacitySeats = totalCapacityBenches * 2;
  const utilization = totalCapacitySeats > 0 ? Math.round((totalAllocatedStudents / totalCapacitySeats) * 100) : 0;

  return (
    <div className="stats-container no-print" id="tour-analytics-bar">
      {/* Real-time Space Saver Banner (if deficit was automatically filled) */}
      {spaceSaver && spaceSaver.active && (
        <div className="space-saver-banner">
          <div className="space-saver-content">
            <div className="space-saver-badge">
              <Zap size={14} />
              <span>Smart Space-Saver Active</span>
            </div>
            <p className="space-saver-text">
              <b>{spaceSaver.message}</b>
            </p>
          </div>
          <div className="space-saver-stats">
            <span>Seats Optimized: <b>+{spaceSaver.seatsSaved}</b></span>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card cyan">
          <div className="stat-header">
            <span className="stat-label">Examinees Registered</span>
            <Users size={18} color="#38bdf8" />
          </div>
          <span className="stat-value">{totalEligibleStudents}</span>
          <span className="stat-sub">Participating in this session</span>
        </div>

        <div className="stat-card emerald">
          <div className="stat-header">
            <span className="stat-label">Seats Allocated</span>
            <ShieldCheck size={18} color="#34d399" />
          </div>
          <span className="stat-value">{totalAllocatedStudents}</span>
          <span className="stat-sub">
            {unseatedStudents > 0 ? (
              <span style={{ color: '#f87171' }}>{unseatedStudents} unallocated (Add room)</span>
            ) : (
              <span style={{ color: '#34d399', fontWeight: 600 }}>100% Candidates Allotted</span>
            )}
          </span>
        </div>

        <div className="stat-card purple">
          <div className="stat-header">
            <span className="stat-label">Benches Utilized</span>
            <Armchair size={18} color="#c084fc" />
          </div>
          <span className="stat-value">
            {totalAllocatedBenches} <span className="stat-denom">/ {totalCapacityBenches}</span>
          </span>
          <span className="stat-sub">Distributed across {stats.rooms?.length || 0} Rooms</span>
        </div>

        <div className="stat-card amber">
          <div className="stat-header">
            <span className="stat-label">Hall Capacity Utilization</span>
            <span className="stat-badge-percent">{utilization}%</span>
          </div>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${Math.min(100, utilization)}%` }}></div>
          </div>
          <span className="stat-sub">{totalAllocatedStudents} of {totalCapacitySeats} desk seats filled</span>
        </div>
      </div>
    </div>
  );
}
