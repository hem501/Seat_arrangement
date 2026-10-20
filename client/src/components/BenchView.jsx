import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Building2,
  Layers,
  ArrowDown,
  ArrowUp,
  LayoutGrid,
  List,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Compass,
  CornerDownRight,
  CornerUpRight,
} from 'lucide-react';

export default function BenchView({ allocations, roomGrids, examType, summary, groups = [] }) {
  const [selectedRoom, setSelectedRoom] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('GRID'); // 'GRID' (like image) or 'CARDS'
  const [showFlowGuide, setShowFlowGuide] = useState(true);
  const [simulationStep, setSimulationStep] = useState(null); // null when not simulating, or number 1..12
  const [isPlaying, setIsPlaying] = useState(false);
  const playTimerRef = useRef(null);

  const roomNames = Object.keys(allocations || {});
  const activeRooms = selectedRoom === 'ALL' ? roomNames : [selectedRoom];
  const query = searchQuery.trim().toLowerCase();

  // Pick first room for simulation if in simulation mode
  const currentSimRoom = selectedRoom === 'ALL' ? roomNames[0] : selectedRoom;
  const simBenches = allocations?.[currentSimRoom] || [];

  // Simulation playback handler
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setSimulationStep((prev) => {
          const maxSteps = simBenches.length || 12;
          const next = (prev === null ? 0 : prev) + 1;
          if (next > maxSteps) {
            setIsPlaying(false);
            return null;
          }
          return next;
        });
      }, 900);
    } else {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    }
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, simBenches.length]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setShowFlowGuide(true);
      if (simulationStep === null || simulationStep >= simBenches.length) {
        setSimulationStep(1);
      }
      setIsPlaying(true);
    }
  };

  const handleResetSim = () => {
    setIsPlaying(false);
    setSimulationStep(null);
  };

  if (!allocations || Object.keys(allocations).length === 0) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
        <LayoutGrid size={48} color="#64748b" style={{ margin: '0 auto 12px' }} />
        <h3 style={{ color: '#e2e8f0', marginBottom: '8px' }}>No Seating Plan Generated Yet</h3>
        <p style={{ color: '#94a3b8', fontSize: '14px', maxWidth: '440px', margin: '0 auto' }}>
          Configure your Exam Groups and Classroom dimensions on the left, then click{' '}
          <b>"Generate Seating Plan"</b> to view the visual serpentine seating arrangement.
        </p>
      </div>
    );
  }

  // Find labels for legend
  const g1 = groups[0] || { department: 'CO', subject: 'DBMS' };
  const g2 = groups[1] || { department: 'IT', subject: 'WT' };

  return (
    <div className="glass-card">
      {/* Title & Controls */}
      <div className="card-title-row" style={{ flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="card-title">
            <LayoutGrid size={20} color="#38bdf8" />
            <span>Serpentine Seating Allocation Layout</span>
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
            {summary} &bull; <b style={{ color: '#e2e8f0' }}>{examType}</b>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Flow Guide Toggle */}
          <button
            onClick={() => setShowFlowGuide(!showFlowGuide)}
            className={`btn btn-sm ${showFlowGuide ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '5px 12px', fontSize: '12px' }}
            title="Toggle Flow Step Markers on every bench"
          >
            <Compass size={14} /> Flow Guide: {showFlowGuide ? 'ON' : 'OFF'}
          </button>

          {/* View Mode Toggle */}
          <div
            style={{
              display: 'inline-flex',
              background: '#0d1322',
              borderRadius: '6px',
              padding: '3px',
              border: '1px solid #1e293b',
            }}
          >
            <button
              onClick={() => setViewMode('GRID')}
              className={`btn btn-sm ${viewMode === 'GRID' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 10px', fontSize: '12px' }}
              title="Classroom 2D Grid Layout (as in diagram)"
            >
              <LayoutGrid size={13} /> Diagram Grid
            </button>
            <button
              onClick={() => setViewMode('CARDS')}
              className={`btn btn-sm ${viewMode === 'CARDS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 10px', fontSize: '12px' }}
              title="List of Bench Cards"
            >
              <List size={13} /> Bench Cards
            </button>
          </div>

          {/* Live Search */}
          <div style={{ position: 'relative', width: '220px' }}>
            <Search
              size={16}
              color="#94a3b8"
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '34px', fontSize: '13px' }}
              placeholder="Highlight roll no or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Flow Simulation Control Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#090d16',
          border: '1px solid #1f293d',
          borderRadius: '8px',
          padding: '8px 14px',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleTogglePlay}
            className={`btn btn-sm ${isPlaying ? 'btn-secondary' : 'btn-success'}`}
            style={{ padding: '5px 12px', fontSize: '12px' }}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            {isPlaying ? 'Pause Simulation' : '▶ Animate Snake Traversal'}
          </button>

          {simulationStep !== null && (
            <button onClick={handleResetSim} className="btn btn-sm btn-secondary" style={{ padding: '5px 8px' }}>
              <RotateCcw size={13} />
            </button>
          )}

          <span style={{ fontSize: '12px', color: '#cbd5e1' }}>
            {simulationStep !== null ? (
              <span>
                Simulating: <b style={{ color: '#f59e0b' }}>Step #{simulationStep} of {simBenches.length}</b>{' '}
                (Col {Math.ceil(simulationStep / 4)}, Row {simBenches[simulationStep - 1]?.row || 1})
              </span>
            ) : (
              <span style={{ color: '#94a3b8' }}>
                Serpentine Path: <b>Col 1 (↓) &rarr; Col 2 (↑) &rarr; Col 3 (↓)</b>
              </span>
            )}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
            Room: <b style={{ color: '#e2e8f0' }}>{currentSimRoom}</b>
          </span>
        </div>
      </div>

      {/* Room Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
        <button
          onClick={() => setSelectedRoom('ALL')}
          className={`btn btn-sm ${selectedRoom === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Rooms ({roomNames.length})
        </button>
        {roomNames.map((r) => {
          const count = allocations[r]?.length || 0;
          return (
            <button
              key={r}
              onClick={() => setSelectedRoom(r)}
              className={`btn btn-sm ${selectedRoom === r ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Building2 size={13} />
              {r} ({count} benches)
            </button>
          );
        })}
      </div>

      {/* Rooms Presentation */}
      {activeRooms.map((roomName) => {
        const benches = allocations[roomName] || [];
        const gridData = roomGrids ? roomGrids[roomName] : null;
        const rowsCount = gridData?.rows || 10;
        const colsCount = gridData?.cols || 3;
        const gridMatrix = gridData?.grid || null;

        return (
          <div key={roomName} style={{ marginBottom: '36px' }}>
            {/* Room Header bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#0d1322',
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid #1e293b',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Building2 size={18} color="#38bdf8" />
                <span style={{ fontWeight: 700, fontSize: '15px' }}>{roomName}</span>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                  ({rowsCount} Rows &times; {colsCount} Columns &bull; {benches.length} Benches &bull;{' '}
                  {benches.reduce((acc, b) => acc + (b.student1 ? 1 : 0) + (b.student2 ? 1 : 0), 0)} Students)
                </span>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '12px', color: '#cbd5e1' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ArrowDown size={14} color="#38bdf8" /> Odd Cols 1, 3, 5 (Front &rarr; Back)
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ArrowUp size={14} color="#34d399" /> Even Cols 2, 4, 6 (Back &rarr; Front)
                </span>
              </div>
            </div>

            {/* VIEW MODE 1: Classroom Grid Layout matching User's Diagram */}
            {viewMode === 'GRID' && gridMatrix ? (
              <div
                style={{
                  background: '#090d16',
                  border: '1px solid #1f293d',
                  borderRadius: '12px',
                  padding: '20px',
                  overflowX: 'auto',
                }}
              >
                {/* Front of Room / Blackboard Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(90deg, #1e293b, #0f172a, #1e293b)',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    padding: '8px',
                    marginBottom: '20px',
                    color: '#94a3b8',
                    fontStyle: 'italic',
                    fontFamily: 'serif',
                    fontSize: '15px',
                    letterSpacing: '1px',
                  }}
                >
                  <span style={{ fontWeight: 'bold', color: '#e2e8f0', marginRight: '8px' }}>Front</span>
                  (Teacher's Desk &bull; Blackboard)
                </div>

                {/* Column Headers with Snake Traversal Guidance */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `80px repeat(${colsCount}, minmax(200px, 1fr))`,
                    gap: '12px',
                    marginBottom: '10px',
                    textAlign: 'center',
                  }}
                >
                  <div></div>
                  {Array.from({ length: colsCount }).map((_, cIdx) => {
                    const isEven = cIdx % 2 === 0;
                    return (
                      <div
                        key={cIdx}
                        style={{
                          fontWeight: 700,
                          fontSize: '13px',
                          color: '#f8fafc',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>Column {cIdx + 1}</span>
                          {isEven ? (
                            <span style={{ color: '#38bdf8', fontSize: '11px', display: 'inline-flex', alignItems: 'center' }}>
                              <ArrowDown size={14} />
                            </span>
                          ) : (
                            <span style={{ color: '#34d399', fontSize: '11px', display: 'inline-flex', alignItems: 'center' }}>
                              <ArrowUp size={14} />
                            </span>
                          )}
                        </div>
                        {showFlowGuide && (
                          <span style={{ fontSize: '10px', color: isEven ? '#7dd3fc' : '#6ee7b7', fontWeight: 600 }}>
                            {isEven ? 'Downwards ↓' : 'Upwards ↑'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Rows and Grid Desks */}
                {gridMatrix.map((rowCells, rIdx) => (
                  <div
                    key={rIdx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `80px repeat(${colsCount}, minmax(200px, 1fr))`,
                      gap: '12px',
                      alignItems: 'center',
                      marginBottom: '12px',
                    }}
                  >
                    {/* Row Label along the left */}
                    <div
                      style={{
                        fontStyle: 'italic',
                        fontFamily: 'serif',
                        fontSize: '14px',
                        color: '#94a3b8',
                        textAlign: 'right',
                        paddingRight: '12px',
                        fontWeight: 600,
                      }}
                    >
                      Row {rIdx + 1}
                    </div>

                    {/* Desks in this Row */}
                    {rowCells.map((bench, cIdx) => {
                      if (!bench) {
                        return (
                          <div
                            key={cIdx}
                            style={{
                              border: '1px dashed #334155',
                              borderRadius: '8px',
                              height: '80px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#64748b',
                              fontSize: '12px',
                            }}
                          >
                            Empty
                          </div>
                        );
                      }

                      const s1 = bench.student1;
                      const s2 = bench.student2;

                      const matchS1 =
                        query &&
                        s1 &&
                        (s1.rollNo.toLowerCase().includes(query) || s1.name.toLowerCase().includes(query));
                      const matchS2 =
                        query &&
                        s2 &&
                        (s2.rollNo.toLowerCase().includes(query) || s2.name.toLowerCase().includes(query));
                      const isHighlighted = matchS1 || matchS2;

                      const isSimActive = simulationStep !== null && bench.benchNo === simulationStep;
                      const isSimPassed = simulationStep !== null && bench.benchNo < simulationStep;

                      // Determine flow indicator direction for this bench
                      const isEvenCol = cIdx % 2 === 0;
                      let flowDir = isEvenCol ? '↓ Down' : '↑ Up';
                      if (rIdx === rowsCount - 1 && cIdx === 0) flowDir = '↷ Turn Right (Row 4)';
                      if (rIdx === 0 && cIdx === 1) flowDir = '↷ Turn Right (Row 1)';

                      return (
                        <div
                          key={cIdx}
                          className={`bench-desk ${isSimActive ? 'step-highlight' : ''}`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            borderRadius: '8px',
                            border: isSimActive
                              ? '2px solid #f59e0b'
                              : isHighlighted
                              ? '2px solid #38bdf8'
                              : '1px solid #334155',
                            boxShadow: isSimActive
                              ? '0 0 20px rgba(245, 158, 11, 0.6)'
                              : isHighlighted
                              ? '0 0 16px rgba(56, 189, 248, 0.5)'
                              : 'none',
                            background: '#0d1322',
                            overflow: 'hidden',
                            transition: 'all 0.2s',
                            opacity: simulationStep !== null && !isSimActive && !isSimPassed ? 0.45 : 1,
                          }}
                        >
                          {/* Mini Bench Tag Bar with Flow Step */}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              background: isSimActive ? '#78350f' : '#151d30',
                              padding: '4px 8px',
                              fontSize: '10px',
                              color: isSimActive ? '#fef3c7' : '#94a3b8',
                              borderBottom: '1px solid #243048',
                              fontFamily: 'monospace',
                            }}
                          >
                            <span style={{ fontWeight: 700 }}>
                              Bench #{bench.benchNo}
                              {showFlowGuide && (
                                <span style={{ marginLeft: '6px', color: isEvenCol ? '#38bdf8' : '#34d399' }}>
                                  ({flowDir})
                                </span>
                              )}
                            </span>
                            <span>R{bench.row}:C{bench.col}</span>
                          </div>

                          {/* 2-Seat Bench Split (Blue Left, Green Right) */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                            {/* Seat 1 (CE / Group 1 - Light Blue Box) */}
                            <div
                              style={{
                                background: matchS1
                                  ? 'rgba(56, 189, 248, 0.35)'
                                  : 'rgba(56, 189, 248, 0.12)',
                                borderRight: '1px solid #334155',
                                padding: '10px 8px',
                                minHeight: '68px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                              }}
                            >
                              {s1 ? (
                                <>
                                  <span
                                    style={{
                                      fontFamily: 'monospace',
                                      fontSize: '12px',
                                      fontWeight: 700,
                                      color: '#7dd3fc',
                                    }}
                                  >
                                    {s1.rollNo}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      color: '#e2e8f0',
                                      fontWeight: 500,
                                      maxWidth: '115px',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                    title={s1.name}
                                  >
                                    {s1.name}
                                  </span>
                                  <span style={{ fontSize: '9px', color: '#38bdf8', fontWeight: 600 }}>
                                    {s1.department}
                                  </span>
                                </>
                              ) : (
                                <span style={{ color: '#64748b', fontSize: '11px' }}>- Empty -</span>
                              )}
                            </div>

                            {/* Seat 2 (IT / Group 2 - Light Green Box) */}
                            <div
                              style={{
                                background: matchS2
                                  ? 'rgba(52, 211, 153, 0.35)'
                                  : 'rgba(52, 211, 153, 0.12)',
                                padding: '10px 8px',
                                minHeight: '68px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                textAlign: 'center',
                              }}
                            >
                              {s2 ? (
                                <>
                                  <span
                                    style={{
                                      fontFamily: 'monospace',
                                      fontSize: '12px',
                                      fontWeight: 700,
                                      color: '#6ee7b7',
                                    }}
                                  >
                                    {s2.rollNo}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      color: '#e2e8f0',
                                      fontWeight: 500,
                                      maxWidth: '115px',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                    title={s2.name}
                                  >
                                    {s2.name}
                                  </span>
                                  <span style={{ fontSize: '9px', color: '#34d399', fontWeight: 600 }}>
                                    {s2.department}
                                  </span>
                                </>
                              ) : (
                                <span style={{ color: '#64748b', fontSize: '11px' }}>- Empty -</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}

                {/* Legend matching the diagram at the bottom */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '24px',
                    marginTop: '20px',
                    paddingTop: '16px',
                    borderTop: '1px solid #1e293b',
                    flexWrap: 'wrap',
                    fontSize: '13px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '18px',
                        background: 'rgba(56, 189, 248, 0.25)',
                        border: '1px solid #38bdf8',
                        borderRadius: '3px',
                      }}
                    ></div>
                    <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
                      Seat 1: {g1.department} ({g1.subject || 'Group 1'})
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '18px',
                        background: 'rgba(52, 211, 153, 0.25)',
                        border: '1px solid #34d399',
                        borderRadius: '3px',
                      }}
                    ></div>
                    <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
                      Seat 2: {g2.department} ({g2.subject || 'Group 2'})
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* VIEW MODE 2: Bench Cards Grid */
              <div className="benches-grid">
                {benches.map((bench) => {
                  const s1 = bench.student1;
                  const s2 = bench.student2;

                  const matchS1 =
                    query &&
                    s1 &&
                    (s1.rollNo.toLowerCase().includes(query) || s1.name.toLowerCase().includes(query));
                  const matchS2 =
                    query &&
                    s2 &&
                    (s2.rollNo.toLowerCase().includes(query) || s2.name.toLowerCase().includes(query));
                  const isBenchHighlighted = matchS1 || matchS2;

                  return (
                    <div
                      key={bench.benchNo}
                      className={`bench-desk ${isBenchHighlighted ? 'highlighted' : ''}`}
                    >
                      <div className="bench-header">
                        <div className="bench-number-badge">
                          <span>Bench #{bench.benchNo}</span>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            (Row {bench.row || 1}, Col {bench.col || 1})
                          </span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                          2-Seater Desk
                        </span>
                      </div>

                      <div className="bench-desk-surface">
                        {/* Seat 1 (Left Seat) */}
                        {s1 ? (
                          <div
                            className="seat-slot"
                            style={{
                              borderLeft: '3px solid #38bdf8',
                              background: matchS1 ? 'rgba(56, 189, 248, 0.25)' : undefined,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span className="seat-label">Seat 1 (L)</span>
                              <span className={`dept-badge ${s1.department}`}>{s1.department}</span>
                            </div>
                            <span className="seat-roll">{s1.rollNo}</span>
                            <span className="seat-name" title={s1.name}>
                              {s1.name}
                            </span>
                            <span className="seat-subject">{s1.subject || '-'}</span>
                          </div>
                        ) : (
                          <div className="seat-slot empty">
                            <span className="seat-label">Seat 1 (Empty)</span>
                          </div>
                        )}

                        {/* Seat 2 (Right Seat) */}
                        {s2 ? (
                          <div
                            className="seat-slot"
                            style={{
                              borderLeft: '3px solid #34d399',
                              background: matchS2 ? 'rgba(52, 211, 153, 0.25)' : undefined,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span className="seat-label">Seat 2 (R)</span>
                              <span className={`dept-badge ${s2.department}`}>{s2.department}</span>
                            </div>
                            <span className="seat-roll">{s2.rollNo}</span>
                            <span className="seat-name" title={s2.name}>
                              {s2.name}
                            </span>
                            <span className="seat-subject">{s2.subject || '-'}</span>
                          </div>
                        ) : (
                          <div className="seat-slot empty">
                            <span className="seat-label">Seat 2 (Empty)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
