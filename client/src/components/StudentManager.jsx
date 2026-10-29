import React, { useState, useEffect } from 'react';
import {
  Database,
  Search,
  Plus,
  Trash2,
  Edit,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  UserPlus,
  Users,
  Building2,
  FileSpreadsheet,
  Download,
  Upload,
} from 'lucide-react';
import { apiUrl } from '../api';

export default function StudentManager({ onStudentDataChange }) {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [notification, setNotification] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    rollNo: '',
    name: '',
    department: 'CO',
    division: 'A',
  });

  const fetchStudents = async () => {
    setLoading(true);
    try {
      let url = '/api/students?limit=1000';
      if (selectedDept !== 'ALL') {
        const [dept, div] = selectedDept.split('-');
        url += `&department=${dept}&division=${div || 'A'}`;
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(apiUrl(url));
      const data = await res.json();
      setStudents(data.students || []);

      // Fetch metadata
      const metaRes = await fetch(apiUrl('/api/departments'));
      const metaData = await metaRes.json();
      setDepartments(metaData || []);
    } catch (err) {
      console.error('Failed to load students from MongoDB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedDept, searchQuery]);

  const showNotify = (msg, isError = false) => {
    setNotification({ msg, isError });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormData({ rollNo: '', name: '', department: 'CO', division: 'A' });
    setModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      rollNo: student.rollNo,
      name: student.name,
      department: student.department,
      division: student.division,
    });
    setModalOpen(true);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.rollNo || !formData.name || !formData.department) {
      showNotify('All fields are required', true);
      return;
    }

    try {
      if (editingStudent) {
        const studentId = editingStudent._id || editingStudent.id;
        const res = await fetch(apiUrl(`/api/students/${studentId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to update student');
        }
        showNotify(`Candidate ${formData.rollNo} updated successfully!`);
      } else {
        const res = await fetch(apiUrl('/api/students'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to add student');
        }
        showNotify(`Candidate ${formData.rollNo} added to MongoDB!`);
      }

      setModalOpen(false);
      fetchStudents();
      if (onStudentDataChange) onStudentDataChange();
    } catch (err) {
      showNotify(err.message, true);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Are you sure you want to remove candidate ${student.name} (${student.rollNo})?`)) {
      return;
    }

    try {
      const studentId = student._id || student.id;
      const res = await fetch(apiUrl(`/api/students/${studentId}`), { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete student');
      showNotify(`Removed ${student.name} from MongoDB`);
      fetchStudents();
      if (onStudentDataChange) onStudentDataChange();
    } catch (err) {
      showNotify(err.message, true);
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Re-seed all 5 departments (CO, IT, AI, ECS, ME) from embedded database files into MongoDB?')) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/students/seed'), { method: 'POST' });
      const data = await res.json();
      showNotify(`Database re-seeded! Total: ${data.totalInserted} students`);
      fetchStudents();
      if (onStudentDataChange) onStudentDataChange();
    } catch (err) {
      showNotify('Re-seed failed: ' + err.message, true);
    } finally {
      setLoading(false);
    }
  };

  // Bulk CSV / Text Import Handler
  const handleBulkImport = async () => {
    if (!bulkText.trim()) {
      showNotify('Please paste candidate data in CSV format', true);
      return;
    }

    setBulkLoading(true);
    const lines = bulkText.trim().split('\n');
    let imported = 0;
    let failed = 0;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || line.toLowerCase().startsWith('roll')) continue;

      const parts = line.split(/[,\t]/).map((p) => p.trim());
      if (parts.length >= 2) {
        const [rollNo, name, department = 'CO', division = 'A'] = parts;
        try {
          const res = await fetch(apiUrl('/api/students'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rollNo, name, department, division }),
          });
          if (res.ok) imported++;
          else failed++;
        } catch {
          failed++;
        }
      }
    }

    setBulkLoading(false);
    setBulkModalOpen(false);
    setBulkText('');
    showNotify(`Bulk Import Complete: ${imported} added${failed > 0 ? `, ${failed} failed/duplicates` : ''}!`);
    fetchStudents();
    if (onStudentDataChange) onStudentDataChange();
  };

  // Export current list to CSV
  const handleExportCSV = () => {
    if (students.length === 0) {
      showNotify('No candidates available to export', true);
      return;
    }

    const headers = 'RollNo,Name,Department,Division\n';
    const rows = students
      .map((s) => `"${s.rollNo}","${s.name}","${s.department}","${s.division}"`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `VPPCOE_Candidates_${selectedDept}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotify('Candidate registry exported to CSV!');
  };

  const totalCount = departments.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="glass-card student-manager-card">
      <div className="card-title-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div className="card-title">
            <Database size={20} color="#10b981" />
            <span>MongoDB Candidate & Examinee Registry</span>
          </div>
          <p className="registry-subtitle">
            Collection: <code>students</code> &bull; Total Registered Examinees: <b style={{ color: '#1e40af' }}>{totalCount || 355}</b>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleExportCSV}
            className="btn btn-secondary btn-sm"
            title="Export candidate list as CSV file"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setBulkModalOpen(true)}
            className="btn btn-secondary btn-sm"
            title="Import candidates from CSV or copied roll list"
          >
            <Upload size={14} />
            <span>Bulk Import</span>
          </button>

          <button
            onClick={handleReseed}
            className="btn btn-secondary btn-sm"
            title="Re-sync all 290 students from embedded txt files"
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>Re-seed DB</span>
          </button>

          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
            <UserPlus size={15} />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className={`notification-pill ${notification.isError ? 'error' : 'success'}`}>
          {notification.isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="filter-search-row">
        <div className="dept-tabs-scroll">
          <button
            onClick={() => setSelectedDept('ALL')}
            className={`room-pill-tab ${selectedDept === 'ALL' ? 'active' : ''}`}
          >
            All Departments ({totalCount || 290})
          </button>
          {departments.map((d) => {
            const key = `${d.department}-${d.division}`;
            return (
              <button
                key={key}
                onClick={() => setSelectedDept(key)}
                className={`room-pill-tab ${selectedDept === key ? 'active' : ''}`}
              >
                <span>{d.department}-{d.division} ({d.count})</span>
              </button>
            );
          })}
        </div>

        <div className="search-input-wrapper">
          <Search size={15} color="#94a3b8" className="search-icon" />
          <input
            type="text"
            className="form-input search-bench-input"
            placeholder="Search candidate by roll no or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="data-table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>Roll / Seat Number</th>
              <th>Candidate Full Name</th>
              <th>Department</th>
              <th>Division</th>
              <th style={{ textAlign: 'right', width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                  {loading ? 'Fetching records from MongoDB Atlas...' : 'No candidate records match your query.'}
                </td>
              </tr>
            ) : (
              students.map((s, index) => (
                <tr key={s._id || s.id || index}>
                  <td style={{ color: '#64748b', fontSize: '12px' }}>{index + 1}</td>
                  <td className="roll-cell">{s.rollNo}</td>
                  <td
                    className="candidate-name-cell"
                    style={{
                      color: '#0f172a',
                      fontWeight: 700,
                      fontSize: '14px',
                      letterSpacing: '0.2px',
                    }}
                  >
                    {s.name}
                  </td>
                  <td>
                    <span className={`dept-badge ${s.department}`}>{s.department}</span>
                  </td>
                  <td style={{ fontWeight: 500, color: '#334155' }}>{s.division}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="delete-btn"
                        style={{ color: '#2563eb' }}
                        title="Edit Candidate"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(s)}
                        className="delete-btn"
                        title="Delete Candidate"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Dialog for Single Add / Edit */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card">
            <div className="modal-header">
              <div className="card-title">
                <UserPlus size={18} color="#38bdf8" />
                <span>{editingStudent ? 'Edit Candidate Details' : 'Register New Candidate'}</span>
              </div>
              <button onClick={() => setModalOpen(false)} className="close-btn" title="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="modal-form">
              <div className="form-group">
                <label className="form-label">Seat / Roll Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. vu4s2627001"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Candidate Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    className="form-select"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="CO">CO (Computer Engineering)</option>
                    <option value="IT">IT (Information Technology)</option>
                    <option value="AI">AI (Artificial Intelligence)</option>
                    <option value="ECS">ECS (Electronics & CS)</option>
                    <option value="ME">ME (Mechatronics Engineering)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Division</label>
                  <select
                    className="form-select"
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  >
                    <option value="A">Division A</option>
                    <option value="B">Division B</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStudent ? 'Save Changes' : 'Register Candidate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Dialog for Bulk CSV Import */}
      {bulkModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card">
            <div className="modal-header">
              <div className="card-title">
                <FileSpreadsheet size={18} color="#10b981" />
                <span>Bulk Import Candidates (CSV / Tab Format)</span>
              </div>
              <button onClick={() => setBulkModalOpen(false)} className="close-btn" title="Close">
                <X size={18} />
              </button>
            </div>

            <p className="modal-lead-text">
              Paste lines from Excel or a CSV file. Format: <code>RollNo, Name, Department, Division</code>
            </p>

            <div className="form-group">
              <textarea
                className="form-input form-textarea"
                rows="8"
                placeholder={`vu4s2627001, Aarav Sharma, CO, A\nvu4s2627002, Diya Patel, CO, A\nvu4s2627003, Rohan Verma, IT, A`}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
              ></textarea>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                onClick={() => setBulkModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkImport}
                disabled={bulkLoading}
                className="btn btn-primary"
              >
                {bulkLoading ? 'Importing Candidates...' : 'Import into MongoDB'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
