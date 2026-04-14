import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaStar, FaSpinner } from 'react-icons/fa';
import { submitAppFeedback } from '../services/appFeedbackService';

const AppFeedbackPage = ({ t, ratingLabels }) => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    rating: 0,
    feedback: '',
    category: 'other'
  });

  const categories = [
    { id: 'usability', name: 'Usability', icon: '🎯', description: 'Ease of use, navigation' },
    { id: 'features', name: 'Features', icon: '✨', description: 'Feature requests, suggestions' },
    { id: 'performance', name: 'Performance', icon: '⚡', description: 'Speed, responsiveness' },
    { id: 'design', name: 'Design', icon: '🎨', description: 'UI, layout, appearance' },
    { id: 'bug', name: 'Bug Report', icon: '🐛', description: 'Technical issues, errors' },
    { id: 'other', name: 'Other', icon: '💬', description: 'General feedback' }
  ];

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    if (formData.rating === 0) {
      setError('Please select a rating');
      setSubmitting(false);
      return;
    }

     try {
    const response = await submitAppFeedback(formData);
    console.log('Response from server:', response);
    
    if (response && response.success === true) {
      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    } else {
      setError(response?.message || 'Failed to submit feedback');
    }
  } catch (err) {
    console.error('Error submitting feedback:', err);
    // Check if the error is from the response
    if (err.response) {
      setError(err.response.data?.message || 'Failed to submit feedback');
    } else if (err.message) {
      setError(err.message);
    } else {
      setError('Failed to submit feedback. Please try again.');
    }
  } finally {
    setSubmitting(false);
  }
};

  if (success) {
    return (
      <div className="india-flag-page">
        <div className="page-content">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <h2>⭐ Thank You!</h2>
            <p>Your feedback has been submitted successfully.</p>
            <p>We appreciate your time and will use this to improve C.S.I.R.</p>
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
        
        <div className="auth-card">
          <div className="auth-header">
            <h2>⭐ App Feedback</h2>
            <p>Help us improve C.S.I.R. by rating your experience</p>
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="error-message">{error}</div>}
            
            {/* Rating Stars */}
            <div className="form-group">
              <label>Your Rating *</label>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map(num => (
                  <button
                    key={num}
                    type="button"
                    className={`star-btn ${formData.rating >= num ? 'active' : ''}`}
                    onClick={() => handleRatingClick(num)}
                  >
                    <FaStar size={32} />
                  </button>
                ))}
              </div>
              {formData.rating > 0 && (
                <div className="rating-label">
                  {ratingLabels?.find(r => r.value === formData.rating)?.icon || '⭐'} {ratingLabels?.find(r => r.value === formData.rating)?.label}
                </div>
              )}
            </div>

            {/* Feedback Category */}
            <div className="form-group">
              <label>Feedback Category</label>
              <div className="category-grid">
                {categories.map(cat => (
                  <label key={cat.id} className={`category-option ${formData.category === cat.id ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="category"
                      value={cat.id}
                      checked={formData.category === cat.id}
                      onChange={handleChange}
                    />
                    <span className="category-icon">{cat.icon}</span>
                    <div className="category-info">
                      <strong>{cat.name}</strong>
                      <small>{cat.description}</small>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Feedback Text */}
            <div className="form-group">
              <label>Your Feedback *</label>
              <textarea
                name="feedback"
                value={formData.feedback}
                onChange={handleChange}
                rows="5"
                placeholder="Share your thoughts about the app..."
                required
                disabled={submitting}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? <><FaSpinner className="spin" /> Submitting...</> : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AppFeedbackPage;