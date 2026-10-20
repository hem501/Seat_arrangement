import React from 'react';
import { Plus, Trash2, Sparkles, Building2, Layers, BookOpen, AlertCircle, Settings, CheckCircle2 } from 'lucide-react';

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
  const handleAddGroup = () => {
    const depts = ['CO', 'IT', 'AI', 'ECS'];
    const nextDept = depts[groups.length % depts.length] || 'CO';
    setGroups([
      ...groups,
      {
        department: nextDept,
        division: 'A',
        subject: groups.length === 0 ? 'DBMS' : groups.length === 1 ? 'WT' : groups.length === 2 ? 'ML' : 'CNS',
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
    setRooms([...rooms, { roomName: `Room ${nextNum}`, rows: 10, cols: 3, capacity: 30 }]);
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
          <span>Session Parameters</span>
        </div>
        <span className="badge-official">Official Config</span>
      </div>

      {error && (
        <div className="alert-box error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Exam Name / Title */}
      <div className="form-group">
        <label className="form-label">
          <BookOpen size={14} color="#94a3b8" />
          <span>Examination Header Title</span>
        </label>
        <input
          type="text"
          className="form-input"
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
          placeholder="e.g. End Semester Examination - May 2027"
        />
      </div>

      {/* 2. Participating Branch Groups */}
      <div className="section-divider">
        <div className="section-header-row">
          <label className="form-label" style={{ marginBottom: 0 }}>
            <Layers size={14} color="#94a3b8" />
            <span>Participating Exam Groups (Interleaved)</span>
          </label>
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
                    {isLeft ? 'Seat 1 (Left)' : 'Seat 2 (Right)'}
                  </span>
                  {count !== null && (
                    <span className="count-pill">
                      {count} Candidates in DB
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
                      <option value="CO">CO (Computer Engg)</option>
                      <option value="IT">IT (Information Tech)</option>
                      <option value="AI">AI (Artificial Intelligence)</option>
                      <option value="ECS">ECS (Electronics & CS)</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">Div</label>
                    <select
                      className="form-select"
                      value={group.division}
                      onChange={(e) => handleUpdateGroup(idx, 'division', e.target.value)}
                    >
                      <option value="A">Div A</option>
                      <option value="B">Div B</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">Subject Code / Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. DBMS / WT"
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
              <span>Assigned Examination Halls</span>
            </label>
            <span className="hall-summary-meta">
              Total Block: {totalBenches} Benches ({totalSeats} Seats Capacity)
            </span>
          </div>
          <button type="button" onClick={handleAddRoom} className="btn btn-sm btn-secondary">
            <Plus size={13} /> Add Hall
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
                    placeholder="Room Name"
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
                      max="20"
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
                  <span className="dim-caption">Default Standard: 10 &times; 3</span>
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
        <span>{loading ? 'Computing Serpentine Allocations...' : 'Generate Seating Plan'}</span>
      </button>
    </div>
  );
}
