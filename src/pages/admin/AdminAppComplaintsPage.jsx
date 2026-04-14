import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaSearch, FaEye, FaEdit, FaTrash, 
  FaSpinner, FaTimes, FaFilter, FaClock, FaUser
} from 'react-icons/fa';
import { 
  getAllAppComplaints, 
  updateAppComplaintStatus, 
  deleteAppComplaint,
  getAppComplaintStats
} from '../../services/appComplaintService';

const AdminAppComplaintsPage = ({ t }) => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const complaintTypes = {
    bug: { name: 'Bug', icon: '🐛', color: '#4a90e2' },
    crash: { name: 'Crash', icon: '💥', color: '#dc3545' },
    ui: { name: 'UI/UX', icon: '🎨', color: '#9b59b6' },
    performance: { name: 'Performance', icon: '⚡', color: '#fd7e14' },
    feature: { name: 'Feature Request', icon: '✨', color: '#28a745' },
    login: { name: 'Login/Auth', icon: '🔐', color: '#ffc107' },
    data: { name: 'Data Sync', icon: '🔄', color: '#17a2b8' },
    other: { name: 'Other', icon: '❓', color: '#6c757d' }
  };

  const severityColors = {
    low: '#28a745',
    medium: '#ffc107',
    high: '#fd7e14',
    critical: '#dc3545'
  };

  const statusColors = {
    pending: '#6c757d',
    investigating: '#17a2b8',
    'in-progress': '#ffc107',
    resolved: '#28a745',
    closed: '#6c757d'
  };

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllAppComplaints({
        status: statusFilter,
        type: typeFilter,
        severity: severityFilter,
        search: searchTerm
      });
      setComplaints(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, severityFilter, searchTerm]);

  const fetchStats = async () => {
    try {
      const data = await getAppComplaintStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, [fetchComplaints]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
    setSeverityFilter('all');
  };

  const handleUpdateStatus = async () => {
    setSubmitting(true);
    try {
      await updateAppComplaintStatus(selectedComplaint._id, newStatus, adminResponse);
      setShowResponseModal(false);
      setSelectedComplaint(null);
      setAdminResponse('');
      setNewStatus('');
      fetchComplaints();
      fetchStats();
      alert('✅ Status updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this app complaint?')) return;
    try {
      await deleteAppComplaint(id);
      fetchComplaints();
      fetchStats();
      alert('✅ Complaint deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const getStatusBadge = (status) => {
    const statusNames = {
      pending: 'Pending',
      investigating: 'Investigating',
      'in-progress': 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed'
    };
    return (
      <span className="status-badge" style={{ backgroundColor: statusColors[status], color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>
        {statusNames[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="admin-page-container" style={{ textAlign: 'center', padding: 60 }}>
        <FaSpinner className="spin" style={{ fontSize: 32 }} />
        <p>Loading app complaints...</p>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h2>🐛 App Issue Reports</h2>
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>← Back</button>
      </div>

      {error && <div className="error-message glass-card">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid-small">
          <div className="stat-card mini glass-card"><span className="stat-label">Total</span><span className="stat-value">{stats.total}</span></div>
          <div className="stat-card mini glass-card"><span className="stat-label">Pending</span><span className="stat-value" style={{ color: '#6c757d' }}>{stats.pending}</span></div>
          <div className="stat-card mini glass-card"><span className="stat-label">Investigating</span><span className="stat-value" style={{ color: '#17a2b8' }}>{stats.investigating}</span></div>
          <div className="stat-card mini glass-card"><span className="stat-label">In Progress</span><span className="stat-value" style={{ color: '#ffc107' }}>{stats.inProgress}</span></div>
          <div className="stat-card mini glass-card"><span className="stat-label">Resolved</span><span className="stat-value" style={{ color: '#28a745' }}>{stats.resolved}</span></div>
        </div>
      )}

      {/* Filters */}
      <div className="search-filters-wrapper glass-card">
        <form className="search-bar-container" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <FaSearch className="search-icon-left" />
            <input
              type="text"
              placeholder="Search by title, description, or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button type="button" className="clear-search" onClick={() => setSearchTerm('')}>
                <FaTimes />
              </button>
            )}
            <button type="submit" className="search-submit-btn">Search</button>
          </div>
        </form>

        <div className="filters-row">
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="investigating">Investigating</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              {Object.entries(complaintTypes).map(([key, val]) => (
                <option key={key} value={key}>{val.icon} {val.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
              <option value="all">All Severity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <button type="button" className="clear-filters-btn" onClick={handleClearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="data-table-container glass-card">
        {complaints.length === 0 ? (
          <div className="no-data">No app complaints found</div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>User</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td className="id-cell">{c.complaintId || c._id.slice(-6).toUpperCase()}</td>
                    <td>
                      <span className="type-badge" style={{ backgroundColor: complaintTypes[c.type]?.color + '20', color: complaintTypes[c.type]?.color, padding: '4px 8px', borderRadius: '20px', fontSize: '12px' }}>
                        {complaintTypes[c.type]?.icon} {complaintTypes[c.type]?.name}
                      </span>
                    </td>
                    <td className="complaint-title">{c.title}</td>
                    <td><FaUser /> {c.reportedByName || 'Anonymous'}</td>
                    <td>
                      <span className="severity-badge" style={{ backgroundColor: severityColors[c.severity], color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>
                        {c.severity}
                      </span>
                    </td>
                    <td>{getStatusBadge(c.status)}</td>
                    <td><FaClock /> {new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="actions-cell">
                      <button className="action-btn view" onClick={() => { setSelectedComplaint(c); setShowDetailModal(true); }} title="View Details"><FaEye /></button>
                      <button className="action-btn edit" onClick={() => { setSelectedComplaint(c); setNewStatus(c.status); setAdminResponse(c.adminResponse || ''); setShowResponseModal(true); }} title="Update Status"><FaEdit /></button>
                      <button className="action-btn delete" onClick={() => handleDelete(c._id)} title="Delete"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3>App Issue Details</h3>
            <div className="complaint-detail">
              <div className="detail-row"><strong>ID:</strong> {selectedComplaint.complaintId || selectedComplaint._id}</div>
              <div className="detail-row"><strong>Type:</strong> {complaintTypes[selectedComplaint.type]?.icon} {complaintTypes[selectedComplaint.type]?.name}</div>
              <div className="detail-row"><strong>Title:</strong> {selectedComplaint.title}</div>
              <div className="detail-row"><strong>Description:</strong> <p>{selectedComplaint.description}</p></div>
              <div className="detail-row"><strong>Severity:</strong> <span className="severity-badge" style={{ backgroundColor: severityColors[selectedComplaint.severity] }}>{selectedComplaint.severity}</span></div>
              <div className="detail-row"><strong>Status:</strong> {getStatusBadge(selectedComplaint.status)}</div>
              <div className="detail-row"><strong>Reported By:</strong> {selectedComplaint.reportedByName} ({selectedComplaint.reportedBy?.email || 'N/A'})</div>
              <div className="detail-row"><strong>Device:</strong> {selectedComplaint.device || 'N/A'}</div>
              <div className="detail-row"><strong>OS:</strong> {selectedComplaint.os || 'N/A'}</div>
              <div className="detail-row"><strong>App Version:</strong> {selectedComplaint.appVersion || 'N/A'}</div>
              {selectedComplaint.adminResponse && (
                <div className="detail-row"><strong>Admin Response:</strong> <p>{selectedComplaint.adminResponse}</p></div>
              )}
              <div className="detail-row"><strong>Submitted:</strong> {new Date(selectedComplaint.createdAt).toLocaleString()}</div>
              {selectedComplaint.resolvedAt && <div className="detail-row"><strong>Resolved:</strong> {new Date(selectedComplaint.resolvedAt).toLocaleString()}</div>}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDetailModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && selectedComplaint && (
        <div className="modal-overlay" onClick={() => setShowResponseModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3>Update App Issue</h3>
            <div className="form-group">
              <label>Status</label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="investigating">Investigating</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Response to User (Optional)</label>
              <textarea
                rows="4"
                value={adminResponse}
                onChange={e => setAdminResponse(e.target.value)}
                placeholder="Add a response that will be shown to the user..."
              />
            </div>
            <div className="modal-actions">
              <button className="submit-btn" onClick={handleUpdateStatus} disabled={submitting}>
                {submitting ? <FaSpinner className="spin" /> : 'Update'}
              </button>
              <button className="cancel-btn" onClick={() => setShowResponseModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppComplaintsPage;