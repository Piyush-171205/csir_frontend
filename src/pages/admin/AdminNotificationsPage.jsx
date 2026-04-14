import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaBell, FaPlus, FaEdit, FaTrash, FaCalendarAlt, 
  FaCheckCircle, FaTimesCircle, FaEye, FaEyeSlash, 
  FaSpinner, FaGlobe, FaUsers, FaBullhorn, FaClock,
  FaTag, FaFilter, FaSave
} from 'react-icons/fa';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../../services/adminService';

const EMPTY = { 
  title: '', 
  message: '', 
  targetAudience: 'all', 
  priority: 'normal', 
  expiresAt: '' 
};

const AdminNotificationsPage = ({ t }) => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try { 
      const data = await getAnnouncements();
      setAnnouncements(data); 
    } catch (err) { 
      setPageError(err.response?.data?.message || 'Failed to load announcements.'); 
    } finally { 
      setLoading(false); 
    }
  };

  const filtered = announcements.filter(a => {
    if (filter === 'active') return a.status === 'active';
    if (filter === 'archived') return a.status === 'archived';
    if (priorityFilter !== 'all') return a.priority === priorityFilter;
    if (searchTerm) {
      return a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
             a.message?.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const handleCreate = async (e) => {
    e.preventDefault(); 
    setFormError(''); 
    setSubmitting(true);
    try {
      const created = await createAnnouncement(form);
      setAnnouncements(prev => [created, ...prev]);
      setShowAddModal(false); 
      setForm(EMPTY);
      alert('✅ Announcement created successfully!');
    } catch (err) { 
      setFormError(err.response?.data?.message || 'Failed to create.'); 
    } finally { 
      setSubmitting(false); 
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); 
    setFormError(''); 
    setSubmitting(true);
    try {
      const updated = await updateAnnouncement(selected._id, selected);
      setAnnouncements(prev => prev.map(a => a._id === updated._id ? updated : a));
      setShowEditModal(false); 
      setSelected(null);
      alert('✅ Announcement updated successfully!');
    } catch (err) { 
      setFormError(err.response?.data?.message || 'Failed to update.'); 
    } finally { 
      setSubmitting(false); 
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement? This action cannot be undone.')) return;
    try {
      await deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(a => a._id !== id));
      alert('✅ Announcement deleted successfully!');
    } catch (err) { 
      alert(err.response?.data?.message || 'Failed to delete.'); 
    }
  };

  const handleToggleStatus = async (a) => {
    const newStatus = a.status === 'active' ? 'archived' : 'active';
    try {
      const updated = await updateAnnouncement(a._id, { status: newStatus });
      setAnnouncements(prev => prev.map(x => x._id === updated._id ? updated : x));
      alert(`✅ Announcement ${newStatus === 'active' ? 'activated' : 'archived'} successfully!`);
    } catch (err) { 
      alert(err.response?.data?.message || 'Failed to update status.'); 
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'urgent': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'normal': return '#007bff';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'urgent': return '🔴';
      case 'high': return '🟠';
      case 'normal': return '🔵';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  const getTargetAudienceLabel = (target) => {
    if (!target) return 'All Users';
    if (target === 'all') return 'All Citizens & Authorities';
    if (target === 'citizens') return 'Only Citizens';
    if (target === 'authorities') return 'Only Authorities';
    return `${target.charAt(0).toUpperCase() + target.slice(1)} Department`;
  };

  const getTargetAudienceIcon = (target) => {
    if (!target || target === 'all') return <FaGlobe />;
    if (target === 'citizens' || target === 'authorities') return <FaUsers />;
    return <FaUsers />;
  };

  // Fixed FormFields - using stable handlers
  const handleTitleChange = (e) => {
    setForm(prev => ({ ...prev, title: e.target.value }));
  };

  const handleMessageChange = (e) => {
    setForm(prev => ({ ...prev, message: e.target.value }));
  };

  const handleTargetAudienceChange = (e) => {
    setForm(prev => ({ ...prev, targetAudience: e.target.value }));
  };

  const handlePriorityChange = (e) => {
    setForm(prev => ({ ...prev, priority: e.target.value }));
  };

  const handleExpiresAtChange = (e) => {
    setForm(prev => ({ ...prev, expiresAt: e.target.value }));
  };

  // Edit form handlers
  const handleEditTitleChange = (e) => {
    setSelected(prev => ({ ...prev, title: e.target.value }));
  };

  const handleEditMessageChange = (e) => {
    setSelected(prev => ({ ...prev, message: e.target.value }));
  };

  const handleEditTargetAudienceChange = (e) => {
    setSelected(prev => ({ ...prev, targetAudience: e.target.value }));
  };

  const handleEditPriorityChange = (e) => {
    setSelected(prev => ({ ...prev, priority: e.target.value }));
  };

  const handleEditExpiresAtChange = (e) => {
    setSelected(prev => ({ ...prev, expiresAt: e.target.value }));
  };

  if (loading) {
    return (
      <div className="admin-page-container" style={{ textAlign: 'center', padding: 60 }}>
        <FaSpinner className="spin" style={{ fontSize: 32 }} />
        <p>Loading announcements...</p>
      </div>
    );
  }

  const stats = {
    total: announcements.length,
    active: announcements.filter(a => a.status === 'active').length,
    archived: announcements.filter(a => a.status === 'archived').length,
    urgent: announcements.filter(a => a.priority === 'urgent' && a.status === 'active').length,
  };

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h2><FaBullhorn /> Notifications & Announcements</h2>
        <div className="header-actions">
          <button 
            className="add-btn" 
            onClick={() => { setForm({ ...EMPTY }); setFormError(''); setShowAddModal(true); }}
          >
            <FaPlus /> New Announcement
          </button>
          <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>← Back to Dashboard</button>
        </div>
      </div>

      {pageError && (
        <div className="error-message glass-card" style={{ padding: 16, marginBottom: 16 }}>
          {pageError}
        </div>
      )}

      {/* Stats Cards */}
      <div className="announcement-stats-grid">
        <div className="stat-card glass-card">
          <div className="stat-icon"><FaBullhorn /></div>
          <div className="stat-content">
            <h3>Total Announcements</h3>
            <p className="stat-value">{stats.total}</p>
          </div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-icon"><FaCheckCircle style={{ color: '#28a745' }} /></div>
          <div className="stat-content">
            <h3>Active</h3>
            <p className="stat-value" style={{ color: '#28a745' }}>{stats.active}</p>
          </div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-icon"><FaTimesCircle style={{ color: '#6c757d' }} /></div>
          <div className="stat-content">
            <h3>Archived</h3>
            <p className="stat-value" style={{ color: '#6c757d' }}>{stats.archived}</p>
          </div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-icon"><FaClock style={{ color: '#dc3545' }} /></div>
          <div className="stat-content">
            <h3>Urgent Active</h3>
            <p className="stat-value" style={{ color: '#dc3545' }}>{stats.urgent}</p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="announcement-filters glass-card">
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">📋 All Announcements</option>
            <option value="active">✅ Active</option>
            <option value="archived">📦 Archived</option>
          </select>
        </div>
        <div className="filter-group">
          <FaTag className="filter-icon" />
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="all">⚡ All Priority</option>
            <option value="urgent">🔴 Urgent</option>
            <option value="high">🟠 High</option>
            <option value="normal">🔵 Normal</option>
            <option value="low">🟢 Low</option>
          </select>
        </div>
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Announcements List */}
      <div className="announcements-list-container">
        {filtered.length === 0 ? (
          <div className="no-data glass-card">
            <FaBell size={50} style={{ color: '#ccc' }} />
            <p>No announcements found</p>
            <button className="add-btn" onClick={() => { setForm({ ...EMPTY }); setFormError(''); setShowAddModal(true); }}>
              <FaPlus /> Create Your First Announcement
            </button>
          </div>
        ) : (
          filtered.map(a => (
            <div key={a._id} className={`announcement-card glass-card ${a.status}`}>
              <div className="announcement-card-header">
                <div className="announcement-title-section">
                  <div className="announcement-icon">
                    <FaBullhorn style={{ color: getPriorityColor(a.priority) }} />
                  </div>
                  <div>
                    <h3>{a.title}</h3>
                    <div className="announcement-badges">
                      <span className={`priority-badge ${a.priority}`}>
                        {getPriorityIcon(a.priority)} {a.priority?.toUpperCase() || 'NORMAL'}
                      </span>
                      <span className={`status-badge ${a.status}`}>
                        {a.status === 'active' ? <FaCheckCircle /> : <FaTimesCircle />} {a.status}
                      </span>
                      <span className="target-badge">
                        {getTargetAudienceIcon(a.targetAudience)} {getTargetAudienceLabel(a.targetAudience)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="announcement-card-actions">
                  <button 
                    className="action-btn view" 
                    onClick={() => { setSelected(a); setShowDetailModal(true); }} 
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  <button 
                    className="action-btn edit" 
                    onClick={() => { setSelected({ ...a }); setFormError(''); setShowEditModal(true); }} 
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="action-btn toggle" 
                    onClick={() => handleToggleStatus(a)} 
                    title={a.status === 'active' ? 'Archive' : 'Activate'}
                  >
                    {a.status === 'active' ? <FaEyeSlash /> : <FaEye />}
                  </button>
                  <button 
                    className="action-btn delete" 
                    onClick={() => handleDelete(a._id)} 
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
              <div className="announcement-card-body">
                <p>{a.message}</p>
              </div>
              <div className="announcement-card-footer">
                <span className="meta-item">
                  <FaCalendarAlt /> Created: {new Date(a.createdAt).toLocaleDateString()}
                </span>
                {a.expiresAt && (
                  <span className="meta-item">
                    <FaClock /> Expires: {new Date(a.expiresAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal - FIXED VERSION */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3><FaPlus /> Create New Announcement</h3>
            <p className="modal-description">Announcements will be visible to users based on target audience selection.</p>
            {formError && <div className="error-message">{formError}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Announcement Title *</label>
                <input 
                  type="text" 
                  value={form.title || ''} 
                  onChange={handleTitleChange}
                  required 
                  disabled={submitting} 
                  placeholder="Enter announcement title"
                />
              </div>
              <div className="form-group">
                <label>Message *</label>
                <textarea 
                  value={form.message || ''} 
                  onChange={handleMessageChange}
                  required 
                  rows="5" 
                  disabled={submitting} 
                  placeholder="Enter announcement message..."
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Target Audience</label>
                  <select 
                    value={form.targetAudience || 'all'} 
                    onChange={handleTargetAudienceChange}
                    disabled={submitting}
                  >
                    <option value="all">🌍 All Users (Citizens & Authorities)</option>
                    <option value="citizens">👥 Only Citizens</option>
                    <option value="authorities">👔 Only Authorities</option>
                    {['road','water','electricity','garbage','infrastructure','education'].map(d => (
                      <option key={d} value={d}>🏢 {d.charAt(0).toUpperCase() + d.slice(1)} Department</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority Level</label>
                  <select 
                    value={form.priority || 'normal'} 
                    onChange={handlePriorityChange}
                    disabled={submitting}
                  >
                    <option value="low">🟢 Low - General Information</option>
                    <option value="normal">🔵 Normal - Regular Update</option>
                    <option value="high">🟠 High - Important</option>
                    <option value="urgent">🔴 Urgent - Immediate Attention</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date (Optional)</label>
                  <input 
                    type="date" 
                    value={form.expiresAt || ''} 
                    onChange={handleExpiresAtChange}
                    disabled={submitting}
                  />
                  <small>After expiry, announcement will auto-archive</small>
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="submit-btn" disabled={submitting}>
                  {submitting ? <><FaSpinner className="spin" /> Creating...</> : <><FaCheckCircle /> Publish Announcement</>}
                </button>
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)} disabled={submitting}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal - FIXED VERSION */}
      {showEditModal && selected && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large-modal" onClick={e => e.stopPropagation()}>
            <h3><FaEdit /> Edit Announcement</h3>
            {formError && <div className="error-message">{formError}</div>}
            <form onSubmit={handleEdit}>
              <div className="form-group">
                <label>Announcement Title *</label>
                <input 
                  type="text" 
                  value={selected.title || ''} 
                  onChange={handleEditTitleChange}
                  required 
                  disabled={submitting} 
                  placeholder="Enter announcement title"
                />
              </div>
              <div className="form-group">
                <label>Message *</label>
                <textarea 
                  value={selected.message || ''} 
                  onChange={handleEditMessageChange}
                  required 
                  rows="5" 
                  disabled={submitting} 
                  placeholder="Enter announcement message..."
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Target Audience</label>
                  <select 
                    value={selected.targetAudience || 'all'} 
                    onChange={handleEditTargetAudienceChange}
                    disabled={submitting}
                  >
                    <option value="all">🌍 All Users (Citizens & Authorities)</option>
                    <option value="citizens">👥 Only Citizens</option>
                    <option value="authorities">👔 Only Authorities</option>
                    {['road','water','electricity','garbage','infrastructure','education'].map(d => (
                      <option key={d} value={d}>🏢 {d.charAt(0).toUpperCase() + d.slice(1)} Department</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority Level</label>
                  <select 
                    value={selected.priority || 'normal'} 
                    onChange={handleEditPriorityChange}
                    disabled={submitting}
                  >
                    <option value="low">🟢 Low - General Information</option>
                    <option value="normal">🔵 Normal - Regular Update</option>
                    <option value="high">🟠 High - Important</option>
                    <option value="urgent">🔴 Urgent - Immediate Attention</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date (Optional)</label>
                  <input 
                    type="date" 
                    value={selected.expiresAt || ''} 
                    onChange={handleEditExpiresAtChange}
                    disabled={submitting}
                  />
                  <small>After expiry, announcement will auto-archive</small>
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="submit-btn" disabled={submitting}>
                  {submitting ? <><FaSpinner className="spin" /> Saving...</> : <><FaSave /> Save Changes</>}
                </button>
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)} disabled={submitting}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selected && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Announcement Details</h3>
            <div className="detail-section">
              <div className="detail-row">
                <strong>Title:</strong> <span>{selected.title}</span>
              </div>
              <div className="detail-row">
                <strong>Message:</strong> 
                <p className="detail-message">{selected.message}</p>
              </div>
              <div className="detail-row">
                <strong>Priority:</strong> 
                <span className={`priority-badge ${selected.priority}`}>
                  {getPriorityIcon(selected.priority)} {selected.priority}
                </span>
              </div>
              <div className="detail-row">
                <strong>Target Audience:</strong> 
                <span className="target-badge">
                  {getTargetAudienceIcon(selected.targetAudience)} {getTargetAudienceLabel(selected.targetAudience)}
                </span>
              </div>
              <div className="detail-row">
                <strong>Status:</strong> 
                <span className={`status-badge ${selected.status}`}>
                  {selected.status === 'active' ? <FaCheckCircle /> : <FaTimesCircle />} {selected.status}
                </span>
              </div>
              <div className="detail-row">
                <strong>Created:</strong> {new Date(selected.createdAt).toLocaleString()}
              </div>
              {selected.expiresAt && (
                <div className="detail-row">
                  <strong>Expires:</strong> {new Date(selected.expiresAt).toLocaleString()}
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDetailModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotificationsPage;