import React from 'react';
import {
  Users,
  Armchair,
  Building2,
  CheckCircle2,
} from 'lucide-react';

export default function AnalyticsBar({ result, totalDbStudents }) {
  if (!result) {
    return (
      <div className="stats-container no-print" id="tour-analytics-bar">
        <div className="stats-grid">
          <div className="stat-card cyan">
            <div className="stat-header">
              <span className="stat-label">Enrolled Candidates</span>
              <Users size={18} color="#1e40af" />
            </div>
            <span className="stat-value">{totalDbStudents || 290}</span>
            <span className="stat-sub">Across Registered Engineering Departments</span>
          </div>

          <div className="stat-card purple">
            <div className="stat-header">
              <span className="stat-label">Academic Departments</span>
              <Building2 size={18} color="#1e40af" />
            </div>
            <span className="stat-value">4 Departments</span>
            <span className="stat-sub">CO, IT, AI, ECS</span>
          </div>

          <div className="stat-card emerald">
            <div className="stat-header">
              <span className="stat-label">Default Block Setup</span>
              <Armchair size={18} color="#1e40af" />
            </div>
            <span className="stat-value">10 Rows &times; 3 Cols</span>
            <span className="stat-sub">Standard 30 Benches (60 Seats / Hall)</span>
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
    stats = {},
  } = result;

  const roomCount = stats.rooms?.length || Object.keys(result.allocations || {}).length || 0;

  return (
    <div className="stats-container no-print" id="tour-analytics-bar">
      {/* Clean Organizational KPI Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card cyan">
          <div className="stat-header">
            <span className="stat-label">Registered Examinees</span>
            <Users size={18} color="#1e40af" />
          </div>
          <span className="stat-value">{totalEligibleStudents}</span>
          <span className="stat-sub">Candidates scheduled for examination</span>
        </div>

        <div className="stat-card emerald">
          <div className="stat-header">
            <span className="stat-label">Seating Allocation</span>
            <CheckCircle2 size={18} color="#166534" />
          </div>
          <span className="stat-value">{totalAllocatedStudents}</span>
          <span className="stat-sub">
            {unseatedStudents > 0 ? (
              <span style={{ color: '#dc2626', fontWeight: 600 }}>
                {unseatedStudents} unallocated (Add another hall)
              </span>
            ) : (
              <span style={{ color: '#166534', fontWeight: 600 }}>100% Candidates Allotted</span>
            )}
          </span>
        </div>

        <div className="stat-card purple">
          <div className="stat-header">
            <span className="stat-label">Examination Blocks & Benches</span>
            <Armchair size={18} color="#1e40af" />
          </div>
          <span className="stat-value">
            {totalAllocatedBenches} <span className="stat-denom">/ {totalCapacityBenches} Benches</span>
          </span>
          <span className="stat-sub">Across {roomCount} Examination Halls</span>
        </div>
      </div>
    </div>
  );
}
