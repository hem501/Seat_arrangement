import React, { useState } from 'react';
import {
  Search,
  Building2,
  LayoutGrid,
  DoorOpen,
  MapPin,
  X,
} from 'lucide-react';

// Abbreviate subjects to clean short forms (e.g. "DBMS - Database Management Systems" -> "DBMS")
const getSubjectAbbr = (subject) => {
  if (!subject) return 'EXAM';
  const clean = subject.trim();
  if (clean.includes('-')) {
    return clean.split('-')[0].trim().toUpperCase();
  }
  if (clean.includes(':')) {
    return clean.split(':')[0].trim().toUpperCase();
  }
  if (clean.length <= 6) {
    return clean.toUpperCase();
  }
  const words = clean.split(/\s+/);
  if (words.length > 1) {
    return words.map((w) => w[0]).join('').toUpperCase();
  }
  return clean.slice(0, 5).toUpperCase();
};

export default function BenchView({ allocations, roomGrids, examType, summary, groups = [] }) {
  const [selectedRoom, setSelectedRoom] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const roomNames = Object.keys(allocations || {});
  const activeRoom = selectedRoom && roomNames.includes(selectedRoom) ? selectedRoom : roomNames[0] || '';
  const activeRooms = activeRoom ? [activeRoom] : [];
  const query = searchQuery.trim().toLowerCase();

  // Locate candidate across all rooms if search query matches
  let foundCandidate = null;
  if (query) {
    for (const rName of roomNames) {
      const benches = allocations[rName] || [];
      for (const b of benches) {
        if (
          b.student1 &&
          ((b.student1.rollNo && b.student1.rollNo.toLowerCase().includes(query)) ||
            (b.student1.name && b.student1.name.toLowerCase().includes(query)))
        ) {
          foundCandidate = {
            student: b.student1,
            room: rName,
            benchNo: b.benchNo,
            row: b.row,
            col: b.col,
            seat: 'Seat 1 (Left)',
          };
          break;
        }
        if (
          b.student2 &&
          ((b.student2.rollNo && b.student2.rollNo.toLowerCase().includes(query)) ||
            (b.student2.name && b.student2.name.toLowerCase().includes(query)))
        ) {
          foundCandidate = {
            student: b.student2,
            room: rName,
            benchNo: b.benchNo,
            row: b.row,
            col: b.col,
            seat: 'Seat 2 (Right)',
          };
          break;
        }
      }
      if (foundCandidate) break;
    }
  }

  if (!allocations || Object.keys(allocations).length === 0) {
    return (
      <div className="glass-card empty-state-box">
        <LayoutGrid size={52} color="#64748b" style={{ margin: '0 auto 16px' }} />
        <h3 className="empty-state-title">No Examination Seating Generated Yet</h3>
        <p className="empty-state-desc">
          Configure the examination parameters on the left and click <b>"Generate Seating Plan"</b> to compute
          the multi-branch interleaved serpentine layout across your classrooms.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card bench-view-card">
      {/* Title & Live Control Bar */}
      <div className="bench-view-header">
        <div>
          <div className="card-title">
            <LayoutGrid size={20} color="#1e40af" />
            <span>Classroom 2D Seating Layout</span>
          </div>
          <p className="exam-summary-subtitle">
            {summary} &bull; <b style={{ color: '#0f172a' }}>{examType}</b>
          </p>
        </div>

        <div className="bench-controls-row">
          {/* Real-time Search with Bench Highlighting */}
          <div className="search-input-wrapper">
            <Search size={15} color="#94a3b8" className="search-icon" />
            <input
              type="text"
              className="form-input search-bench-input"
              placeholder="Locate student by roll no or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Instant Seat Locator Banner */}
      {foundCandidate && (
        <div className="candidate-locator-banner">
          <div className="locator-info">
            <MapPin size={18} color="#10b981" />
            <div>
              <span className="locator-title">
                Candidate Located: <b>{foundCandidate.student.name}</b> (<code>{foundCandidate.student.rollNo}</code>)
              </span>
              <span className="locator-sub">
                Hall: <b>{foundCandidate.room}</b> &bull; Desk: <b>#{foundCandidate.benchNo}</b> &bull; Position: Row{' '}
                {foundCandidate.row}, Col {foundCandidate.col} ({foundCandidate.seat})
              </span>
            </div>
          </div>
          {activeRoom !== foundCandidate.room && (
            <button
              onClick={() => setSelectedRoom(foundCandidate.room)}
              className="btn btn-sm btn-success"
            >
              Switch to {foundCandidate.room}
            </button>
          )}
        </div>
      )}

      {/* Classroom Filter Tabs */}
      <div className="room-tabs-bar">
        {roomNames.map((r) => {
          const count = allocations[r]?.length || 0;
          return (
            <button
              key={r}
              onClick={() => setSelectedRoom(r)}
              className={`room-pill-tab ${activeRoom === r ? 'active' : ''}`}
            >
              <Building2 size={14} />
              <span>{r} ({count} Benches)</span>
            </button>
          );
        })}
      </div>

      {/* Classroom Grid Presentations */}
      {activeRooms.map((roomName) => {
        const benches = allocations[roomName] || [];
        const gridData = roomGrids ? roomGrids[roomName] : null;
        const rowsCount = gridData?.rows || 10;
        const colsCount = gridData?.cols || 3;
        const gridMatrix = gridData?.grid || null;

        const totalStudentsInRoom = benches.reduce(
          (sum, b) => sum + (b.student1 ? 1 : 0) + (b.student2 ? 1 : 0),
          0
        );

        return (
          <div key={roomName} className="classroom-section-box">
            {/* Hall Header Bar */}
            <div className="classroom-header-bar">
              <div className="hall-name-group">
                <Building2 size={18} color="#1e40af" />
                <span className="hall-name-text">{roomName}</span>
                <span className="hall-meta-pill">
                  {rowsCount} Rows &times; {colsCount} Columns &bull; {benches.length} Benches &bull; {totalStudentsInRoom} Candidates
                </span>
              </div>
            </div>

            {/* Visual Classroom Arena */}
            {gridMatrix && (
              <div className="classroom-arena">
                <div className="classroom-arena-inner">
                  {/* Front Blackboard & Stage */}
                  <div className="blackboard-bar">
                    <div className="door-indicator left">
                      <DoorOpen size={13} /> Entrance
                    </div>
                    <div className="blackboard-title">
                      <span className="chalk-bold">BLACKBOARD / INSTRUCTOR STAGE</span>
                    </div>
                    <div className="door-indicator right">
                      <DoorOpen size={13} /> Exit
                    </div>
                  </div>

                  {/* Column Direction Headers */}
                  <div
                    className="arena-columns-header"
                    style={{ gridTemplateColumns: `52px repeat(${colsCount}, minmax(180px, 1fr))` }}
                  >
                    <div></div>
                    {Array.from({ length: colsCount }).map((_, cIdx) => (
                      <div key={cIdx} className="column-direction-header">
                        <div className="col-title-row">
                          <span>Column {cIdx + 1}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desks Matrix */}
                  <div className="arena-grid-rows">
                    {gridMatrix.map((rowCells, rIdx) => (
                      <div
                        key={rIdx}
                        className="arena-grid-row"
                        style={{ gridTemplateColumns: `52px repeat(${colsCount}, minmax(180px, 1fr))` }}
                      >
                      {/* Left Row Indicator */}
                      <div className="row-indicator-label">
                        Row {rIdx + 1}
                      </div>

                      {/* Desks in this Row */}
                      {rowCells.map((bench, cIdx) => {
                        if (!bench) {
                          return (
                            <div key={cIdx} className="desk-empty-slot">
                              <span>Empty Slot</span>
                            </div>
                          );
                        }

                        const s1 = bench.student1;
                        const s2 = bench.student2;

                        const matchS1 =
                          query &&
                          s1 &&
                          ((s1.rollNo && s1.rollNo.toLowerCase().includes(query)) ||
                            (s1.name && s1.name.toLowerCase().includes(query)));
                        const matchS2 =
                          query &&
                          s2 &&
                          ((s2.rollNo && s2.rollNo.toLowerCase().includes(query)) ||
                            (s2.name && s2.name.toLowerCase().includes(query)));
                        const isHighlighted = matchS1 || matchS2;

                        return (
                          <div
                            key={cIdx}
                            className={`desk-workstation ${isHighlighted ? 'bench-highlighted' : ''}`}
                          >
                            {/* Desk Top Bar */}
                            <div className="desk-tag-bar">
                              <span className="desk-bench-id">Desk #{bench.benchNo}</span>
                              <span className="desk-grid-coords">R{bench.row}:C{bench.col}</span>
                            </div>

                            {/* 2-Seat Bench Split */}
                            <div className="desk-seats-split">
                              {/* Seat 1 (Left Desk) */}
                              <div className={`seat-half seat-1 ${matchS1 ? 'match' : ''}`}>
                                {s1 ? (
                                  <>
                                    <div className="seat-badge-abbr s1">
                                      {getSubjectAbbr(s1.subject)} ({s1.department || 'CO'})
                                    </div>
                                    <span className="seat-roll-text">{s1.rollNo}</span>
                                    <span className="seat-name-text" title={s1.name}>
                                      {s1.name}
                                    </span>
                                  </>
                                ) : (
                                  <span className="seat-vacant">Vacant</span>
                                )}
                              </div>

                              {/* Seat 2 (Right Desk) */}
                              <div className={`seat-half seat-2 ${matchS2 ? 'match' : ''}`}>
                                {s2 ? (
                                  <>
                                    <div className="seat-badge-abbr s2">
                                      {getSubjectAbbr(s2.subject)} ({s2.department || 'IT'})
                                    </div>
                                    <span className="seat-roll-text">{s2.rollNo}</span>
                                    <span className="seat-name-text" title={s2.name}>
                                      {s2.name}
                                    </span>
                                  </>
                                ) : (
                                  <span className="seat-vacant">Vacant</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
