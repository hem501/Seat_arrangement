import React from 'react';
import { Users, Armchair, Building2, CheckCircle2 } from 'lucide-react';

export default function AnalyticsBar({ result, totalDbStudents }) {
  if (!result) {
    return (
      <div className="stats-grid no-print">
        <div className="stat-card cyan">
          <span className="stat-label">Total in Database</span>
          <span className="stat-value">{totalDbStudents || 290}</span>
          <span className="stat-sub">MongoDB records</span>
        </div>
        <div className="stat-card purple">
          <span className="stat-label">Departments</span>
          <span className="stat-value">4</span>
          <span className="stat-sub">CO, IT, AI, ECS</span>
        </div>
        <div className="stat-card emerald">
          <span className="stat-label">Seating Engine</span>
          <span className="stat-value">Ready</span>
          <span className="stat-sub">Multi-group Interleaving</span>
        </div>
        <div className="stat-card amber">
          <span className="stat-label">Algorithm</span>
          <span className="stat-value">Active</span>
          <span className="stat-sub">2 Students / Bench</span>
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

  const totalCapacitySeats = totalCapacityBenches * 2;
  const utilization = totalCapacitySeats > 0 ? Math.round((totalAllocatedStudents / totalCapacitySeats) * 100) : 0;

  return (
    <div className="stats-grid no-print">
      <div className="stat-card cyan">
        <span className="stat-label">Eligible Students</span>
        <span className="stat-value">{totalEligibleStudents}</span>
        <span className="stat-sub">From selected groups</span>
      </div>

      <div className="stat-card emerald">
        <span className="stat-label">Allocated Students</span>
        <span className="stat-value">{totalAllocatedStudents}</span>
        <span className="stat-sub">
          {unseatedStudents > 0 ? `${unseatedStudents} unallocated` : '100% seated'}
        </span>
      </div>

      <div className="stat-card purple">
        <span className="stat-label">Benches Occupied</span>
        <span className="stat-value">
          {totalAllocatedBenches} <span style={{ fontSize: '14px', color: '#94a3b8' }}>/ {totalCapacityBenches}</span>
        </span>
        <span className="stat-sub">Across {stats.rooms?.length || 0} Rooms</span>
      </div>

      <div className="stat-card amber">
        <span className="stat-label">Room Utilization</span>
        <span className="stat-value">{utilization}%</span>
        <span className="stat-sub">Seat capacity filled</span>
      </div>
    </div>
  );
}
