import React, { useState } from 'react';
import {
  Printer,
  FileText,
  Building2,
  CheckCircle2,
  Award,
  Layers,
  Tag,
  ClipboardList,
  Grid,
} from 'lucide-react';

export default function PrintView({ allocations, roomGrids, examType, summary }) {
  const [targetRoom, setTargetRoom] = useState('ALL');
  const [printDocType, setPrintDocType] = useState('ROSTER'); // 'ROSTER' | 'DOOR_CHART' | 'DESK_SLIPS' | 'SUMMARY'

  if (!allocations || Object.keys(allocations).length === 0) {
    return (
      <div className="glass-card empty-state-box">
        <FileText size={52} color="#64748b" style={{ margin: '0 auto 16px' }} />
        <h3 className="empty-state-title">No Generated Plan Available for Printing</h3>
        <p className="empty-state-desc">
          Please generate an exam seating plan in the "Serpentine Seating Plan" tab first before printing.
        </p>
      </div>
    );
  }

  const roomNames = Object.keys(allocations);
  const roomsToDisplay = targetRoom === 'ALL' ? roomNames : [targetRoom];

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div>
      {/* Print Controls Bar (Hidden during actual print) */}
      <div className="no-print glass-card print-controls-card">
        <div className="print-controls-title-group">
          <FileText size={24} color="#10b981" />
          <div>
            <h3 className="print-controls-title">Official Examination Cell Documentation Center</h3>
            <p className="print-controls-sub">
              Standard University of Mumbai & VPPCOE examination documentation formats with authentic college headers.
            </p>
          </div>
        </div>

        <div className="print-actions-group">
          {/* Document Format Selector */}
          <div className="doc-type-pills">
            <button
              type="button"
              className={`doc-pill ${printDocType === 'ROSTER' ? 'active' : ''}`}
              onClick={() => setPrintDocType('ROSTER')}
            >
              <ClipboardList size={14} />
              <span>Attendance Roster</span>
            </button>
            <button
              type="button"
              className={`doc-pill ${printDocType === 'DOOR_CHART' ? 'active' : ''}`}
              onClick={() => setPrintDocType('DOOR_CHART')}
            >
              <Grid size={14} />
              <span>Door Seating Chart</span>
            </button>
            <button
              type="button"
              className={`doc-pill ${printDocType === 'DESK_SLIPS' ? 'active' : ''}`}
              onClick={() => setPrintDocType('DESK_SLIPS')}
            >
              <Tag size={14} />
              <span>Desk Slips / Stickers</span>
            </button>
          </div>

          <select
            className="form-select print-room-select"
            value={targetRoom}
            onChange={(e) => setTargetRoom(e.target.value)}
          >
            <option value="ALL">All Examination Halls ({roomNames.length} Blocks)</option>
            {roomNames.map((r) => (
              <option key={r} value={r}>
                Only {r}
              </option>
            ))}
          </select>

          <button onClick={handlePrint} className="btn btn-success print-action-btn">
            <Printer size={16} />
            <span>Print Official Document (PDF)</span>
          </button>
        </div>
      </div>

      {/* Official Print Layout (Screen Preview & Printable Paper Sheets) */}
      <div className="print-sheets-container">
        {roomsToDisplay.map((roomName) => {
          const benches = allocations[roomName] || [];
          const gridData = roomGrids ? roomGrids[roomName] : null;
          const rowsCount = gridData?.rows || 10;
          const colsCount = gridData?.cols || 3;
          const gridMatrix = gridData?.grid || null;

          const totalCandidates = benches.reduce(
            (sum, b) => sum + (b.student1 ? 1 : 0) + (b.student2 ? 1 : 0),
            0
          );

          return (
            <div key={roomName} className="print-page-section">
              {/* Formal University / College Header */}
              <div className="official-header">
                <div className="official-emblem-row">
                  <div className="college-seal-symbol">🎓</div>
                  <div>
                    <h2 className="official-college-title">
                      VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS
                    </h2>
                    <p className="official-college-sub">
                      Approved by AICTE New Delhi, Affiliated to University of Mumbai, Accredited by NAAC 'A' Grade
                    </p>
                    <p className="official-dept-title">
                      CENTRAL EXAMINATION & CONFIDENTIAL EVALUATION DIVISION &bull; A.Y. 2026-2027
                    </p>
                  </div>
                </div>

                <div className="official-exam-badge">
                  <span>{examType}</span>
                </div>

                <div className="official-subject-banner">
                  <span>PARTICIPATING SUBJECTS & BRANCHES: <b>{summary}</b></span>
                </div>

                <div className="official-meta-grid">
                  <span>EXAMINATION HALL: <b><u>{roomName}</u></b></span>
                  <span>LAYOUT: <b>{rowsCount} Rows &times; {colsCount} Columns</b></span>
                  <span>TOTAL BENCHES: <b>{benches.length}</b></span>
                  <span>TOTAL CANDIDATES: <b>{totalCandidates}</b></span>
                  <span>DATE: <b>{currentDate}</b></span>
                  <span>SESSION: <b>MORNING (10:00 AM - 01:00 PM)</b></span>
                </div>
              </div>

              {/* FORMAT 1: ATTENDANCE & ANSWER BOOKLET ROSTER */}
              {printDocType === 'ROSTER' && (
                <div className="attendance-roster-section">
                  <h4 className="roster-title">
                    CANDIDATE ATTENDANCE & ANSWER BOOKLET SERIAL NO. RECORD
                  </h4>
                  <table className="roster-table">
                    <thead>
                      <tr>
                        <th style={{ width: '45px' }}>Desk</th>
                        <th>Seat 1 (Left) - Roll & Name</th>
                        <th style={{ width: '105px' }}>Candidate Sign</th>
                        <th>Seat 2 (Right) - Roll & Name</th>
                        <th style={{ width: '105px' }}>Candidate Sign</th>
                        <th style={{ width: '95px' }}>Booklet No.</th>
                        <th style={{ width: '70px' }}>Inv. Init</th>
                      </tr>
                    </thead>
                    <tbody>
                      {benches.map((b) => {
                        if (!b.student1 && !b.student2) return null;
                        return (
                          <tr key={b.benchNo}>
                            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>#{b.benchNo}</td>
                            <td>
                              {b.student1 ? (
                                <span>
                                  <b className="print-roll">{b.student1.rollNo}</b> &bull; {b.student1.name}{' '}
                                  <span className="print-branch">[{b.student1.department}]</span>
                                </span>
                              ) : (
                                <span style={{ color: '#aaa', fontStyle: 'italic' }}>Vacant</span>
                              )}
                            </td>
                            <td className="sign-blank"></td>
                            <td>
                              {b.student2 ? (
                                <span>
                                  <b className="print-roll">{b.student2.rollNo}</b> &bull; {b.student2.name}{' '}
                                  <span className="print-branch">[{b.student2.department}]</span>
                                </span>
                              ) : (
                                <span style={{ color: '#aaa', fontStyle: 'italic' }}>Vacant</span>
                              )}
                            </td>
                            <td className="sign-blank"></td>
                            <td className="sign-blank"></td>
                            <td className="sign-blank"></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* FORMAT 2: 2D SERPENTINE CLASSROOM DOOR CHART */}
              {printDocType === 'DOOR_CHART' && gridMatrix && (
                <div className="print-diagram-container">
                  <h4 className="roster-title">
                    CLASSROOM DOOR SEATING CHART (AFFIXED OUTSIDE HALL {roomName})
                  </h4>
                  <div className="print-blackboard-label">
                    ▲ FRONT OF EXAMINATION HALL (Teacher's Podium &bull; Blackboard) ▲
                  </div>

                  <table className="print-diagram-table">
                    <thead>
                      <tr>
                        <th style={{ width: '55px', background: 'transparent', border: 'none' }}></th>
                        {Array.from({ length: colsCount }).map((_, cIdx) => (
                          <th key={cIdx}>
                            Column {cIdx + 1} {cIdx % 2 === 0 ? '(↓ Front→Back)' : '(↑ Back→Front)'}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {gridMatrix.map((rowCells, rIdx) => (
                        <tr key={rIdx}>
                          <td className="row-tag-td">
                            Row {rIdx + 1}
                          </td>
                          {rowCells.map((bench, cIdx) => {
                            if (!bench || (!bench.student1 && !bench.student2)) {
                              return (
                                <td key={cIdx} className="empty-cell-td">
                                  Empty
                                </td>
                              );
                            }

                            const s1 = bench.student1;
                            const s2 = bench.student2;

                            return (
                              <td key={cIdx} className="bench-cell-td">
                                <div className="cell-top-bar">
                                  <span>Desk #{bench.benchNo}</span>
                                  <span>R{bench.row}:C{bench.col}</span>
                                </div>
                                <div className="cell-seats-split">
                                  <div className="cell-seat-left">
                                    {s1 ? (
                                      <>
                                        <span className="cell-roll">{s1.rollNo}</span>
                                        <span className="cell-dept">[{s1.department || 'CO'}]</span>
                                      </>
                                    ) : (
                                      <span className="cell-vacant">-</span>
                                    )}
                                  </div>
                                  <div className="cell-seat-right">
                                    {s2 ? (
                                      <>
                                        <span className="cell-roll">{s2.rollNo}</span>
                                        <span className="cell-dept">[{s2.department || 'IT'}]</span>
                                      </>
                                    ) : (
                                      <span className="cell-vacant">-</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* FORMAT 3: DESK SLIPS / STICKERS */}
              {printDocType === 'DESK_SLIPS' && (
                <div className="print-desk-slips-container">
                  <h4 className="roster-title">
                    INDIVIDUAL BENCH IDENTIFICATION SLIPS (PRINT &bull; CUT &bull; AFFIX ON DESKS)
                  </h4>
                  <div className="desk-slips-grid">
                    {benches.map((b) => {
                      if (!b.student1 && !b.student2) return null;
                      return (
                        <div key={b.benchNo} className="desk-slip-item">
                          <div className="slip-header">
                            <span className="slip-hall">{roomName}</span>
                            <span className="slip-desk-no">DESK #{b.benchNo}</span>
                            <span className="slip-pos">R{b.row}:C{b.col}</span>
                          </div>
                          <div className="slip-body">
                            <div className="slip-seat">
                              <span className="slip-seat-tag">SEAT 1 (LEFT)</span>
                              {b.student1 ? (
                                <>
                                  <b className="slip-roll">{b.student1.rollNo}</b>
                                  <span className="slip-name">{b.student1.name}</span>
                                  <span className="slip-dept">[{b.student1.department}]</span>
                                </>
                              ) : (
                                <span className="slip-vacant">Vacant</span>
                              )}
                            </div>
                            <div className="slip-divider"></div>
                            <div className="slip-seat">
                              <span className="slip-seat-tag">SEAT 2 (RIGHT)</span>
                              {b.student2 ? (
                                <>
                                  <b className="slip-roll">{b.student2.rollNo}</b>
                                  <span className="slip-name">{b.student2.name}</span>
                                  <span className="slip-dept">[{b.student2.department}]</span>
                                </>
                              ) : (
                                <span className="slip-vacant">Vacant</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Official Supervisor Signatures & Statutory Verification Footer */}
              <div className="official-signatures-footer">
                <div className="sig-stat-block">
                  <div>Total Candidates Allotted: <b>{totalCandidates}</b></div>
                  <div>Total Present: ______________</div>
                  <div>Total Absent: ______________</div>
                  <div>Cases of Malpractice: <b>NIL</b></div>
                </div>

                <div className="sig-box">
                  <div className="sig-line"></div>
                  <span>Junior Supervisor / Invigilator</span>
                  <span className="sig-sub">(Name & Signature)</span>
                </div>

                <div className="sig-box">
                  <div className="sig-line"></div>
                  <span>Senior Supervisor / COE</span>
                  <span className="sig-sub">(Official Seal & Verification)</span>
                </div>

                <div className="sig-box">
                  <div className="sig-line"></div>
                  <span>Chief Conductor</span>
                  <span className="sig-sub">(Principal / Dean Academics)</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
