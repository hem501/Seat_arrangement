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

export const DEPARTMENT_SUBJECTS = {
  CO: [
    'DBMS - Database Management Systems',
    'OS - Operating Systems',
    'CN - Computer Networks',
    'TCS - Theoretical Computer Science',
    'SPCC - System Programming & Compiler Construction',
    'DS - Data Structures & Algorithms',
    'SE - Software Engineering',
  ],
  IT: [
    'WT - Web Technologies',
    'CNS - Cryptography & Network Security',
    'DAA - Design & Analysis of Algorithms',
    'AI - Artificial Intelligence',
    'BCC - Big Data & Cloud Computing',
    'SEPM - Software Engineering & Project Management',
    'DSA - Data Structures & Algorithms',
  ],
  AI: [
    'ML - Machine Learning & Neural Networks',
    'DL - Deep Learning',
    'NLP - Natural Language Processing',
    'CV - Computer Vision',
    'BDA - Big Data Analytics',
    'DS - Data Science with Python',
  ],
  ECS: [
    'CNS - Cryptography & Network Security',
    'VLSI - VLSI Design & Technology',
    'ES - Embedded Systems & RTOS',
    'IOT - Internet of Things',
    'DSP - Digital Signal Processing',
    'COA - Computer Organization & Architecture',
  ],
  ME: [
    'ROB - Robotics & Automation',
    'MTR - Mechatronics Systems Design',
    'ACT - Sensors & Actuators',
    'PLC - PLC & Industrial Automation',
    'CAD - CAD/CAM & Digital Manufacturing',
    'MEMS - Micro Electro Mechanical Systems',
  ],
};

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
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('13:00');
  const [examSession, setExamSession] = useState('10:00 AM - 01:00 PM');
  const [examDate, setExamDate] = useState('2026-11-15');

  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    const h = parseInt(parts[0], 10);
    const m = parts[1];
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(h12)}:${m} ${period}`;
  };

  const handleStartTimeChange = (val) => {
    setStartTime(val);
    setExamSession(`${formatTime12h(val)} - ${formatTime12h(endTime)}`);
  };

  const handleEndTimeChange = (val) => {
    setEndTime(val);
    setExamSession(`${formatTime12h(startTime)} - ${formatTime12h(val)}`);
  };

  const handleAddGroup = () => {
    const depts = ['CO', 'IT', 'AI', 'ECS', 'ME'];
    const nextDept = depts[groups.length % depts.length] || 'CO';
    const defaultSubjects = {
      CO: 'DBMS - Database Management Systems',
      IT: 'WT - Web Technologies',
      AI: 'ML - Machine Learning & Neural Networks',
      ECS: 'CNS - Cryptography & Network Security',
      ME: 'ROB - Robotics & Mechatronics Systems',
    };

    setGroups([
      ...groups,
      {
        department: nextDept,
        division: 'A',
        subject: defaultSubjects[nextDept] || 'ROB',
      },
    ]);
  };

  const handleRemoveGroup = (index) => {
    if (groups.length <= 1) return;
    setGroups(groups.filter((_, i) => i !== index));
  };

  const handleUpdateGroup = (index, field, value) => {
    const updated = [...groups];
    if (field === 'department') {
      const defaultSub = (DEPARTMENT_SUBJECTS[value] && DEPARTMENT_SUBJECTS[value][0]) || 'Core Subject';
      updated[index] = {
        ...updated[index],
        department: value,
        subject: defaultSub,
        isCustomSubject: false,
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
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
          <Settings size={20} color="#1e40af" />
          <span>Examination Session Parameters</span>
        </div>
      </div>

      {error && (
        <div className="alert-box error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Official Examination Title */}
      <div className="form-group">
        <label className="form-label">
          <BookOpen size={13} color="#94a3b8" />
          <span>Official Examination Title</span>
        </label>
        <select
          className="form-select"
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
        >
          <option value="End Sem">End Sem</option>
          <option value="IAT-1">IAT-1</option>
          <option value="IAT-2">IAT-2</option>
        </select>
      </div>

      {/* 2. Custom Exam Timing & Examination Date side-by-side */}
      <div className="timing-date-grid">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            <Clock size={13} color="#94a3b8" />
            <span>Custom Exam Timing</span>
          </label>
          <div className="custom-time-setter-row">
            <div className="time-picker-item">
              <span className="time-picker-tag">Start</span>
              <input
                type="time"
                className="form-input time-picker-input"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
              />
            </div>
            <span className="time-separator">&ndash;</span>
            <div className="time-picker-item">
              <span className="time-picker-tag">End</span>
              <input
                type="time"
                className="form-input time-picker-input"
                value={endTime}
                onChange={(e) => handleEndTimeChange(e.target.value)}
              />
            </div>
          </div>
          <span className="field-hint">Shift: <b>{examSession}</b></span>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            <Calendar size={13} color="#94a3b8" />
            <span style={{ whiteSpace: 'nowrap' }}>Examination Date</span>
          </label>
          <input
            type="date"
            className="form-input"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
        </div>
      </div>

      {/* 3. Participating Branch Groups */}
      <div className="section-divider">
        <div className="section-header-row">
          <div>
            <label className="form-label" style={{ marginBottom: 0 }}>
              <Layers size={14} color="#94a3b8" />
              <span>Branch Groups</span>
            </label>
            <span className="section-subtext">
              Alternating branch seating
            </span>
          </div>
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
                      <option value="ME">ME - Mechatronics Engineering</option>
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
                    {(() => {
                      const deptList = DEPARTMENT_SUBJECTS[group.department] || [];
                      const isPredefined = deptList.includes(group.subject);
                      const isCustom = group.isCustomSubject || (!isPredefined && Boolean(group.subject));

                      return (
                        <>
                          <select
                            className="form-select"
                            value={isCustom ? '__CUSTOM__' : group.subject}
                            onChange={(e) => {
                              if (e.target.value === '__CUSTOM__') {
                                handleUpdateGroup(idx, 'isCustomSubject', true);
                              } else {
                                handleUpdateGroup(idx, 'isCustomSubject', false);
                                handleUpdateGroup(idx, 'subject', e.target.value);
                              }
                            }}
                          >
                            {deptList.map((sub) => (
                              <option key={sub} value={sub}>
                                {sub}
                              </option>
                            ))}
                            <option value="__CUSTOM__">+ Other / Enter Custom Subject</option>
                          </select>

                          {isCustom && (
                            <input
                              type="text"
                              className="form-input"
                              style={{ marginTop: '6px' }}
                              placeholder="Type custom subject code & title..."
                              value={group.subject === '__CUSTOM__' ? '' : group.subject}
                              onChange={(e) => handleUpdateGroup(idx, 'subject', e.target.value)}
                              autoFocus
                            />
                          )}
                        </>
                      );
                    })()}
                  </div>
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
              <span>Examination Halls</span>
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
        <Layers size={18} />
        <span>{loading ? 'Generating Seating Arrangement...' : 'Generate Seating Plan'}</span>
      </button>
    </div>
  );
}
