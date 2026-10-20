import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Building2,
  ArrowDown,
  ArrowUp,
  LayoutGrid,
  Play,
  Pause,
  RotateCcw,
  Compass,
  DoorOpen,
  Sparkles,
  ShieldCheck,
  MapPin,
  X,
  FastForward,
} from 'lucide-react';

export default function BenchView({ allocations, roomGrids, examType, summary, groups = [] }) {
  const [selectedRoom, setSelectedRoom] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFlowGuide, setShowFlowGuide] = useState(true);
  const [simulationStep, setSimulationStep] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState(700); // ms per step
  const playTimerRef = useRef(null);

  const roomNames = Object.keys(allocations || {});
  const activeRooms = selectedRoom === 'ALL' ? roomNames : [selectedRoom];
  const query = searchQuery.trim().toLowerCase();

  const currentSimRoom = selectedRoom === 'ALL' ? roomNames[0] : selectedRoom;
  const simBenches = allocations?.[currentSimRoom] || [];

  // Traversal animation timer
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setSimulationStep((prev) => {
          const maxSteps = simBenches.length || 30;
          const next = (prev === null ? 0 : prev) + 1;
          if (next > maxSteps) {
            setIsPlaying(false);
            return null;
          }
          return next;
        });
      }, simSpeed);
    } else {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    }
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, simBenches.length, simSpeed]);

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

  const handleStepForward = () => {
    setIsPlaying(false);
    setSimulationStep((prev) => {
      const maxSteps = simBenches.length || 30;
      const next = (prev === null ? 0 : prev) + 1;
      return next > maxSteps ? 1 : next;
    });
  };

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
            <LayoutGrid size={20} color="#38bdf8" />
            <span>Classroom 2D Serpentine Seating Layout</span>
          </div>
          <p className="exam-summary-subtitle">
            {summary} &bull; <b style={{ color: '#e2e8f0' }}>{examType}</b>
          </p>
        </div>

        <div className="bench-controls-row">
          {/* Flow Guide Toggle */}
          <button
            onClick={() => setShowFlowGuide(!showFlowGuide)}
            className={`btn btn-sm ${showFlowGuide ? 'btn-primary' : 'btn-secondary'}`}
            title="Toggle Serpentine Traversal direction badges on each desk"
          >
            <Compass size={14} />
            <span>Traversal Path: {showFlowGuide ? 'Visible' : 'Hidden'}</span>
          </button>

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
          {selectedRoom !== 'ALL' && selectedRoom !== foundCandidate.room && (
            <button
              onClick={() => setSelectedRoom(foundCandidate.room)}
              className="btn btn-sm btn-success"
            >
              Switch to {foundCandidate.room}
            </button>
          )}
        </div>
      )}

      {/* Traversal Simulation Strip */}
      <div className="sim-control-strip">
        <div className="sim-buttons-group">
          <button
            onClick={handleTogglePlay}
            className={`btn btn-sm ${isPlaying ? 'btn-amber' : 'btn-success'}`}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Pause Simulation' : '▶ Animate Snake Traversal'}</span>
          </button>

          <button
            onClick={handleStepForward}
            className="btn btn-sm btn-secondary"
            title="Step 1 desk forward"
          >
            <FastForward size={14} />
            <span>Step</span>
          </button>

          {simulationStep !== null && (
            <button onClick={handleResetSim} className="btn btn-sm btn-secondary" title="Reset Simulation">
              <RotateCcw size={14} />
            </button>
          )}

          {/* Speed Toggle */}
          <div className="speed-pills">
            <button
              className={`speed-pill ${simSpeed === 700 ? 'active' : ''}`}
              onClick={() => setSimSpeed(700)}
            >
              1x
            </button>
            <button
              className={`speed-pill ${simSpeed === 350 ? 'active' : ''}`}
              onClick={() => setSimSpeed(350)}
            >
              2x
            </button>
          </div>

          <span className="sim-status-label">
            {simulationStep !== null ? (
              <span>
                Simulating: <b style={{ color: '#f59e0b' }}>Desk #{simulationStep} of {simBenches.length}</b>{' '}
                (Col {simBenches[simulationStep - 1]?.col || 1}, Row {simBenches[simulationStep - 1]?.row || 1})
              </span>
            ) : (
              <span className="sim-legend-text">
                Serpentine Path: <b>Col 1 (Down ↓) &bull; Col 2 (Up ↑) &bull; Col 3 (Down ↓)</b>
              </span>
            )}
          </span>
        </div>

        <div className="active-room-indicator">
          <span>Active Sim Hall: <b style={{ color: '#38bdf8' }}>{currentSimRoom}</b></span>
        </div>
      </div>

      {/* Classroom Filter Tabs */}
      <div className="room-tabs-bar">
        <button
          onClick={() => setSelectedRoom('ALL')}
          className={`room-pill-tab ${selectedRoom === 'ALL' ? 'active' : ''}`}
        >
          All Examination Halls ({roomNames.length})
        </button>
        {roomNames.map((r) => {
          const count = allocations[r]?.length || 0;
          return (
            <button
              key={r}
              onClick={() => setSelectedRoom(r)}
              className={`room-pill-tab ${selectedRoom === r ? 'active' : ''}`}
            >
              <Building2 size={13} />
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
                <Building2 size={18} color="#38bdf8" />
                <span className="hall-name-text">{roomName}</span>
                <span className="hall-meta-pill">
                  {rowsCount} Rows &times; {colsCount} Columns &bull; {benches.length} Benches &bull; {totalStudentsInRoom} Candidates
                </span>
              </div>

              <div className="traversal-legend-pills">
                <span className="legend-col-pill odd">
                  <ArrowDown size={13} /> Col 1 & 3 (Front &rarr; Back)
                </span>
                <span className="legend-col-pill even">
                  <ArrowUp size={13} /> Col 2 (Back &rarr; Front)
                </span>
              </div>
            </div>

            {/* Visual Classroom Arena */}
            {gridMatrix && (
              <div className="classroom-arena">
                {/* Front Blackboard & Teacher's Desk */}
                <div className="blackboard-bar">
                  <div className="door-indicator left">
                    <DoorOpen size={14} /> Main Entrance
                  </div>
                  <div className="blackboard-title">
                    <span className="chalk-bold">▲ FRONT OF EXAMINATION HALL ▲</span>
                    <span className="chalk-sub">
                      Invigilator's Podium &bull; Question Paper & Answer Booklet Control Point
                    </span>
                  </div>
                  <div className="door-indicator right">
                    <DoorOpen size={14} /> Exit Door
                  </div>
                </div>

                {/* Column Direction Headers */}
                <div
                  className="arena-columns-header"
                  style={{ gridTemplateColumns: `70px repeat(${colsCount}, 1fr)` }}
                >
                  <div></div>
                  {Array.from({ length: colsCount }).map((_, cIdx) => {
                    const isEven = cIdx % 2 === 0;
                    return (
                      <div key={cIdx} className={`column-direction-header ${isEven ? 'even-col' : 'odd-col'}`}>
                        <div className="col-title-row">
                          <span>Column {cIdx + 1}</span>
                          {isEven ? <ArrowDown size={14} color="#38bdf8" /> : <ArrowUp size={14} color="#34d399" />}
                        </div>
                        {showFlowGuide && (
                          <span className="col-subflow">
                            {isEven ? 'Traversal: Downwards ↓' : 'Traversal: Upwards ↑'}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desks Matrix */}
                <div className="arena-grid-rows">
                  {gridMatrix.map((rowCells, rIdx) => (
                    <div
                      key={rIdx}
                      className="arena-grid-row"
                      style={{ gridTemplateColumns: `70px repeat(${colsCount}, 1fr)` }}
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

                        const isSimActive = simulationStep !== null && bench.benchNo === simulationStep;
                        const isSimPassed = simulationStep !== null && bench.benchNo < simulationStep;

                        const isEvenCol = cIdx % 2 === 0;
                        let flowDir = isEvenCol ? '↓ Down' : '↑ Up';
                        if (rIdx === rowsCount - 1 && cIdx === 0) flowDir = '↷ Turn to Col 2';
                        if (rIdx === 0 && cIdx === 1) flowDir = '↷ Turn to Col 3';

                        return (
                          <div
                            key={cIdx}
                            className={`desk-workstation ${isSimActive ? 'sim-active' : ''} ${
                              isHighlighted ? 'bench-highlighted' : ''
                            } ${simulationStep !== null && !isSimActive && !isSimPassed ? 'sim-dimmed' : ''}`}
                          >
                            {/* Desk Top Bar */}
                            <div className="desk-tag-bar">
                              <span className="desk-bench-id">
                                Desk #{bench.benchNo}
                                {showFlowGuide && <span className="desk-flow-indicator">({flowDir})</span>}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span className="anti-cheat-icon" title="Interleaved Dual-Branch Isolation">
                                  <ShieldCheck size={11} color="#10b981" />
                                </span>
                                <span className="desk-grid-coords">R{bench.row}:C{bench.col}</span>
                              </div>
                            </div>

                            {/* 2-Seat Bench Split */}
                            <div className="desk-seats-split">
                              {/* Seat 1 (Left Desk) */}
                              <div className={`seat-half seat-1 ${matchS1 ? 'match' : ''}`}>
                                {s1 ? (
                                  <>
                                    <div className="seat-badge-pill pill-s1">
                                      <span>{s1.department || 'CO'}</span>
                                      {s1.subject && <span className="sub-tag">{s1.subject}</span>}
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
                                    <div className={`seat-badge-pill ${s2.isFiller ? 'pill-filler' : 'pill-s2'}`}>
                                      <span>{s2.department || 'IT'}</span>
                                      {s2.isFiller && <span className="filler-tag">Saver</span>}
                                      {s2.subject && <span className="sub-tag">{s2.subject}</span>}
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
            )}
          </div>
        );
      })}
    </div>
  );
}
