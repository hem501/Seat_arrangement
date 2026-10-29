import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import AnalyticsBar from './components/AnalyticsBar';
import PlanGenerator from './components/PlanGenerator';
import BenchView from './components/BenchView';
import PrintView from './components/PrintView';
import StudentManager from './components/StudentManager';
import { Armchair, Printer, Database } from 'lucide-react';
import { startTour } from './tour';
import { apiUrl } from './api';
import Login from './components/Login';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('coe_admin_auth') === 'true';
  });

  const handleLogout = () => {
    sessionStorage.removeItem('coe_admin_auth');
    sessionStorage.removeItem('coe_admin_user');
    setIsAuthenticated(false);
  };
  const [activeTab, setActiveTab] = useState('PLAN');
  const [examType, setExamType] = useState('End Sem');

  const [groups, setGroups] = useState([
    { department: 'CO', division: 'A', subject: 'DBMS - Database Management Systems' },
    { department: 'IT', division: 'A', subject: 'WT - Web Technologies' },
  ]);

  const [rooms, setRooms] = useState([
    { roomName: 'Hall 101', rows: 10, cols: 3, capacity: 30 },
    { roomName: 'Hall 102', rows: 10, cols: 3, capacity: 30 },
    { roomName: 'Hall 103', rows: 10, cols: 3, capacity: 30 },
    { roomName: 'Hall 201', rows: 10, cols: 3, capacity: 30 },
    { roomName: 'Hall 202', rows: 10, cols: 3, capacity: 30 },
  ]);

  const [dbStatus, setDbStatus] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch Health & Departments from MongoDB via apiUrl helper
  const fetchMetadata = async () => {
    try {
      const [hRes, dRes] = await Promise.all([
        fetch(apiUrl('/api/health')),
        fetch(apiUrl('/api/departments')),
      ]);
      const [hData, dData] = await Promise.all([hRes.json(), dRes.json()]);
      setDbStatus(hData);
      setDepartments(dData || []);
    } catch (err) {
      console.error('Error fetching MongoDB metadata:', err);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  // Automated 9-Minute Keep-Alive Ping (Prevents Render Free Tier backend from spinning down)
  useEffect(() => {
    const PING_INTERVAL = 9 * 60 * 1000; // 9 minutes (Render sleeps after 15 minutes of zero HTTP requests)
    const intervalId = setInterval(() => {
      fetch(apiUrl('/api/health'))
        .then((r) => r.json())
        .then((data) => {
          setDbStatus(data);
          console.log('[Render Keep-Alive] Inbound ping dispatched at', new Date().toLocaleTimeString());
        })
        .catch((err) => {
          console.debug('[Render Keep-Alive] Ping notice:', err);
        });
    }, PING_INTERVAL);

    return () => clearInterval(intervalId);
  }, []);

  // Generate Seating Plan (Calls exact serpentine algorithm with MongoDB data)
  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/seating/generate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examType,
          groups,
          rooms,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to generate seating arrangement');
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate initial plan once metadata loads
  useEffect(() => {
    if (dbStatus?.mongoConnected) {
      handleGenerate();
    }
  }, [dbStatus?.mongoConnected]);

  const handleStartWalkthrough = () => {
    startTour(setActiveTab);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-container">
      {/* Top University Institutional Header */}
      <Header
        dbStatus={dbStatus}
        onStartTour={handleStartWalkthrough}
        onRefreshMeta={fetchMetadata}
        onLogout={handleLogout}
      />

      {/* Main Navigation Tabs */}
      <nav className="nav-tabs no-print" id="tour-nav-tabs">
        <button
          id="tour-tab-plan"
          className={`tab-btn ${activeTab === 'PLAN' ? 'active' : ''}`}
          onClick={() => setActiveTab('PLAN')}
        >
          <Armchair size={17} />
          <span>Seating Plan & Layout</span>
        </button>

        <button
          id="tour-tab-print"
          className={`tab-btn ${activeTab === 'PRINT' ? 'active' : ''}`}
          onClick={() => setActiveTab('PRINT')}
        >
          <Printer size={17} />
          <span>Examination Documentation & Notices</span>
        </button>

        <button
          id="tour-tab-students"
          className={`tab-btn ${activeTab === 'STUDENTS' ? 'active' : ''}`}
          onClick={() => setActiveTab('STUDENTS')}
        >
          <Database size={17} />
          <span>Candidate Master Database</span>
        </button>
      </nav>

      {/* Real-time Analytics Dashboard */}
      {activeTab === 'PLAN' && (
        <div id="tour-analytics-bar">
          <AnalyticsBar result={result} totalDbStudents={dbStatus?.studentCount} />
        </div>
      )}

      {/* Tab 1: Seating Plan & Visualizer */}
      {activeTab === 'PLAN' && (
        <div className="generator-grid">
          <div id="tour-plan-generator">
            <PlanGenerator
              examType={examType}
              setExamType={setExamType}
              groups={groups}
              setGroups={setGroups}
              rooms={rooms}
              setRooms={setRooms}
              departments={departments}
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
            />
          </div>

          <div id="tour-bench-view">
            <BenchView
              allocations={result?.allocations}
              roomGrids={result?.roomGrids}
              examType={result?.examType || examType}
              summary={result?.summary || 'Exam Seating Arrangement'}
              groups={groups}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Official Print Layout */}
      {activeTab === 'PRINT' && (
        <PrintView
          allocations={result?.allocations}
          roomGrids={result?.roomGrids}
          examType={result?.examType || examType}
          summary={result?.summary || 'Exam Seating Arrangement'}
        />
      )}

      {/* Tab 3: MongoDB Student Database Manager */}
      {activeTab === 'STUDENTS' && (
        <StudentManager onStudentDataChange={fetchMetadata} />
      )}
    </div>
  );
}
