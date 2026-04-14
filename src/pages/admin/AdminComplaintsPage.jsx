import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaSearch, FaFilter, FaUserCheck, FaCheckCircle, 
  FaHourglassHalf, FaClock, 
  FaCalendarAlt, FaSpinner, FaSync, FaTimes, FaUserPlus
} from 'react-icons/fa';
import { getAllComplaints, assignComplaint, getOfficersByDepartment } from '../../services/adminService';

const DEPARTMENTS = ['road', 'water', 'electricity', 'garbage', 'infrastructure', 'education'];

const getDepartmentDisplay = (dept) => {
  const deptMap = {
    road: 'Road Department',
    water: 'Water Department',
    electricity: 'Electricity Department',
    garbage: 'Garbage Department',
    infrastructure: 'Infrastructure Department',
    education: 'Education Department',
  };
  return deptMap[dept] || dept;
};

const AdminComplaintsPage = ({ t }) => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOfficers, setLoadingOfficers] = useState(false);
  const [pageError, setPageError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const c = await getAllComplaints({ 
        status: statusFilter, 
        department: deptFilter, 
        priority: priorityFilter, 
        search: searchTerm 
      });
      console.log('📋 Complaints from API:', c);
      setComplaints(c);
    } catch (err) {
      setPageError(err.response?.data?.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, deptFilter, priorityFilter, searchTerm]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleOpenAssignModal = async (complaint) => {
    setSelectedComplaint(complaint);
    setActionError('');
    setLoadingOfficers(true);
    
    try {
      const officersList = await getOfficersByDepartment(complaint.department);
      setOfficers(officersList);
      console.log(`📋 Loaded ${officersList.length} officers from ${complaint.department} department`);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to load officers.');
    } finally {
      setLoadingOfficers(false);
    }
    
    setShowAssignModal(true);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchAll();
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDeptFilter('all');
    setPriorityFilter('all');
  };

  const handleAssignOfficer = async (officerId) => {
    setSubmitting(true);
    setActionError('');
    try {
      const updated = await assignComplaint(selectedComplaint._id, officerId);
      setComplaints(prev => prev.map(c => c._id === updated._id ? updated : c));
      alert(`✅ Complaint assigned to ${updated.assignedTo?.firstName} ${updated.assignedTo?.lastName} successfully!`);
      setShowAssignModal(false);
      setSelectedComplaint(null);
      setOfficers([]);
      fetchAll();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to assign.');
    } finally {
      setSubmitting(false);
    }
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => ['reported', 'pending'].includes(c.status)).length,
    inProgress: complaints.filter(c => ['in-progress', 'acknowledged', 'almost-resolved'].includes(c.status)).length,
    resolved: complaints.filter(c => ['resolved', 'completed'].includes(c.status)).length,
    urgent: complaints.filter(c => c.priority === 'urgent').length,
  };

  const getStatusBadge = (s) => {
    const badges = {
      pending: <span className="status-badge pending"><FaHourglassHalf /> Pending</span>,
      reported: <span className="status-badge pending"><FaHourglassHalf /> Reported</span>,
      'in-progress': <span className="status-badge in-progress"><FaClock /> In Progress</span>,
      acknowledged: <span className="status-badge in-progress"><FaClock /> Acknowledged</span>,
      resolved: <span className="status-badge resolved"><FaCheckCircle /> Resolved</span>,
      completed: <span className="status-badge resolved"><FaCheckCircle /> Completed</span>,
    };
    return badges[s] || <span className="status-badge">{s}</span>;
  };

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h2>📋 Manage Complaints</h2>
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
          ← Back to Dashboard
        </button>
      </div>

      {pageError && (
        <div className="error-message glass-card" style={{ padding: 16, marginBottom: 16 }}>
          {pageError}
        </div>
      )}

      <div className="stats-grid-small">
        {[
          ['Total', stats.total, ''],
          ['Pending', stats.pending, 'pending'],
          ['In Progress', stats.inProgress, 'in-progress'],
          ['Resolved', stats.resolved, 'resolved'],
          ['Urgent', stats.urgent, 'urgent']
        ].map(([l, v, c]) => (
          <div key={l} className={`stat-card mini glass-card ${c}`}>
            <span className="stat-label">{l}</span>
            <span className="stat-value">{v}</span>
          </div>
        ))}
      </div>

      <div className="search-filters-wrapper glass-card">
        <form className="search-bar-container" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <FaSearch className="search-icon-left" />
            <input
              type="text"
              placeholder="Search by complaint ID, title, or citizen name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button type="button" className="clear-search" onClick={() => setSearchTerm('')}>
                <FaTimes />
              </button>
            )}
            <button type="submit" className="search-submit-btn">
              Search
            </button>
          </div>
        </form>

        <div className="filters-row">
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select">
              <option value="all">📊 All Status</option>
              <option value="reported">📝 Reported</option>
              <option value="acknowledged">👁️ Acknowledged</option>
              <option value="in-progress">⚙️ In Progress</option>
              <option value="almost-resolved">🔄 Almost Resolved</option>
              <option value="resolved">✅ Resolved</option>
              <option value="completed">🎉 Completed</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="filter-select">
              <option value="all">🏢 All Departments</option>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="filter-select">
              <option value="all">⚡ All Priority</option>
              <option value="urgent">🔴 Urgent</option>
              <option value="high">🟠 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>

          <button type="button" className="clear-filters-btn" onClick={handleClearSearch}>
            <FaSync /> Clear Filters
          </button>
        </div>

        {(statusFilter !== 'all' || deptFilter !== 'all' || priorityFilter !== 'all' || searchTerm) && (
          <div className="active-filters">
            <span className="active-filters-label">Active filters:</span>
            {searchTerm && (
              <span className="filter-tag">
                🔍 Search: {searchTerm}
                <button onClick={() => setSearchTerm('')}>×</button>
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="filter-tag">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter('all')}>×</button>
              </span>
            )}
            {deptFilter !== 'all' && (
              <span className="filter-tag">
                Dept: {deptFilter}
                <button onClick={() => setDeptFilter('all')}>×</button>
              </span>
            )}
            {priorityFilter !== 'all' && (
              <span className="filter-tag">
                Priority: {priorityFilter}
                <button onClick={() => setPriorityFilter('all')}>×</button>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="data-table-container glass-card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <FaSpinner className="spin" style={{ fontSize: 28 }} />
            <p style={{ marginTop: 12 }}>Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="no-data">
            <FaSearch size={50} style={{ color: '#ccc', marginBottom: 15 }} />
            <p>No complaints found matching your criteria</p>
            <button className="clear-filters-btn" onClick={handleClearSearch}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Citizen</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Assigned To</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td className="id-cell">{c.complaintId || c._id.slice(-6).toUpperCase()}</td>
                    <td className="complaint-title">{c.title}</td>
                    <td className="name-cell">
                      {c.reportedBy ? `${c.reportedBy.firstName} ${c.reportedBy.lastName}` : '—'}
                    </td>
                    <td className="department-cell"><span className="department-tag">{getDepartmentDisplay(c.department)}</span></td>
                    <td className="date-cell"><FaCalendarAlt /> {new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="status-cell">{getStatusBadge(c.status)}</td>
                    <td className="progress-cell">
                      <div className="progress-container">
                        <div className="progress-bar-wrapper">
                          <div className="progress-bar-bg">
                            <div 
                              className="progress-bar-fill" 
                              style={{ 
                                width: `${c.progress || 0}%`,
                                backgroundColor: c.status === 'resolved' ? '#28a745' : '#ff9933'
                              }}
                            />
                          </div>
                          <span className="progress-percentage">{c.progress || 0}%</span>
                        </div>
                      </div>
                    </td>
                    <td className="assigned-cell">
                      {c.assignedTo ? (
                        <span className="assigned-info">
                          <FaUserCheck /> {c.assignedTo.firstName} {c.assignedTo.lastName}
                        </span>
                      ) : (
                        <span className="unassigned">Unassigned</span>
                      )}
                    </td>
                    <td className="actions-cell">
                      {!c.assignedTo ? (
                        <button 
                          className="action-btn assign" 
                          onClick={() => handleOpenAssignModal(c)}
                          title={`Assign to officer from ${getDepartmentDisplay(c.department)}`}
                        >
                          <FaUserPlus /> Assign
                        </button>
                      ) : (
                        <span className="assigned-info">
                          <FaUserCheck /> Assigned
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAssignModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3>Assign Complaint to Officer</h3>
            
            {selectedComplaint.assignedTo ? (
              <div style={{ background: '#fff3cd', padding: '15px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #ffc107' }}>
                <p><strong>⚠️ Already Assigned!</strong></p>
                <p>This complaint is currently assigned to <strong>{selectedComplaint.assignedTo.firstName} {selectedComplaint.assignedTo.lastName}</strong></p>
              </div>
            ) : (
              <div style={{ background: '#e8f0fe', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                <p><strong>📋 Complaint ID:</strong> {selectedComplaint.complaintId || selectedComplaint._id.slice(-6).toUpperCase()}</p>
                <p><strong>📝 Title:</strong> {selectedComplaint.title}</p>
                <p><strong>🏢 Department:</strong> <span style={{ color: '#000080', fontWeight: 'bold' }}>{getDepartmentDisplay(selectedComplaint.department)}</span></p>
              </div>
            )}
            
            {actionError && <div className="error-message">{actionError}</div>}
            
            {!selectedComplaint.assignedTo && (
              <>
                <div className="officer-list">
                  <h4>👥 Available Officers in {getDepartmentDisplay(selectedComplaint.department)}</h4>
                  {loadingOfficers ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <FaSpinner className="spin" style={{ fontSize: 24 }} />
                      <p>Loading officers...</p>
                    </div>
                  ) : officers.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px', background: '#fff3cd', borderRadius: '8px' }}>
                      <p>⚠️ No active officers found in {getDepartmentDisplay(selectedComplaint.department)} department.</p>
                      <button 
                        className="submit-btn" 
                        style={{ marginTop: '10px', padding: '8px 16px' }}
                        onClick={() => navigate('/admin/officers')}
                      >
                        Add Officer
                      </button>
                    </div>
                  ) : (
                    officers.map(o => (
                      <div key={o._id} className="officer-item">
                        <div className="officer-info">
                          <strong>{o.firstName} {o.lastName}</strong>
                          <small>📛 ID: {o.employeeId}</small>
                          <small>📧 {o.email}</small>
                          <small>📞 {o.mobile}</small>
                        </div>
                        <button 
                          className="assign-btn" 
                          onClick={() => handleAssignOfficer(o._id)} 
                          disabled={submitting}
                        >
                          {submitting ? <FaSpinner className="spin" /> : 'Assign ✓'}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowAssignModal(false)} disabled={submitting}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaintsPage;