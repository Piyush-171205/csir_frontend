import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { FaBell, FaClipboardList, FaUserTie, FaBuilding, FaSpinner, FaBullhorn, FaTimes } from 'react-icons/fa';
import { getDepartmentStats, getDepartmentComplaints, getNotifications, markAllNotificationsRead } from '../../services/authorityService';

const DEPT_NAMES = { 
  road: 'Road Department', 
  water: 'Water Department', 
  electricity: 'Electricity Department', 
  garbage: 'Garbage Department', 
  infrastructure: 'Infrastructure Department', 
  education: 'Education Department' 
};

const STATUS_COLORS = { 
  reported: '#6b7280', 
  acknowledged: '#3b82f6', 
  'in-progress': '#f59e0b', 
  'almost-resolved': '#9b59b6', 
  resolved: '#10b981', 
  completed: '#10b981' 
};

const AuthorityDashboardPage = ({ currentUser, t, handleLogout }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecent] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifsModal, setShowNotifsModal] = useState(false);
  const [showAnnouncementsModal, setShowAnnouncementsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, c, n] = await Promise.all([
          getDepartmentStats(),
          getDepartmentComplaints(),
          getNotifications(),
        ]);
        setStats(s);
        setRecent(c.slice(0, 5));
        setNotifications(n.notifications);
        setUnreadCount(n.unreadCount);
      } catch (err) {
        console.error(err);
      } finally { 
        setLoading(false); 
      }
    };
    fetchAll();
  }, []);

  // Fetch announcements from backend
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await fetch('http://localhost:4000/api/announcements');
        const data = await response.json();
        if (data.success) {
          setAnnouncements(data.announcements);
        }
      } catch (error) {
        console.error('Error fetching announcements:', error);
      }
    };
    fetchAnnouncements();
  }, []);

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  if (loading) {
    return (
      <div className="dashboard glass-card" style={{ textAlign: 'center', padding: 60 }}>
        <FaSpinner className="spin" style={{ fontSize: 32 }} />
        <p style={{ marginTop: 12 }}>Loading dashboard…</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Complaints', value: stats?.total || 0, pct: 100, color: '#000080' },
    { label: 'Reported', value: stats?.reported || 0, pct: stats?.total ? (stats.reported / stats.total) * 100 : 0, color: '#6b7280' },
    { label: 'In Progress', value: stats?.inProgress || 0, pct: stats?.total ? (stats.inProgress / stats.total) * 100 : 0, color: '#f59e0b' },
    { label: 'Resolved', value: stats?.resolved || 0, pct: stats?.total ? (stats.resolved / stats.total) * 100 : 0, color: '#10b981' },
  ];

  return (
    <div className="dashboard glass-card">
      <div className="dashboard-header-horizontal">
        <div className="welcome-text-section">
          <h2>{t.welcome} {currentUser?.firstName || currentUser?.username}!</h2>
          <p className="welcome-subtitle">
            <FaBuilding /> {DEPT_NAMES[currentUser?.department] || currentUser?.department}
          </p>
        </div>
        <div className="header-actions-horizontal">
          {/* Announcements Button - Opens Modal */}
          <button 
            className="announcements-btn" 
            onClick={() => setShowAnnouncementsModal(true)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '20px',
              padding: '8px',
              marginRight: '10px'
            }}
            title="Announcements"
          >
            <FaBullhorn />
          </button>

          {/* Notifications Button - Opens Modal */}
          <button 
            className="notifications-btn" 
            onClick={() => setShowNotifsModal(true)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '20px', 
              position: 'relative',
              padding: '8px',
              marginRight: '15px'
            }}
            title="Notifications"
          >
            <FaBell />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '0px',
                right: '0px',
                background: '#dc3545',
                color: 'white',
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '50%',
                minWidth: '18px',
                height: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>{unreadCount}</span>
            )}
          </button>
          
          <button className="logout-btn-dashboard" onClick={handleLogout}>{t.logout}</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {statCards.map(({ label, value, pct, color }) => (
          <div key={label} className="stat-card glass-card">
            <div className="stat-circle">
              <CircularProgressbar 
                value={pct} 
                text={`${value}`}
                styles={buildStyles({ textSize: '24px', pathColor: color, textColor: color })}
              />
            </div>
            <h3>{label}</h3>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="quick-buttons">
          <button className="quick-btn glass-card" onClick={() => navigate('/authority/complaints')}>
            <FaClipboardList className="quick-icon" /> View All Complaints
          </button>
          <button className="quick-btn glass-card" onClick={() => navigate('/authority/profile')}>
            <FaUserTie className="quick-icon" /> My Profile
          </button>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="recent-activity">
        <h3>Recent Complaints</h3>
        <div className="activity-list">
          {recentComplaints.length === 0 ? (
            <p style={{ color: '#888', padding: '12px' }}>No complaints assigned yet.</p>
          ) : (
            recentComplaints.map(c => (
              <div key={c._id} className="activity-item" onClick={() => navigate(`/authority/complaint/${c._id}`)}>
                <div className="activity-icon">
                  {c.status === 'resolved' || c.status === 'completed' ? '✅' : 
                   c.status === 'in-progress' ? '🚧' : 
                   c.status === 'acknowledged' ? '👁️' : '📋'}
                </div>
                <div className="activity-details">
                  <h4>{c.title}</h4>
                  <p>
                    <span className="complaint-id">#{c.complaintId || c._id.slice(-6).toUpperCase()}</span>
                    <span className="complaint-status" style={{ color: STATUS_COLORS[c.status] || '#888', marginLeft: 8 }}>
                      {c.status}
                    </span>
                  </p>
                  <p className="complaint-user">
                    {c.reportedBy ? `${c.reportedBy.firstName} ${c.reportedBy.lastName}` : '—'}
                  </p>
                </div>
                <div className="activity-time">{new Date(c.createdAt).toLocaleDateString()}</div>
              </div>
            ))
          )}
        </div>
        {(stats?.total || 0) > 5 && (
          <button className="view-all-btn" onClick={() => navigate('/authority/complaints')}>
            View All ({stats.total})
          </button>
        )}
      </div>

      {/* ========== NOTIFICATIONS MODAL ========== */}
      {showNotifsModal && (
        <div className="modal-overlay" onClick={() => setShowNotifsModal(false)} style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10000
        }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{
            background: 'white',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '550px',
            maxHeight: '80vh',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'slideIn 0.3s ease'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 24px',
              background: 'linear-gradient(135deg, #000080, #000099)',
              color: 'white'
            }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FaBell /> Notifications
                {unreadCount > 0 && (
                  <span style={{
                    background: '#ffc107',
                    color: '#333',
                    padding: '2px 10px',
                    borderRadius: '20px',
                    fontSize: '12px'
                  }}>{unreadCount} unread</span>
                )}
              </h3>
              <button onClick={() => setShowNotifsModal(false)} style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaTimes />
              </button>
            </div>
            
            <div style={{ maxHeight: 'calc(80vh - 70px)', overflowY: 'auto', padding: '16px' }}>
              {notifications.length > 0 ? (
                <>
                  <div style={{ textAlign: 'right', marginBottom: '15px' }}>
                    <button onClick={handleMarkAllRead} style={{
                      background: '#e8f0fe',
                      border: 'none',
                      padding: '6px 15px',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      color: '#000080',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      Mark all as read
                    </button>
                  </div>
                  {notifications.map(n => (
                    <div 
                      key={n._id} 
                      style={{
                        padding: '15px',
                        borderBottom: '1px solid #eee',
                        cursor: 'pointer',
                        background: !n.read ? '#f0f7ff' : 'white',
                        borderRadius: '10px',
                        marginBottom: '10px',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => { 
                        navigate(`/authority/complaint/${n.complaintId}`); 
                        setShowNotifsModal(false); 
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <p style={{ margin: 0, fontWeight: 'bold', fontSize: '15px', color: '#333' }}>{n.title}</p>
                        {!n.read && <span style={{ fontSize: '10px', background: '#dc3545', color: 'white', padding: '2px 8px', borderRadius: '10px' }}>New</span>}
                      </div>
                      <p style={{ margin: '8px 0', fontSize: '13px', color: '#666', lineHeight: '1.5' }}>{n.message}</p>
                      <span style={{ fontSize: '11px', color: '#999' }}>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '50px 20px' }}>
                  <FaBell style={{ fontSize: '48px', color: '#ccc', marginBottom: '15px' }} />
                  <p style={{ color: '#888' }}>No notifications yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========== ANNOUNCEMENTS MODAL ========== */}
      {showAnnouncementsModal && (
        <div className="modal-overlay" onClick={() => setShowAnnouncementsModal(false)} style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10000
        }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{
            background: 'white',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '550px',
            maxHeight: '80vh',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'slideIn 0.3s ease'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 24px',
              background: 'linear-gradient(135deg, #138808, #1aa80a)',
              color: 'white'
            }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FaBullhorn /> Announcements
              </h3>
              <button onClick={() => setShowAnnouncementsModal(false)} style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaTimes />
              </button>
            </div>
            
            <div style={{ maxHeight: 'calc(80vh - 70px)', overflowY: 'auto', padding: '16px' }}>
              {announcements.length > 0 ? (
                announcements.map(a => (
                  <div key={a._id} style={{
                    padding: '15px',
                    borderBottom: '1px solid #eee',
                    borderRadius: '10px',
                    marginBottom: '10px',
                    background: '#fafafa'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <span style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: a.priority === 'urgent' ? '#dc3545' : 
                                   a.priority === 'high' ? '#fd7e14' : 
                                   a.priority === 'normal' ? '#007bff' : '#28a745',
                        display: 'inline-block'
                      }}></span>
                      <p style={{ margin: 0, fontWeight: 'bold', fontSize: '15px', color: '#333' }}>{a.title}</p>
                      {a.priority === 'urgent' && (
                        <span style={{ fontSize: '10px', background: '#dc3545', color: 'white', padding: '2px 8px', borderRadius: '10px' }}>URGENT</span>
                      )}
                    </div>
                    <p style={{ margin: '8px 0', fontSize: '13px', color: '#666', lineHeight: '1.5' }}>{a.message}</p>
                    <span style={{ fontSize: '11px', color: '#999' }}>{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '50px 20px' }}>
                  <FaBullhorn style={{ fontSize: '48px', color: '#ccc', marginBottom: '15px' }} />
                  <p style={{ color: '#888' }}>No announcements available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default AuthorityDashboardPage;