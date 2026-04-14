import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCamera, FaSpinner } from 'react-icons/fa';
import { submitAppComplaint } from '../services/appComplaintService';

const AppComplaintPage = ({ t, currentUser }) => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    type: '',
    severity: 'medium',
    title: '',
    description: '',
    device: '',
    os: '',
    appVersion: '',
    screenshots: []
  });

  const complaintTypes = [
    { id: 'bug', name: 'Bug/Technical Issue', icon: '🐛', description: 'Something not working as expected' },
    { id: 'crash', name: 'App Crash', icon: '💥', description: 'App closes unexpectedly' },
    { id: 'ui', name: 'UI/UX Issue', icon: '🎨', description: 'Layout, design, or user experience issue' },
    { id: 'performance', name: 'Performance Issue', icon: '⚡', description: 'Slow loading, lag, or freezing' },
    { id: 'feature', name: 'Feature Request', icon: '✨', description: 'Suggest a new feature' },
    { id: 'login', name: 'Login/Auth Issue', icon: '🔐', description: 'Problems with login or registration' },
    { id: 'data', name: 'Data Sync Issue', icon: '🔄', description: 'Data not saving or syncing' },
    { id: 'other', name: 'Other Issue', icon: '❓', description: 'Any other issue' }
  ];

  const severityOptions = [
    { value: 'low', label: 'Low', color: '#28a745', description: 'Minor issue, doesn\'t affect usage' },
    { value: 'medium', label: 'Medium', color: '#ffc107', description: 'Annoying but workable' },
    { value: 'high', label: 'High', color: '#fd7e14', description: 'Major functionality affected' },
    { value: 'critical', label: 'Critical', color: '#dc3545', description: 'App unusable' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    setFormData(prev => ({ ...prev, screenshots: files }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('type', formData.type);
      formDataToSend.append('severity', formData.severity);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('device', formData.device);
      formDataToSend.append('os', formData.os);
      formDataToSend.append('appVersion', formData.appVersion);
      
      formData.screenshots.forEach(file => {
        formDataToSend.append('complaintImage', file);
      });

      console.log('Submitting app complaint...');
      const response = await submitAppComplaint(formDataToSend);
      console.log('Response:', response);
      
      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    } catch (err) {
      console.error('Error submitting complaint:', err);
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="india-flag-page">
        <div className="page-content">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <h2>✅ Thank You!</h2>
            <p>Your app complaint has been submitted successfully.</p>
            <p>Our team will review it and get back to you soon.</p>
            <button className="submit-btn" onClick={() => navigate('/')}>Back to Home</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="india-flag-page">
      <div className="flag-overlay"></div>
      <div className="flag-stripe top-saffron"></div>
      <div className="flag-stripe middle-white"></div>
      <div className="flag-stripe bottom-green"></div>
      <div className="flag-ashoka-chakra">🔄</div>
      
      <div className="page-content">
        <button className="back-home-btn" onClick={() => navigate('/')}>
          <FaArrowLeft /> Home
        </button>
        
        <div className="auth-card large-modal">
          <div className="auth-header">
            <h2>🐛 Report App Issue</h2>
            <p>Help us improve C.S.I.R. by reporting any issues you face</p>
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="error-message">{error}</div>}
            
            {/* Complaint Type */}
            <div className="form-group">
              <label>Issue Type *</label>
              <div className="complaint-type-grid">
                {complaintTypes.map(type => (
                  <label key={type.id} className={`type-option ${formData.type === type.id ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value={type.id}
                      checked={formData.type === type.id}
                      onChange={handleChange}
                      required
                    />
                    <span className="type-icon">{type.icon}</span>
                    <div className="type-info">
                      <strong>{type.name}</strong>
                      <small>{type.description}</small>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Severity */}
            <div className="form-group">
              <label>Severity *</label>
              <div className="severity-options">
                {severityOptions.map(opt => (
                  <label key={opt.value} className={`severity-option severity-${opt.value}`}>
                    <input
                      type="radio"
                      name="severity"
                      value={opt.value}
                      checked={formData.severity === opt.value}
                      onChange={handleChange}
                      required
                    />
                    <span className="severity-label" style={{ backgroundColor: opt.color }}>
                      {opt.label}
                    </span>
                    <small>{opt.description}</small>
                  </label>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="form-group">
              <label>Issue Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Brief title of the issue"
                disabled={submitting}
              />
            </div>

            {/* Description */}
            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Describe the issue in detail. Include steps to reproduce if applicable."
                disabled={submitting}
              />
            </div>

            <h3 className="form-section-title">Device Information (Optional)</h3>

            <div className="form-row">
              <div className="form-group">
                <label>Device Model</label>
                <input
                  type="text"
                  name="device"
                  value={formData.device}
                  onChange={handleChange}
                  placeholder="e.g., iPhone 13, Samsung S21"
                  disabled={submitting}
                />
              </div>
              <div className="form-group">
                <label>OS Version</label>
                <input
                  type="text"
                  name="os"
                  value={formData.os}
                  onChange={handleChange}
                  placeholder="e.g., iOS 15.4, Android 12"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>App Version</label>
                <input
                  type="text"
                  name="appVersion"
                  value={formData.appVersion}
                  onChange={handleChange}
                  placeholder="e.g., 1.0.2"
                  disabled={submitting}
                />
              </div>
              <div className="form-group">
                <label>Screenshots (Max 3)</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    id="screenshot-upload"
                    disabled={submitting}
                  />
                  <label htmlFor="screenshot-upload" className="file-input-label">
                    <FaCamera /> {formData.screenshots.length > 0 
                      ? `${formData.screenshots.length} screenshot(s) selected` 
                      : 'Attach Screenshots'}
                  </label>
                </div>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? <><FaSpinner className="spin" /> Submitting...</> : 'Submit Complaint'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AppComplaintPage;