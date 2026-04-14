import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaSearch, FaEye, FaEdit, FaTrash, FaStar,
  FaSpinner, FaTimes, FaFilter, FaClock, FaUser,
} from 'react-icons/fa';
import { 
  getAllAppFeedback, 
  updateAppFeedbackStatus, 
  deleteAppFeedback,
  getAppFeedbackStats
} from '../../services/appFeedbackService';

const AdminAppFeedbackPage = ({ t }) => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const categories = {
    usability: { name: 'Usability', icon: '🎯', color: '#4a90e2' },
    features: { name: 'Features', icon: '✨', color: '#28a745' },
    performance: { name: 'Performance', icon: '⚡', color: '#fd7e14' },
    design: { name: 'Design', icon: '🎨', color: '#9b59b6' },
    bug: { name: 'Bug', icon: '🐛', color: '#dc3545' },
    other: { name: 'Other', icon: '💬', color: '#6c757d' }
  };

  const statusColors = {
    pending: '#6c757d',
    reviewed: '#17a2b8',
    addressed: '#28a745'
  };

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllAppFeedback({
        status: statusFilter,
        category: categoryFilter,
        rating: ratingFilter,
        search: searchTerm
      });
      setFeedbacks(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, ratingFilter, searchTerm]);

  const fetchStats = async () => {
    try {
      const data = await getAppFeedbackStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
    fetchStats();
  }, [fetchFeedbacks]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFeedbacks();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setRatingFilter('all');
  };

  const handleUpdateStatus = async () => {
    setSubmitting(true);
    try {
      await updateAppFeedbackStatus(selectedFeedback._id, newStatus, adminResponse);
      setShowResponseModal(false);
      setSelectedFeedback(null);
      setAdminResponse('');
      setNewStatus('');
      fetchFeedbacks();
      fetchStats();
      alert('✅ Status updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    try {
      await deleteAppFeedback(id);
      fetchFeedbacks();
      fetchStats();
      alert('✅ Feedback deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} color="#ffc107" size={14} />);
      } else {
        stars.push(<FaStar key={i} color="#e4e5e9" size={14} />);
      }
    }
    return stars;
  };

  const getStatusBadge = (status) => {
    const statusNames = {
      pending: 'Pending',
      reviewed: 'Reviewed',
      addressed: 'Addressed'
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
        <p>Loading feedback...</p>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h2>⭐ App Feedback</h2>
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>← Back</button>
      </div>

      {error && <div className="error-message glass-card">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="feedback-stats-grid">
          <div className="stat-card glass-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>Total Feedback</h3>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-content">
              <h3>Average Rating</h3>
              <p className="stat-value">{stats.averageRating} / 5</p>
              <div className="stars-small">{renderStars(Math.round(stats.averageRating))}</div>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>Pending</h3>
              <p className="stat-value">{stats.pending}</p>
            </div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Addressed</h3>
              <p className="stat-value">{stats.addressed}</p>
            </div>
          </div>
        </div>
      )}

      {/* Rating Distribution */}
      {stats && stats.total > 0 && (
        <div className="rating-distribution glass-card">
          <h3>Rating Distribution</h3>
          <div className="distribution-bars">
            {[5, 4, 3, 2, 1].map(rating => (
              <div key={rating} className="distribution-row">
                <span className="rating-label">{rating} ⭐</span>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar" 
                    style={{ 
                      width: `${(stats.ratingDistribution[rating] / stats.total) * 100}%`,
                      backgroundColor: rating >= 4 ? '#28a745' : rating >= 3 ? '#ffc107' : '#dc3545'
                    }}
                  />
                </div>
                <span className="rating-count">{stats.ratingDistribution[rating]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="search-filters-wrapper glass-card">
        <form className="search-bar-container" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <FaSearch className="search-icon-left" />
            <input
              type="text"
              placeholder="Search by feedback or user name..."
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
              <option value="reviewed">Reviewed</option>
              <option value="addressed">Addressed</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {Object.entries(categories).map(([key, val]) => (
                <option key={key} value={key}>{val.icon} {val.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)}>
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          <button type="button" className="clear-filters-btn" onClick={handleClearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Feedback Table */}
      <div className="data-table-container glass-card">
        {feedbacks.length === 0 ? (
          <div className="no-data">No feedback found</div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Rating</th>
                  <th>Category</th>
                  <th>Feedback</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map(f => (
                  <tr key={f._id}>
                    <td className="id-cell">{f.feedbackId || f._id.slice(-6).toUpperCase()}</td>
                    <td><FaUser /> {f.userName}</td>
                    <td className="rating-cell">{renderStars(f.rating)}</td>
                    <td>
                      <span className="category-badge" style={{ backgroundColor: categories[f.category]?.color + '20', color: categories[f.category]?.color }}>
                        {categories[f.category]?.icon} {categories[f.category]?.name}
                      </span>
                    </td>
                    <td className="feedback-preview">{f.feedback.substring(0, 60)}{f.feedback.length > 60 ? '...' : ''}</td>
                    <td>{getStatusBadge(f.status)}</td>
                    <td><FaClock /> {new Date(f.createdAt).toLocaleDateString()}</td>
                    <td className="actions-cell">
                      <button className="action-btn view" onClick={() => { setSelectedFeedback(f); setShowDetailModal(true); }} title="View Details"><FaEye /></button>
                      <button className="action-btn edit" onClick={() => { setSelectedFeedback(f); setNewStatus(f.status); setAdminResponse(f.adminResponse || ''); setShowResponseModal(true); }} title="Update Status"><FaEdit /></button>
                      <button className="action-btn delete" onClick={() => handleDelete(f._id)} title="Delete"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedFeedback && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3>Feedback Details</h3>
            <div className="feedback-detail">
              <div className="detail-row"><strong>ID:</strong> {selectedFeedback.feedbackId || selectedFeedback._id}</div>
              <div className="detail-row"><strong>User:</strong> {selectedFeedback.userName} {selectedFeedback.userEmail && `(${selectedFeedback.userEmail})`}</div>
              <div className="detail-row"><strong>Rating:</strong> {renderStars(selectedFeedback.rating)} ({selectedFeedback.rating}/5)</div>
              <div className="detail-row"><strong>Category:</strong> {categories[selectedFeedback.category]?.icon} {categories[selectedFeedback.category]?.name}</div>
              <div className="detail-row"><strong>Feedback:</strong> <p>{selectedFeedback.feedback}</p></div>
              <div className="detail-row"><strong>Status:</strong> {getStatusBadge(selectedFeedback.status)}</div>
              {selectedFeedback.adminResponse && (
                <div className="detail-row"><strong>Admin Response:</strong> <p>{selectedFeedback.adminResponse}</p></div>
              )}
              <div className="detail-row"><strong>Submitted:</strong> {new Date(selectedFeedback.createdAt).toLocaleString()}</div>
              {selectedFeedback.respondedAt && <div className="detail-row"><strong>Responded:</strong> {new Date(selectedFeedback.respondedAt).toLocaleString()}</div>}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDetailModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && selectedFeedback && (
        <div className="modal-overlay" onClick={() => setShowResponseModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3>Update Feedback Status</h3>
            <div className="form-group">
              <label>Status</label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="addressed">Addressed</option>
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

export default AdminAppFeedbackPage;