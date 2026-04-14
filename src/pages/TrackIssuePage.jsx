import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  FaHourglassHalf, FaCheckCircle, FaExclamationTriangle,
  FaClock, FaSpinner, FaMapMarkerAlt, FaCalendarAlt,
  FaBuilding, FaFlag
} from 'react-icons/fa';
import { getComplaintById } from '../services/complaintService';

const TrackIssuePage = ({ t }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
  const fetchIssue = async () => {
    try {
      const data = await getComplaintById(id);
      console.log('📋 Complaint data:', data);
      console.log('📅 Expected Resolution Date:', data.expectedResolutionDate);
      setIssue(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaint details.');
    } finally {
      setLoading(false);
    }
  };
  fetchIssue();
}, [id]);

  // Status helpers
  const getStatusIcon = (status, progress) => {
    if (progress >= 100) return <FaCheckCircle color="#28a745" size={20} />;
    switch (status) {
      case 'reported':
      case 'pending':        return <FaHourglassHalf color="#ffc107" size={20} />;
      case 'acknowledged':   return <FaCheckCircle color="#17a2b8" size={20} />;
      case 'in-progress':    return <FaExclamationTriangle color="#007bff" size={20} />;
      case 'almost-resolved':return <FaClock color="#6f42c1" size={20} />;
      case 'completed':
      case 'resolved':       return <FaCheckCircle color="#28a745" size={20} />;
      default:               return <FaHourglassHalf color="#ffc107" size={20} />;
    }
  };

  const getProgressColor = (status, progress) => {
    const effective = progress >= 100 ? 'resolved' : status;
    switch (effective) {
      case 'acknowledged':    return '#17a2b8';
      case 'in-progress':     return '#007bff';
      case 'almost-resolved': return '#6f42c1';
      case 'resolved':
      case 'completed':       return '#28a745';
      default:                return '#ffc107';
    }
  };

  const getEffectiveStatus = (status, progress) =>
    progress >= 100 ? 'resolved' : status;

  const getDepartmentName = (dept) => {
    const deptNames = {
      'road': 'Road & Transportation',
      'water': 'Water Supply Department',
      'electricity': 'Electricity Department',
      'garbage': 'Garbage Department',
      'infrastructure': 'Infrastructure Department',
      'education': 'Education Department'
    };
    return deptNames[dept] || dept;
  };

  const statusOrder = ['reported', 'acknowledged', 'in-progress', 'almost-resolved', 'completed'];

  if (loading) {
    return (
      <div className="track-issue-container">
        <div className="page-header">
          <h2>{t.trackIssues}</h2>
          <button className="back-btn" onClick={() => navigate('/my-issues')}>← Back</button>
        </div>
        <div className="loading glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <FaSpinner className="spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <p>Loading complaint details…</p>
        </div>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="track-issue-container">
        <div className="page-header">
          <h2>{t.trackIssues}</h2>
          <button className="back-btn" onClick={() => navigate('/my-issues')}>← Back</button>
        </div>
        <div className="error-message glass-card" style={{ padding: '24px' }}>
          {error || 'Complaint not found.'}
        </div>
      </div>
    );
  }

  const currentStatusIndex = statusOrder.indexOf(
    getEffectiveStatus(issue.status, issue.progress)
  );
  const displayProgress = issue.progress >= 100 ? 100 : (issue.progress || 0);
  const displayId = issue.complaintId || issue._id;

  // Format expected date
  const formatExpectedDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Calculate days remaining
  const calculateDaysRemaining = (expectedDate) => {
    if (!expectedDate) return null;
    const today = new Date();
    const target = new Date(expectedDate);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = calculateDaysRemaining(issue.expectedResolutionDate);

  return (
    <div className="track-issue-container">
      <div className="page-header">
        <h2>{t.trackIssues}</h2>
        <button className="back-btn" onClick={() => navigate('/my-issues')}>← Back</button>
      </div>

      <div className="track-issue-wrapper">
        {/* Top Section - Issue Title and ID */}
        <div className="issue-header glass-card">
          <h3>{issue.title}</h3>
          <p className="issue-id">ID: {displayId}</p>
          <p className="issue-location">
            <FaMapMarkerAlt /> {issue.location?.address || 'Location not specified'}
          </p>
        </div>

        {/* Main Content - 2 Column Layout */}
        <div className="track-issue-main">
          {/* Left Column - Progress Circle and Info */}
          <div className="progress-info-section glass-card">
            <div className="progress-circle-container">
              <CircularProgressbar
                value={displayProgress}
                text={`${displayProgress}%`}
                styles={buildStyles({
                  textSize: '16px',
                  pathColor: getProgressColor(issue.status, issue.progress),
                  textColor: '#333',
                  trailColor: '#e0e0e0',
                })}
              />
            </div>
            
            <div className="issue-details-info">
              <div className="info-row">
                <FaFlag className="info-icon" />
                <div className="info-content">
                  <label>Status</label>
                  <span className={`status-badge ${issue.status}`}>
                    {getEffectiveStatus(issue.status, issue.progress)}
                  </span>
                </div>
              </div>
              
              <div className="info-row">
                <FaBuilding className="info-icon" />
                <div className="info-content">
                  <label>Department</label>
                  <span>{getDepartmentName(issue.department)}</span>
                </div>
              </div>
              
              <div className="info-row">
                <FaCalendarAlt className="info-icon" />
                <div className="info-content">
                  <label>Expected Resolution</label>
                  <span className="expected-date">
                    {formatExpectedDate(issue.expectedResolutionDate)}
                    {daysRemaining !== null && daysRemaining > 0 && (
                      <small className="days-remaining">
                        ({daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining)
                      </small>
                    )}
                    {daysRemaining !== null && daysRemaining <= 0 && daysRemaining > -5 && (
                      <small className="days-overdue">
                        (Overdue by {Math.abs(daysRemaining)} day{Math.abs(daysRemaining) !== 1 ? 's' : ''})
                      </small>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Timeline */}
          <div className="timeline-section glass-card">
            <h4>Status Timeline</h4>
            <div className="timeline-vertical">
              {statusOrder.map((status, index) => {
                const historyEntry = issue.statusHistory?.find((h) => h.status === status);
                const isActive = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div
                    key={status}
                    className={`timeline-step-vertical ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}
                  >
                    <div className="timeline-marker-vertical">
                      {getStatusIcon(status, isActive ? 100 : 0)}
                    </div>
                    <div className="timeline-content-vertical">
                      <div className="timeline-status-vertical">
                        {t[status.replace('-', '')] || status}
                      </div>
                      {historyEntry && (
                        <div className="timeline-date-vertical">
                          {new Date(historyEntry.date || historyEntry.updatedAt).toLocaleDateString()}
                        </div>
                      )}
                      {historyEntry?.note && (
                        <div className="timeline-note-vertical">{historyEntry.note}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="issue-description-section glass-card">
          <h4>Description</h4>
          <p>{issue.description}</p>
        </div>

        {/* Images Section */}
        {issue.images?.length > 0 && (
          <div className="issue-images-section glass-card">
            <h4>Attached Photos</h4>
            <div className="image-grid-horizontal">
              {issue.images.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`issue-${i}`}
                  className="issue-image-thumb"
                  onClick={() => window.open(url, '_blank')}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackIssuePage;