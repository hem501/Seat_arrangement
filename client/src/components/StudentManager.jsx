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
} from 'lucide-react';

export default function StudentManager({ onStudentDataChange }) {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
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

      const res = await fetch(url);
      const data = await res.json();
      setStudents(data.students || []);

      // Fetch metadata
      const metaRes = await fetch('/api/departments');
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
        const res = await fetch(`/api/students/${editingStudent._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to update student');
        }
        showNotify(`Student ${formData.rollNo} updated successfully!`);
      } else {
        const res = await fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to add student');
        }
        showNotify(`Student ${formData.rollNo} added to MongoDB!`);
      }

      setModalOpen(false);
      fetchStudents();
      if (onStudentDataChange) onStudentDataChange();
    } catch (err) {
      showNotify(err.message, true);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Are you sure you want to remove ${student.name} (${student.rollNo})?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/students/${student._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete student');
      showNotify(`Removed ${student.name} from MongoDB`);
      fetchStudents();
      if (onStudentDataChange) onStudentDataChange();
    } catch (err) {
      showNotify(err.message, true);
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Re-seed all 4 departments from database files into MongoDB?')) return;
    setLoading(true);
    try {
      const res = await fetch('/api/students/seed', { method: 'POST' });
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

  const totalCount = departments.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="glass-card">
      <div className="card-title-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div className="card-title">
            <Database size={20} color="#10b981" />
            <span>MongoDB Student Records</span>
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
            Live collection: <b style={{ color: '#fff' }}>students</b> &bull; Total Registered: {totalCount}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={handleReseed} className="btn btn-secondary btn-sm" title="Re-sync from text files">
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Re-seed Database
          </button>
          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
            <UserPlus size={15} /> Add Student
          </button>
        </div>
      </div>

      {notification && (
        <div
          style={{
            background: notification.isError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            border: `1px solid ${notification.isError ? '#ef4444' : '#10b981'}`,
            color: notification.isError ? '#f87171' : '#34d399',
            borderRadius: '6px',
            padding: '10px 14px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
          }}
        >
          {notification.isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          <button
            onClick={() => setSelectedDept('ALL')}
            className={`btn btn-sm ${selectedDept === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All Departments ({totalCount})
          </button>
          {departments.map((d) => {
            const key = `${d.department}-${d.division}`;
            return (
              <button
                key={key}
                onClick={() => setSelectedDept(key)}
                className={`btn btn-sm ${selectedDept === key ? 'btn-primary' : 'btn-secondary'}`}
              >
                {d.department}-{d.division} ({d.count})
              </button>
            );
          })}
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <Search
            size={16}
            color="#94a3b8"
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '34px', fontSize: '13px' }}
            placeholder="Search by roll no or name..."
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
              <th style={{ width: '60px' }}>#</th>
              <th>Roll Number</th>
              <th>Full Name</th>
              <th>Department</th>
              <th>Division</th>
              <th style={{ textAlign: 'right', width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>
                  {loading ? 'Querying MongoDB...' : 'No students found matching your criteria.'}
                </td>
              </tr>
            ) : (
              students.map((s, index) => (
                <tr key={s._id}>
                  <td style={{ color: '#64748b', fontSize: '12px' }}>{index + 1}</td>
                  <td className="roll-cell">{s.rollNo}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>
                    <span className={`dept-badge ${s.department}`}>{s.department}</span>
                  </td>
                  <td>{s.division}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="delete-btn"
                        style={{ color: '#38bdf8' }}
                        title="Edit Student"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(s)}
                        className="delete-btn"
                        title="Delete Student"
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '17px', color: '#fff' }}>
                {editingStudent ? 'Edit Student Details' : 'Add Student to MongoDB'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm}>
              <div className="form-group">
                <label className="form-label">Roll Number</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. vu4s2627301"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Aditi Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="inputs-row" style={{ marginBottom: '16px' }}>
                <div>
                  <label className="form-label">Department</label>
                  <select
                    className="form-select"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="CO">CO (Computer)</option>
                    <option value="IT">IT (Info Tech)</option>
                    <option value="AI">AI (Artificial Intel)</option>
                    <option value="ECS">ECS (Elec & CS)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Division</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStudent ? 'Save Changes' : 'Add to MongoDB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
