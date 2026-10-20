import React, { useState } from 'react';
import { Printer, FileText, Building2, ArrowDown, ArrowUp } from 'lucide-react';

export default function PrintView({ allocations, roomGrids, examType, summary }) {
  const [targetRoom, setTargetRoom] = useState('ALL');

  if (!allocations || Object.keys(allocations).length === 0) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <FileText size={48} color="#64748b" style={{ margin: '0 auto 12px' }} />
        <h3 style={{ color: '#e2e8f0' }}>No Generated Plan Available for Printing</h3>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '6px' }}>
          Please generate an exam seating plan in the "Seating Plan" tab first.
        </p>
      </div>
    );
  }

  const roomNames = Object.keys(allocations);
  const roomsToDisplay = targetRoom === 'ALL' ? roomNames : [targetRoom];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      {/* Print Controls Bar (Hidden during actual print) */}
      <div
        className="no-print glass-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
          padding: '16px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={20} color="#10b981" />
          <div>
            <h3 style={{ fontSize: '15px', color: '#fff' }}>Official College Seating Sheets (Print / PDF)</h3>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Standard VPPCOE examination format featuring the 2D Serpentine Classroom Diagram & Attendance Tables.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '7px 12px', fontSize: '13px' }}
            value={targetRoom}
            onChange={(e) => setTargetRoom(e.target.value)}
          >
            <option value="ALL">All Rooms ({roomNames.length} Pages)</option>
            {roomNames.map((r) => (
              <option key={r} value={r}>
                Only {r}
              </option>
            ))}
          </select>

          <button onClick={handlePrint} className="btn btn-success" style={{ padding: '8px 18px' }}>
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Official Print Layout (Screen preview + Print Output) */}
      <div className="print-sheets-container">
        {roomsToDisplay.map((roomName) => {
          const benches = allocations[roomName] || [];
          const gridData = roomGrids ? roomGrids[roomName] : null;
          const rowsCount = gridData?.rows || 10;
          const colsCount = gridData?.cols || 3;
          const gridMatrix = gridData?.grid || null;

          return (
            <div key={roomName} className="print-page-section glass-card" style={{ marginBottom: '32px' }}>
              {/* College Header */}
              <div className="official-header">
                <h2 className="official-college-title">
                  Vasantdada Patil Pratishthan's College of Engineering & Visual Arts
                </h2>
                <p className="official-college-sub">
                  Department of Examinations &bull; Academic Year 2026-2027
                </p>
                <div className="official-exam-badge">{examType}</div>
                <div style={{ fontSize: '11pt', fontWeight: 600, color: '#1e293b', margin: '4px 0' }}>
                  Subject(s): {summary}
                </div>
                <div className="official-meta-grid">
                  <span>Classroom: <u>{roomName}</u></span>
                  <span>Layout: {rowsCount} Rows &times; {colsCount} Columns</span>
                  <span>Benches: {benches.length}</span>
                  <span>
                    Students: {benches.reduce((sum, b) => sum + (b.student1 ? 1 : 0) + (b.student2 ? 1 : 0), 0)}
                  </span>
                  <span>Date: {new Date().toLocaleDateString('en-GB')}</span>
                </div>
              </div>

              {/* 2D Classroom Serpentine Diagram on Print Sheet */}
              {gridMatrix && (
                <div style={{ margin: '14px 0 20px 0' }}>
                  <div
                    style={{
                      textAlign: 'center',
                      fontStyle: 'italic',
                      fontWeight: 'bold',
                      fontSize: '11pt',
                      padding: '4px',
                      background: '#f1f5f9',
                      border: '1px solid #000',
                      marginBottom: '8px',
                    }}
                  >
                    FRONT (Blackboard / Teacher's Desk)
                  </div>

                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'center',
                      fontSize: '9pt',
                      marginBottom: '10px',
                    }}
                  >
                    <thead>
                      <tr>
                        <th style={{ width: '60px', border: 'none', background: 'transparent' }}></th>
                        {Array.from({ length: colsCount }).map((_, cIdx) => (
                          <th
                            key={cIdx}
                            style={{
                              border: '1px solid #000',
                              background: '#f8fafc',
                              padding: '4px',
                              fontWeight: 'bold',
                            }}
                          >
                            Column {cIdx + 1} {cIdx % 2 === 0 ? '(↓)' : '(↑)'}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {gridMatrix.map((rowCells, rIdx) => (
                        <tr key={rIdx}>
                          <td
                            style={{
                              fontWeight: 'bold',
                              fontStyle: 'italic',
                              paddingRight: '6px',
                              border: 'none',
                              textAlign: 'right',
                            }}
                          >
                            Row {rIdx + 1}
                          </td>
                          {rowCells.map((bench, cIdx) => {
                            if (!bench || (!bench.student1 && !bench.student2)) {
                              return (
                                <td
                                  key={cIdx}
                                  style={{
                                    border: '1px dashed #999',
                                    padding: '6px',
                                    color: '#888',
                                  }}
                                >
                                  Empty
                                </td>
                              );
                            }

                            const r1 = bench.student1 ? `[${bench.student1.department}] ${bench.student1.rollNo}` : '-';
                            const r2 = bench.student2 ? `[${bench.student2.department}] ${bench.student2.rollNo}` : '-';

                            return (
                              <td
                                key={cIdx}
                                style={{
                                  border: '1px solid #000',
                                  padding: '4px',
                                  verticalAlign: 'middle',
                                }}
                              >
                                <div style={{ fontSize: '8pt', color: '#555' }}>
                                  Bench #{bench.benchNo}
                                </div>
                                <div style={{ display: 'flex', border: '1px solid #ccc', margin: '2px 0' }}>
                                  <div
                                    style={{
                                      flex: 1,
                                      background: '#e0f2fe',
                                      padding: '2px 4px',
                                      fontWeight: 'bold',
                                      borderRight: '1px solid #ccc',
                                    }}
                                  >
                                    {r1}
                                  </div>
                                  <div
                                    style={{
                                      flex: 1,
                                      background: '#dcfce7',
                                      padding: '2px 4px',
                                      fontWeight: 'bold',
                                    }}
                                  >
                                    {r2}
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

              {/* Attendance & Signature Table */}
              <div style={{ fontSize: '10pt', fontWeight: 'bold', margin: '12px 0 6px 0' }}>
                Attendance & Verification Sheet
              </div>
              <table className="print-table custom-table">
                <thead>
                  <tr>
                    <th className="bench-col" style={{ width: '7%' }}>Bench</th>
                    <th style={{ width: '8%' }}>Position</th>
                    <th className="seat-col" style={{ width: '35%' }}>Seat 1 (Left Seat)</th>
                    <th className="sign-col" style={{ width: '10%' }}>Sign</th>
                    <th className="seat-col" style={{ width: '35%' }}>Seat 2 (Right Seat)</th>
                    <th className="sign-col" style={{ width: '10%' }}>Sign</th>
                  </tr>
                </thead>
                <tbody>
                  {benches.map((bench) => {
                    const s1 = bench.student1;
                    const s2 = bench.student2;

                    return (
                      <tr key={bench.benchNo}>
                        <td className="bench-col" style={{ fontWeight: 'bold', textAlign: 'center' }}>
                          #{bench.benchNo}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '9pt', color: '#555' }}>
                          R{bench.row || '-'}:C{bench.col || '-'}
                        </td>

                        {/* Seat 1 */}
                        <td className="seat-col">
                          {s1 ? (
                            <div>
                              <b style={{ fontFamily: 'monospace', color: '#0369a1' }}>
                                [{s1.department}] {s1.rollNo}
                              </b>
                              <span style={{ marginLeft: '6px', color: '#334155' }}>{s1.name}</span>
                            </div>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>- Vacant -</span>
                          )}
                        </td>
                        <td className="sign-col"></td>

                        {/* Seat 2 */}
                        <td className="seat-col">
                          {s2 ? (
                            <div>
                              <b style={{ fontFamily: 'monospace', color: '#15803d' }}>
                                [{s2.department}] {s2.rollNo}
                              </b>
                              <span style={{ marginLeft: '6px', color: '#334155' }}>{s2.name}</span>
                            </div>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>- Vacant -</span>
                          )}
                        </td>
                        <td className="sign-col"></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Signatures Footer */}
              <div className="official-footer">
                <div>
                  <div className="sign-line">Junior Supervisor Signature</div>
                  <div style={{ fontSize: '9pt', color: '#666', marginTop: '2px' }}>Name: _________________</div>
                </div>
                <div>
                  <div className="sign-line">Senior Supervisor Signature</div>
                  <div style={{ fontSize: '9pt', color: '#666', marginTop: '2px' }}>Name: _________________</div>
                </div>
                <div>
                  <div className="sign-line">Exam Incharge / COE</div>
                  <div style={{ fontSize: '9pt', color: '#666', marginTop: '2px' }}>College Seal</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
