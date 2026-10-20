import React, { useState } from 'react';
import {
  HelpCircle,
  ArrowDown,
  ArrowUp,
  CornerDownRight,
  CornerUpRight,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Sparkles,
  GitCommit,
  RotateCw,
} from 'lucide-react';

export default function FlowGuide() {
  const [activeStep, setActiveStep] = useState(1);

  const stepsData = [
    {
      step: 1,
      col: 'Column 1',
      dir: 'Downward (Front → Back)',
      range: 'Benches #1 to #4',
      items: [
        { bench: 1, row: 1, col: 1, s1: 'CE-01', s2: 'IT-01' },
        { bench: 2, row: 2, col: 1, s1: 'CE-02', s2: 'IT-02' },
        { bench: 3, row: 3, col: 1, s1: 'CE-03', s2: 'IT-03' },
        { bench: 4, row: 4, col: 1, s1: 'CE-04', s2: 'IT-04' },
      ],
      desc: 'Starts at the top-left of the examination hall (Row 1, Column 1 near the blackboard) and proceeds downwards along Column 1 towards the back of the classroom.',
    },
    {
      step: 2,
      col: 'Turnaround at Back',
      dir: 'Column 1 → Column 2',
      range: 'Bench #4 → Bench #5',
      items: [
        { bench: 4, row: 4, col: 1, s1: 'CE-04', s2: 'IT-04' },
        { bench: 5, row: 4, col: 2, s1: 'CE-05', s2: 'IT-05' },
      ],
      desc: 'At the back of the classroom (Row 4), the allocation turns right from Column 1 into Column 2. Bench #5 is placed at Row 4, Column 2.',
    },
    {
      step: 3,
      col: 'Column 2',
      dir: 'Upward (Back → Front)',
      range: 'Benches #5 to #8',
      items: [
        { bench: 5, row: 4, col: 2, s1: 'CE-05', s2: 'IT-05' },
        { bench: 6, row: 3, col: 2, s1: 'CE-06', s2: 'IT-06' },
        { bench: 7, row: 2, col: 2, s1: 'CE-07', s2: 'IT-07' },
        { bench: 8, row: 1, col: 2, s1: 'CE-08', s2: 'IT-08' },
      ],
      desc: 'Traverses upwards from the back of Column 2 towards the front of the classroom (Row 1, Column 2), reversing the row order to maintain the serpentine snake flow.',
    },
    {
      step: 4,
      col: 'Turnaround at Front',
      dir: 'Column 2 → Column 3',
      range: 'Bench #8 → Bench #9',
      items: [
        { bench: 8, row: 1, col: 2, s1: 'CE-08', s2: 'IT-08' },
        { bench: 9, row: 1, col: 3, s1: 'CE-09', s2: 'IT-09' },
      ],
      desc: 'At the front of the classroom (Row 1), the path turns right from Column 2 into Column 3. Bench #9 is placed at Row 1, Column 3.',
    },
    {
      step: 5,
      col: 'Column 3',
      dir: 'Downward (Front → Back)',
      range: 'Benches #9 to #12',
      items: [
        { bench: 9, row: 1, col: 3, s1: 'CE-09', s2: 'IT-09' },
        { bench: 10, row: 2, col: 3, s1: 'CE-10', s2: 'IT-10' },
        { bench: 11, row: 3, col: 3, s1: 'CE-11', s2: 'IT-11' },
        { bench: 12, row: 4, col: 3, s1: 'CE-12', s2: 'IT-12' },
      ],
      desc: 'Travels downwards along Column 3 from the front to the back. If additional columns exist, the snake pattern continues alternating upward and downward.',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hero Overview */}
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #0284c7, #10b981)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HelpCircle size={22} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>
              Serpentine (Snake Column) Seating Allocation Flow Guide
            </h2>
            <p style={{ fontSize: '13px', color: '#94a3b8' }}>
              Standard University Seating Pattern: Dual-Branch Interleaving &amp; Serpentine Traversal
            </p>
          </div>
        </div>

        <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: '1.6' }}>
          This allocation strategy combines two mathematical principles: <b>2-seater branch interleaving</b> (Seat 1 CE &amp; Seat 2 IT) and <b>boustrophedon (serpentine) column traversal</b>. Students are distributed in a continuous winding ribbon from Column 1 down, Column 2 up, and Column 3 down.
        </p>
      </div>

      {/* Visual Snake Flow Path Diagram */}
      <div className="glass-card">
        <div className="card-title-row">
          <div className="card-title">
            <GitCommit size={18} color="#38bdf8" />
            <span>Interactive Allocation Path Matrix</span>
          </div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>Scalable Architecture &bull; Standard 30 Benches / 60 Seats (5 Rows &times; 6 Columns)</span>
        </div>

        {/* Board / Front Header */}
        <div
          style={{
            background: 'linear-gradient(90deg, #1e293b, #0f172a, #1e293b)',
            border: '1px solid #334155',
            borderRadius: '8px',
            padding: '8px',
            textAlign: 'center',
            color: '#94a3b8',
            fontStyle: 'italic',
            fontFamily: 'serif',
            fontSize: '14px',
            marginBottom: '16px',
          }}
        >
          <b style={{ color: '#e2e8f0' }}>FRONT</b> (Teacher's Desk &bull; Blackboard)
        </div>

        {/* Matrix Diagram */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '70px 1fr 1fr 1fr',
            gap: '12px',
            textAlign: 'center',
            fontSize: '13px',
          }}
        >
          {/* Header Row */}
          <div></div>
          <div style={{ fontWeight: 700, color: '#38bdf8', padding: '6px' }}>
            Column 1 <ArrowDown size={14} style={{ verticalAlign: 'middle' }} />
          </div>
          <div style={{ fontWeight: 700, color: '#34d399', padding: '6px' }}>
            Column 2 <ArrowUp size={14} style={{ verticalAlign: 'middle' }} />
          </div>
          <div style={{ fontWeight: 700, color: '#38bdf8', padding: '6px' }}>
            Column 3 <ArrowDown size={14} style={{ verticalAlign: 'middle' }} />
          </div>

          {/* Row 1 */}
          <div style={{ fontStyle: 'italic', fontWeight: 600, color: '#94a3b8', alignSelf: 'center', textAlign: 'right' }}>
            Row 1
          </div>
          {/* R1 C1: Bench 1 */}
          <div className="diagram-cell" style={{ border: '2px solid #38bdf8' }}>
            <div className="cell-step">#1 (Start)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-01</span>
              <span className="it-tag">IT-01</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>
          {/* R1 C2: Bench 8 */}
          <div className="diagram-cell" style={{ border: '2px solid #34d399' }}>
            <div className="cell-step">#8 (End Col 2)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-08</span>
              <span className="it-tag">IT-08</span>
            </div>
            <div className="cell-flow">↷ Turn Right to Col 3</div>
          </div>
          {/* R1 C3: Bench 9 */}
          <div className="diagram-cell" style={{ border: '2px solid #38bdf8' }}>
            <div className="cell-step">#9 (Start Col 3)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-09</span>
              <span className="it-tag">IT-09</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>

          {/* Row 2 */}
          <div style={{ fontStyle: 'italic', fontWeight: 600, color: '#94a3b8', alignSelf: 'center', textAlign: 'right' }}>
            Row 2
          </div>
          {/* R2 C1: Bench 2 */}
          <div className="diagram-cell">
            <div className="cell-step">#2</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-02</span>
              <span className="it-tag">IT-02</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>
          {/* R2 C2: Bench 7 */}
          <div className="diagram-cell">
            <div className="cell-step">#7</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-07</span>
              <span className="it-tag">IT-07</span>
            </div>
            <div className="cell-flow">↑ Up</div>
          </div>
          {/* R2 C3: Bench 10 */}
          <div className="diagram-cell">
            <div className="cell-step">#10</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-10</span>
              <span className="it-tag">IT-10</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>

          {/* Row 3 */}
          <div style={{ fontStyle: 'italic', fontWeight: 600, color: '#94a3b8', alignSelf: 'center', textAlign: 'right' }}>
            Row 3
          </div>
          {/* R3 C1: Bench 3 */}
          <div className="diagram-cell">
            <div className="cell-step">#3</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-03</span>
              <span className="it-tag">IT-03</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>
          {/* R3 C2: Bench 6 */}
          <div className="diagram-cell">
            <div className="cell-step">#6</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-06</span>
              <span className="it-tag">IT-06</span>
            </div>
            <div className="cell-flow">↑ Up</div>
          </div>
          {/* R3 C3: Bench 11 */}
          <div className="diagram-cell">
            <div className="cell-step">#11</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-11</span>
              <span className="it-tag">IT-11</span>
            </div>
            <div className="cell-flow">↓ Down</div>
          </div>

          {/* Row 4 */}
          <div style={{ fontStyle: 'italic', fontWeight: 600, color: '#94a3b8', alignSelf: 'center', textAlign: 'right' }}>
            Row 4
          </div>
          {/* R4 C1: Bench 4 */}
          <div className="diagram-cell" style={{ border: '2px solid #38bdf8' }}>
            <div className="cell-step">#4 (End Col 1)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-04</span>
              <span className="it-tag">IT-04</span>
            </div>
            <div className="cell-flow">↷ Turn Right to Col 2</div>
          </div>
          {/* R4 C2: Bench 5 */}
          <div className="diagram-cell" style={{ border: '2px solid #34d399' }}>
            <div className="cell-step">#5 (Start Col 2)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-05</span>
              <span className="it-tag">IT-05</span>
            </div>
            <div className="cell-flow">↑ Up</div>
          </div>
          {/* R4 C3: Bench 12 */}
          <div className="diagram-cell" style={{ border: '2px solid #38bdf8' }}>
            <div className="cell-step">#12 (End Room)</div>
            <div className="cell-seats">
              <span className="ce-tag">CE-12</span>
              <span className="it-tag">IT-12</span>
            </div>
            <div className="cell-flow">✓ Room Complete</div>
          </div>
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '24px',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid #1e293b',
            flexWrap: 'wrap',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '24px', height: '16px', background: 'rgba(56, 189, 248, 0.3)', border: '1px solid #38bdf8', borderRadius: '3px' }}></div>
            <span style={{ color: '#e2e8f0' }}>Seat 1: Computer Engineering (CE)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '24px', height: '16px', background: 'rgba(52, 211, 153, 0.3)', border: '1px solid #34d399', borderRadius: '3px' }}></div>
            <span style={{ color: '#e2e8f0' }}>Seat 2: Information Technology (IT)</span>
          </div>
        </div>
      </div>

      {/* Step-by-Step Traversal Breakdown */}
      <div className="glass-card">
        <div className="card-title-row">
          <div className="card-title">
            <RotateCw size={18} color="#10b981" />
            <span>Step-by-Step Traversal Guide</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '16px' }}>
          {stepsData.map((s) => (
            <button
              key={s.step}
              onClick={() => setActiveStep(s.step)}
              className={`btn btn-sm ${activeStep === s.step ? 'btn-primary' : 'btn-secondary'}`}
              style={{ whiteSpace: 'nowrap' }}
            >
              Step {s.step}: {s.col}
            </button>
          ))}
        </div>

        {/* Active Step Details */}
        {(() => {
          const cur = stepsData.find((s) => s.step === activeStep) || stepsData[0];
          return (
            <div
              style={{
                background: '#0d1322',
                border: '1px solid #1f293d',
                borderRadius: '8px',
                padding: '18px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h4 style={{ color: '#38bdf8', fontSize: '15px', fontWeight: 700 }}>
                  {cur.col} &bull; {cur.dir}
                </h4>
                <span style={{ fontSize: '12px', color: '#10b981', fontFamily: 'monospace', fontWeight: 700 }}>
                  {cur.range}
                </span>
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '14px', lineHeight: '1.5' }}>
                {cur.desc}
              </p>

              {/* Mini bench preview */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                {cur.items.map((it) => (
                  <div
                    key={it.bench}
                    style={{
                      background: '#151d30',
                      border: '1px solid #243048',
                      borderRadius: '6px',
                      padding: '8px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px', fontFamily: 'monospace' }}>
                      Bench #{it.bench} (R{it.row}:C{it.col})
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <span className="ce-tag" style={{ flex: 1 }}>{it.s1}</span>
                      <span className="it-tag" style={{ flex: 1 }}>{it.s2}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Anti-Cheating & Exam Integrity Architecture */}
      <div className="glass-card">
        <div className="card-title-row">
          <div className="card-title">
            <ShieldCheck size={18} color="#f59e0b" />
            <span>Anti-Malpractice Security Guarantees</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          <div
            style={{
              background: '#0d1322',
              border: '1px solid #1f293d',
              borderRadius: '8px',
              padding: '14px',
            }}
          >
            <h4 style={{ color: '#38bdf8', fontSize: '14px', marginBottom: '6px' }}>
              1. Horizontal Separation
            </h4>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.5' }}>
              On every 2-seater bench, Seat 1 (CE) and Seat 2 (IT) are enrolled in distinct courses/question papers, making sideways copying impossible.
            </p>
          </div>

          <div
            style={{
              background: '#0d1322',
              border: '1px solid #1f293d',
              borderRadius: '8px',
              padding: '14px',
            }}
          >
            <h4 style={{ color: '#34d399', fontSize: '14px', marginBottom: '6px' }}>
              2. Reversed Serpentine Adjacent Rows
            </h4>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.5' }}>
              Because Column 2 fills upwards while Column 1 fills downwards, CE-01 at (Row 1, Col 1) has CE-08 next to them at (Row 1, Col 2), avoiding linear roll clusters.
            </p>
          </div>

          <div
            style={{
              background: '#0d1322',
              border: '1px solid #1f293d',
              borderRadius: '8px',
              padding: '14px',
            }}
          >
            <h4 style={{ color: '#c084fc', fontSize: '14px', marginBottom: '6px' }}>
              3. Predictable Supervisor Routing
            </h4>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.5' }}>
              Junior Supervisors can distribute question papers and sign attendance sheets walking a continuous loop without criss-crossing the hall.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
