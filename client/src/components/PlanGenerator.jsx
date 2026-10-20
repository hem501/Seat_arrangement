import React from 'react';
import { Plus, Trash2, Sparkles, Building2, Layers, Grid, AlertCircle } from 'lucide-react';

export default function PlanGenerator({
  examType,
  setExamType,
  groups,
  setGroups,
  rooms,
  setRooms,
  departments,
  autoFillOtherBranch = true,
  setAutoFillOtherBranch,
  fillerBranch = 'AUTO',
  setFillerBranch,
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
        subject: groups.length === 0 ? 'DBMS' : groups.length === 1 ? 'WT' : 'ML',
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
    <div className="glass-card">
      <div className="card-title-row">
        <div className="card-title">
          <Layers size={18} color="#4f46e5" />
          <span>Exam Configuration</span>
        </div>
      </div>

      {error && (
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '6px',
            padding: '10px 12px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#f87171',
            fontSize: '13px',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Exam Type */}
      <div className="form-group">
        <label className="form-label">Exam Type / Examination</label>
        <select
          className="form-select"
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
        >
          <option value="IA-1 (Internal Assessment 1)">IA-1 (Internal Assessment 1)</option>
          <option value="IA-2 (Internal Assessment 2)">IA-2 (Internal Assessment 2)</option>
          <option value="Semester End Examination (Final)">Semester End Examination (Final)</option>
          <option value="Remedial / Re-Exam">Remedial / Re-Exam</option>
        </select>
      </div>

      {/* Space Saver / Auto-Fill Option */}
      <div
        style={{
          background: '#0d1322',
          border: '1px solid #1f293d',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '16px',
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            fontWeight: 600,
            color: '#e2e8f0',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={autoFillOtherBranch}
            onChange={(e) => setAutoFillOtherBranch && setAutoFillOtherBranch(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: '#4f46e5' }}
          />
          <span>Occupy Empty Column Spaces with Other Branch</span>
        </label>
        <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', marginLeft: '24px' }}>
          When IT roll numbers finish before CE, automatically fills empty seats with students from another branch (e.g. AI / ECS) to save hall space.
        </p>

        {autoFillOtherBranch && (
          <div style={{ marginTop: '10px', marginLeft: '24px' }}>
            <label className="form-label" style={{ fontSize: '11px' }}>
              Filler Branch
            </label>
            <select
              className="form-select"
              style={{ padding: '5px 8px', fontSize: '12px' }}
              value={fillerBranch}
              onChange={(e) => setFillerBranch && setFillerBranch(e.target.value)}
            >
              <option value="AUTO">Auto (Next Available from MongoDB: AI / ECS)</option>
              <option value="AI">AI (Artificial Intelligence - ML)</option>
              <option value="ECS">ECS (Electronics &amp; CS)</option>
            </select>
          </div>
        )}
      </div>

      {/* Groups Section */}
      <div style={{ marginTop: '20px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <label className="form-label" style={{ margin: 0 }}>
            Exam Groups ({groups.length})
          </label>
          <button
            type="button"
            onClick={handleAddGroup}
            className="btn btn-sm btn-secondary"
            style={{ fontSize: '11px', padding: '4px 8px' }}
          >
            <Plus size={13} /> Add Group
          </button>
        </div>

        {groups.map((group, idx) => {
          const count = getDeptCount(group.department, group.division);
          return (
            <div key={idx} className="sub-card">
              <div className="sub-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="sub-card-badge">Group {idx + 1}</span>
                  {count !== null && (
                    <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>
                      &bull; {count} in DB
                    </span>
                  )}
                </div>
                {groups.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(idx)}
                    className="delete-btn"
                    title="Remove Group"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="inputs-row" style={{ marginBottom: '8px' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '11px' }}>Dept</label>
                  <select
                    className="form-select"
                    style={{ padding: '6px 10px', fontSize: '13px' }}
                    value={group.department}
                    onChange={(e) => handleUpdateGroup(idx, 'department', e.target.value)}
                  >
                    <option value="CO">CO (Computer / CE)</option>
                    <option value="IT">IT (Info Tech)</option>
                    <option value="AI">AI (Artificial Intel)</option>
                    <option value="ECS">ECS (Elec & CS)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '11px' }}>Division</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ padding: '6px 10px', fontSize: '13px' }}
                    value={group.division}
                    onChange={(e) => handleUpdateGroup(idx, 'division', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Subject Name</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ padding: '6px 10px', fontSize: '13px' }}
                  placeholder="e.g. DBMS, WT, ML..."
                  value={group.subject}
                  onChange={(e) => handleUpdateGroup(idx, 'subject', e.target.value)}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Rooms Section (with Rows & Columns configuration for Serpentine Grid) */}
      <div style={{ marginTop: '20px', marginBottom: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div>
            <label className="form-label" style={{ margin: 0 }}>
              Classrooms & Grid Sizes ({rooms.length})
            </label>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
              Capacity: {totalBenches} Benches ({totalSeats} Seats)
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddRoom}
            className="btn btn-sm btn-secondary"
            style={{ fontSize: '11px', padding: '4px 8px' }}
          >
            <Plus size={13} /> Add Room
          </button>
        </div>

        {rooms.map((room, idx) => {
          const r = room.rows || 4;
          const c = room.cols || 3;
          const cap = r * c;

          return (
            <div
              key={idx}
              style={{
                background: '#0d1322',
                border: '1px solid #1f293d',
                borderRadius: '8px',
                padding: '10px 12px',
                marginBottom: '10px',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 2, padding: '6px 10px', fontSize: '13px', fontWeight: 600 }}
                  value={room.roomName}
                  placeholder="Room Name"
                  onChange={(e) => handleUpdateRoom(idx, 'roomName', e.target.value)}
                />
                <span
                  style={{
                    fontSize: '11px',
                    color: '#38bdf8',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {cap} Benches
                </span>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRoom(idx)}
                    className="delete-btn"
                    title="Remove Room"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '10px', margin: '0 0 2px 0' }}>
                    Rows
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    className="form-input"
                    style={{ padding: '5px 8px', fontSize: '12px' }}
                    value={r}
                    onChange={(e) => handleUpdateRoom(idx, 'rows', e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '10px', margin: '0 0 2px 0' }}>
                    Columns
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-input"
                    style={{ padding: '5px 8px', fontSize: '12px' }}
                    value={c}
                    onChange={(e) => handleUpdateRoom(idx, 'cols', e.target.value)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Generate Action Button */}
      <button
        id="tour-generate-btn"
        type="button"
        onClick={onGenerate}
        disabled={loading}
        className="btn btn-primary"
        style={{ width: '100%', padding: '12px 18px', fontSize: '15px' }}
      >
        <Sparkles size={18} />
        {loading ? 'Interleaving Serpentine Grid...' : 'Generate Seating Plan'}
      </button>
    </div>
  );
}
