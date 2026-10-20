import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Sparkles,
  Building2,
  Layers,
  BookOpen,
  AlertCircle,
  Settings,
  Clock,
  Calendar,
  CheckCircle2,
  LayoutTemplate,
  Sliders,
} from 'lucide-react';

export default function PlanGenerator({
  examType,
  setExamType,
  groups,
  setGroups,
  rooms,
  setRooms,
  departments,
  onGenerate,
  loading,
  error,
}) {
  const [examSession, setExamSession] = useState('MORNING (10:00 AM - 01:00 PM)');
  const [examDate, setExamDate] = useState('2026-11-15');

  const handleAddGroup = () => {
    const depts = ['CO', 'IT', 'AI', 'ECS'];
    const nextDept = depts[groups.length % depts.length] || 'CO';
    const defaultSubjects = {
      CO: 'DBMS - Database Management Systems',
      IT: 'WT - Web Technologies',
      AI: 'ML - Machine Learning & Neural Networks',
      ECS: 'CNS - Cryptography & Network Security',
    };

    setGroups([
      ...groups,
      {
        department: nextDept,
        division: 'A',
        subject: defaultSubjects[nextDept] || 'DBMS',
      },
    ]);
  };

  const handleRemoveGroup = (index) => {
    if (groups.length <= 1) return;
    setGroups(groups.filter((_, i) => i !== index));
  };

  const handleUpdateGroup = (index, field, value) => {
    const updated = [...groups];
    updated[index] = { ...updated[index], [field]: value };
    setGroups(updated);
  };

  const handleAddRoom = () => {
    const nextNum = 101 + rooms.length;
    setRooms([...rooms, { roomName: `Hall ${nextNum}`, rows: 10, cols: 3, capacity: 30 }]);
  };

  const handleRemoveRoom = (index) => {
    if (rooms.length <= 1) return;
    setRooms(rooms.filter((_, i) => i !== index));
  };

  const handleUpdateRoom = (index, field, value) => {
    const updated = [...rooms];
    const room = { ...updated[index] };

    if (field === 'rows') {
      room.rows = Math.max(1, Number(value) || 1);
      room.capacity = room.rows * (room.cols || 3);
    } else if (field === 'cols') {
      room.cols = Math.max(1, Number(value) || 1);
      room.capacity = (room.rows || 10) * room.cols;
    } else {
      room[field] = value;
    }

    updated[index] = room;
    setRooms(updated);
  };

  // Preset Configurations for standard university exam halls
  const applyPreset = (presetType) => {
    if (presetType === '2-HALL') {
      setRooms([
        { roomName: 'Hall 101', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 102', rows: 10, cols: 3, capacity: 30 },
      ]);
    } else if (presetType === '3-HALL') {
      setRooms([
        { roomName: 'Hall 101', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 102', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 103', rows: 10, cols: 3, capacity: 30 },
      ]);
    } else if (presetType === '5-HALL') {
      setRooms([
        { roomName: 'Hall 101', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 102', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 103', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 201', rows: 10, cols: 3, capacity: 30 },
        { roomName: 'Hall 202', rows: 10, cols: 3, capacity: 30 },
      ]);
    }
  };

  // Helper to get student count in MongoDB for this dept and div
  const getDeptCount = (dept, div) => {
    const found = (departments || []).find(
      (d) =>
        d.department.toUpperCase() === (dept || '').toUpperCase() &&
        d.division.toUpperCase() === (div || 'A').toUpperCase()
    );
    return found ? found.count : null;
  };

  const totalBenches = rooms.reduce(
    (sum, r) => sum + (Number(r.rows || 10) * Number(r.cols || 3)),
    0
  );
  const totalSeats = totalBenches * 2;

  return (
    <div className="glass-card plan-generator-card">
      {/* Card Header */}
      <div className="card-title-row">
        <div className="card-title">
          <Settings size={20} color="#38bdf8" />
          <span>Examination Session Parameters</span>
        </div>
        <span className="badge-official">Official COE Config</span>
      </div>

      {error && (
        <div className="alert-box error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Exam Name / Title & Session */}
      <div className="form-group">
        <label className="form-label">
          <BookOpen size={14} color="#94a3b8" />
          <span>Official Examination Title</span>
        </label>
        <input
          type="text"
          className="form-input"
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
          placeholder="e.g. End Semester Examination - Academic Year 2026-27"
        />
      </div>

      {/* Examination Session & Time */}
      <div className="form-row-2">
        <div className="form-group">
          <label className="form-label">
            <Clock size={13} color="#94a3b8" />
            <span>Exam Timing / Shift</span>
          </label>
          <select
            className="form-select"
            value={examSession}
            onChange={(e) => setExamSession(e.target.value)}
          >
            <option value="MORNING (10:00 AM - 01:00 PM)">Morning Session (10:00 AM - 1:00 PM)</option>
            <option value="AFTERNOON (02:00 PM - 05:00 PM)">Afternoon Session (2:00 PM - 5:00 PM)</option>
            <option value="EVENING (05:30 PM - 07:30 PM)">Evening / Remedial (5:30 PM - 7:30 PM)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">
            <Calendar size={13} color="#94a3b8" />
            <span>Examination Date</span>
          </label>
          <input
            type="date"
            className="form-input"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
        </div>
      </div>

      {/* 2. Participating Branch Groups */}
      <div className="section-divider">
        <div className="section-header-row">
          <div>
            <label className="form-label" style={{ marginBottom: 0 }}>
              <Layers size={14} color="#94a3b8" />
              <span>Interleaved Branch Groups (Dual-Seater Desks)</span>
            </label>
            <span className="section-subtext">
              Seat 1 & Seat 2 alternate branches to eliminate copying
            </span>
          </div>
          <button type="button" onClick={handleAddGroup} className="btn btn-sm btn-secondary">
            <Plus size={13} /> Add Branch
          </button>
        </div>

        <div className="groups-list">
          {groups.map((group, idx) => {
            const count = getDeptCount(group.department, group.division);
            const isLeft = idx % 2 === 0;

            return (
              <div key={idx} className={`group-row-item ${isLeft ? 'seat-left' : 'seat-right'}`}>
                <div className="group-seat-indicator">
                  <span className={`seat-badge ${isLeft ? 'seat-1' : 'seat-2'}`}>
                    {isLeft ? 'Seat 1 (Left Desk)' : 'Seat 2 (Right Desk)'}
                  </span>
                  {count !== null && (
                    <span className="count-pill">
                      <b>{count}</b> Candidates in MongoDB
                    </span>
                  )}
                </div>

                <div className="group-fields-grid">
                  <div>
                    <label className="field-label">Branch / Dept</label>
                    <select
                      className="form-select"
                      value={group.department}
                      onChange={(e) => handleUpdateGroup(idx, 'department', e.target.value)}
                    >
                      <option value="CO">CO - Computer Engineering</option>
                      <option value="IT">IT - Information Technology</option>
                      <option value="AI">AI - Artificial Intelligence & Data Science</option>
                      <option value="ECS">ECS - Electronics & Computer Science</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">Division</label>
                    <select
                      className="form-select"
                      value={group.division}
                      onChange={(e) => handleUpdateGroup(idx, 'division', e.target.value)}
                    >
                      <option value="A">Division A</option>
                      <option value="B">Division B</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">Subject Code / Title</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. DBMS / WT / ML"
                      value={group.subject}
                      onChange={(e) => handleUpdateGroup(idx, 'subject', e.target.value)}
                    />
                  </div>

                  {groups.length > 1 && (
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveGroup(idx)}
                        className="delete-btn"
                        title="Remove Branch"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Examination Halls & Capacity */}
      <div className="section-divider">
        <div className="section-header-row">
          <div>
            <label className="form-label" style={{ marginBottom: 0 }}>
              <Building2 size={14} color="#94a3b8" />
              <span>Assigned Examination Halls / Blocks</span>
            </label>
            <span className="hall-summary-meta">
              Total Capacity: <b>{totalBenches}</b> Benches ({totalSeats} Desks)
            </span>
          </div>
          <button type="button" onClick={handleAddRoom} className="btn btn-sm btn-secondary">
            <Plus size={13} /> Add Hall
          </button>
        </div>

        {/* Quick Presets */}
        <div className="presets-bar">
          <span className="presets-label">Quick Presets:</span>
          <button
            type="button"
            className="preset-btn"
            onClick={() => applyPreset('2-HALL')}
          >
            2 Halls (60 Benches)
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => applyPreset('3-HALL')}
          >
            3 Halls (90 Benches)
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => applyPreset('5-HALL')}
          >
            5 Halls (150 Benches)
          </button>
        </div>

        <div className="rooms-list">
          {rooms.map((room, idx) => {
            const r = room.rows || 10;
            const c = room.cols || 3;
            const cap = r * c;

            return (
              <div key={idx} className="room-config-card">
                <div className="room-card-header">
                  <input
                    type="text"
                    className="form-input room-name-input"
                    value={room.roomName}
                    onChange={(e) => handleUpdateRoom(idx, 'roomName', e.target.value)}
                    placeholder="Hall Name (e.g. Hall 101)"
                  />
                  <div className="room-cap-badge">
                    <span>{cap} Benches ({cap * 2} Seats)</span>
                  </div>
                  {rooms.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRoom(idx)}
                      className="delete-btn-sm"
                      title="Remove Hall"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="room-dim-row">
                  <div className="dim-input-group">
                    <span className="dim-label">Rows</span>
                    <input
                      type="number"
                      min="1"
                      max="25"
                      className="form-input dim-input"
                      value={r}
                      onChange={(e) => handleUpdateRoom(idx, 'rows', e.target.value)}
                    />
                  </div>
                  <span className="dim-times">&times;</span>
                  <div className="dim-input-group">
                    <span className="dim-label">Columns</span>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      className="form-input dim-input"
                      value={c}
                      onChange={(e) => handleUpdateRoom(idx, 'cols', e.target.value)}
                    />
                  </div>
                  <span className="dim-caption">Standard University Block: 10 &times; 3</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        id="tour-generate-btn"
        type="button"
        onClick={onGenerate}
        disabled={loading}
        className="btn btn-primary btn-generate-main"
      >
        <Sparkles size={18} />
        <span>{loading ? 'Computing Serpentine Allocation Engine...' : 'Generate Seating Plan'}</span>
      </button>
    </div>
  );
}
