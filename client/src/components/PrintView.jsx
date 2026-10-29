import React, { useState, useMemo } from 'react';
import {
  Printer,
  FileText,
  ClipboardList,
  Grid,
  Tag,
  Building2,
  CheckCircle2,
} from 'lucide-react';

const deptFullNames = {
  CO: 'Department of Computer Engineering',
  IT: 'Department of Information Technology',
  AI: 'Department of Artificial Intelligence & Data Science',
  AIDS: 'Department of Artificial Intelligence & Data Science',
  ECS: 'Department of Electronics & Computer Science',
  ME: 'Department of Mechatronics Engineering',
  EXTC: 'Department of Electronics & Telecommunication',
  MECH: 'Department of Mechanical Engineering',
  CIVIL: 'Department of Civil Engineering',
};

const getDeptFullName = (code) => {
  if (!code) return 'Department of Engineering';
  const upper = String(code).toUpperCase().trim();
  return deptFullNames[upper] || `Department of ${upper}`;
};

export default function PrintView({ allocations, roomGrids, examType, summary }) {
  const [targetRoom, setTargetRoom] = useState('ALL');
  const [targetDept, setTargetDept] = useState('ALL');
  const [printDocType, setPrintDocType] = useState('ROSTER'); // 'ROSTER' | 'DOOR_CHART' | 'DESK_SLIPS'

  const roomNames = useMemo(() => {
    return allocations ? Object.keys(allocations) : [];
  }, [allocations]);

  const allDepartments = useMemo(() => {
    const set = new Set();
    Object.values(allocations || {}).forEach((roomBenches) => {
      (roomBenches || []).forEach((b) => {
        if (b.student1?.department) set.add(b.student1.department);
        if (b.student2?.department) set.add(b.student2.department);
      });
    });
    return Array.from(set);
  }, [allocations]);

  if (!allocations || roomNames.length === 0) {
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
          <FileText size={24} color="#1e40af" />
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
              <span>Attendance Roster (Per Dept)</span>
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

          {/* Department Filter (Only for Roster) */}
          {printDocType === 'ROSTER' && allDepartments.length > 1 && (
            <select
              className="form-select print-room-select"
              value={targetDept}
              onChange={(e) => setTargetDept(e.target.value)}
              title="Filter by Department Sheet"
            >
              <option value="ALL">Both / All Departments ({allDepartments.join(' & ')})</option>
              {allDepartments.map((d) => (
                <option key={d} value={d}>
                  Only {d} Sheet ({getDeptFullName(d)})
                </option>
              ))}
            </select>
          )}

          {/* Room Selector */}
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
        {printDocType === 'ROSTER' ? (
          roomsToDisplay.map((roomName) => {
            const benches = allocations[roomName] || [];
            const deptMap = {};

            benches.forEach((b) => {
              if (b.student1) {
                const dept = b.student1.department || 'CO';
                if (!deptMap[dept]) {
                  deptMap[dept] = {
                    deptCode: dept,
                    subject: b.student1.subject || summary || 'University Examination',
                    candidates: [],
                  };
                }
                deptMap[dept].candidates.push({
                  benchNo: b.benchNo,
                  deskSide: 'Seat 1 (Left)',
                  student: b.student1,
                });
              }
              if (b.student2) {
                const dept = b.student2.department || 'IT';
                if (!deptMap[dept]) {
                  deptMap[dept] = {
                    deptCode: dept,
                    subject: b.student2.subject || summary || 'University Examination',
                    candidates: [],
                  };
                }
                deptMap[dept].candidates.push({
                  benchNo: b.benchNo,
                  deskSide: 'Seat 2 (Right)',
                  student: b.student2,
                });
              }
            });

            const depts = Object.keys(deptMap).filter(
              (d) => targetDept === 'ALL' || d === targetDept
            );

            if (depts.length === 0) {
              return (
                <div key={roomName} className="print-page-section">
                  <p style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    No candidates allocated in {roomName} for selected filter.
                  </p>
                </div>
              );
            }

            return depts.map((deptCode) => {
              const deptData = deptMap[deptCode];
              const deptFullName = getDeptFullName(deptCode);
              const candidates = deptData.candidates;

              return (
                <div key={`${roomName}-${deptCode}`} className="print-page-section">
                  {/* Formal University / College Header */}
                  <div className="official-header">
                    <div className="official-emblem-row">
                      <div className="college-seal-symbol">
                        <img
                          src="/college-logo.png"
                          alt="VPPCOE Official Crest"
                          className="official-print-logo"
                        />
                      </div>
                      <div>
                        <h2 className="official-college-title">
                          VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS
                        </h2>
                        <p className="official-college-sub">
                          Approved by AICTE New Delhi, Affiliated to University of Mumbai, Accredited by NAAC 'A' Grade
                        </p>
                        <p className="official-dept-title">
                          {deptFullName.toUpperCase()} &bull; A.Y. 2026-2027
                        </p>
                      </div>
                    </div>

                    <div className="official-exam-badge">
                      <span>{examType}</span>
                    </div>

                    <div className="official-subject-banner">
                      <span>
                        DEPARTMENT: <b>{deptFullName.toUpperCase()} ({deptCode})</b> &nbsp;&bull;&nbsp; SUBJECT: <b>{deptData.subject}</b>
                      </span>
                    </div>

                    <div className="official-meta-grid">
                      <span>EXAMINATION HALL: <b><u>{roomName}</u></b></span>
                      <span>BRANCH / DEPT: <b>{deptCode}</b></span>
                      <span>TOTAL CANDIDATES: <b>{candidates.length}</b></span>
                      <span>DATE: <b>{currentDate}</b></span>
                      <span>SESSION: <b>MORNING (10:00 AM - 01:00 PM)</b></span>
                      <span>STATUS: <b>OFFICIAL ATTENDANCE RECORD</b></span>
                    </div>
                  </div>

                  {/* ATTENDANCE & ANSWER BOOKLET ROSTER */}
                  <div className="attendance-roster-section">
                    <h4 className="roster-title">
                      CANDIDATE ATTENDANCE & ANSWER BOOKLET SERIAL NO. RECORD
                    </h4>
                    <table className="roster-table">
                      <thead>
                        <tr>
                          <th style={{ width: '60px', textAlign: 'center' }}>Sr. No.</th>
                          <th style={{ width: '160px' }}>Roll No.</th>
                          <th>Student Name</th>
                          <th style={{ width: '160px', textAlign: 'center' }}>Booklet No.</th>
                          <th style={{ width: '180px', textAlign: 'center' }}>Candidate Sign</th>
                        </tr>
                      </thead>
                      <tbody>
                        {candidates.map((entry, idx) => (
                          <tr key={entry.student.rollNo || idx}>
                            <td style={{ textAlign: 'center', fontWeight: '600' }}>{idx + 1}</td>
                            <td>
                              <b className="print-roll">{entry.student.rollNo}</b>
                            </td>
                            <td className="roster-student-name">
                              {entry.student.name}
                            </td>
                            <td className="sign-blank booklet-blank"></td>
                            <td className="sign-blank candidate-sign-blank"></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Official Supervisor Signatures & Statutory Verification Footer */}
                  <div className="official-signatures-footer">
                    <div className="sig-stat-block">
                      <div>Total Candidates Allotted: <b>{candidates.length}</b></div>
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
            });
          })
        ) : (
          roomsToDisplay.map((roomName) => {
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
                    <div className="college-seal-symbol">
                      <img src="/college-logo.png" alt="VPPCOE Official Crest" className="official-print-logo" />
                    </div>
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
          })
        )}
      </div>
    </div>
  );
}
