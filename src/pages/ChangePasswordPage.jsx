import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEye, FaEyeSlash, FaLock, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { changePassword } from '../services/userService';

const ChangePasswordPage = ({ t }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const getPasswordStrength = (password) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[@$!%*?&]/.test(password)) strength += 10;
    return strength;
  };

  const getStrengthColor = (strength) => {
    if (strength < 50) return '#dc3545';
    if (strength < 75) return '#ffc107';
    return '#28a745';
  };

  const getStrengthLabel = (strength) => {
    if (strength < 50) return 'Weak';
    if (strength < 75) return 'Medium';
    return 'Strong';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!formData.currentPassword) {
      setError('Please enter your current password');
      return;
    }
    
    if (formData.newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }
    
    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    
    if (formData.currentPassword === formData.newPassword) {
      setError('New password must be different from current password');
      return;
    }
    
    setLoading(true);
    
    try {
      await changePassword(formData.currentPassword, formData.newPassword);
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.newPassword);
  const strengthColor = getStrengthColor(passwordStrength);
  const strengthLabel = getStrengthLabel(passwordStrength);

  if (success) {
    return (
      <div className="change-password-container">
        <div className="change-password-card glass-card success-card">
          <FaCheckCircle size={60} color="#28a745" />
          <h2>Password Changed Successfully!</h2>
          <p>Your password has been updated. Redirecting to profile...</p>
          <button className="submit-btn" onClick={() => navigate('/profile')}>
            Go to Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="change-password-container">
      <div className="page-header">
        <h2>Change Password</h2>
        <button className="back-btn" onClick={() => navigate('/profile')}>
          <FaArrowLeft /> Back to Profile
        </button>
      </div>

      <div className="change-password-card glass-card">
        <div className="change-password-header">
          <FaLock size={40} color="#000080" />
          <h3>Update Your Password</h3>
          <p>Choose a strong password that you don't use elsewhere</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          {/* Current Password */}
          <div className="form-group">
            <label>Current Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.current ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter your current password"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => togglePasswordVisibility('current')}
              >
                {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="form-group">
            <label>New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.new ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password (min 8 characters)"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => togglePasswordVisibility('new')}
              >
                {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            
            {/* Password Strength Meter */}
            {formData.newPassword && (
              <div className="password-strength-meter">
                <div className="strength-bar-container">
                  <div 
                    className="strength-bar" 
                    style={{ 
                      width: `${passwordStrength}%`, 
                      backgroundColor: strengthColor 
                    }}
                  />
                </div>
                <span className="strength-text" style={{ color: strengthColor }}>
                  Password Strength: {strengthLabel}
                </span>
              </div>
            )}
            
            <div className="password-requirements">
              <p>Password must contain:</p>
              <ul>
                <li className={formData.newPassword.length >= 8 ? 'met' : ''}>
                  ✓ At least 8 characters
                </li>
                <li className={/[A-Z]/.test(formData.newPassword) ? 'met' : ''}>
                  ✓ At least one uppercase letter
                </li>
                <li className={/[a-z]/.test(formData.newPassword) ? 'met' : ''}>
                  ✓ At least one lowercase letter
                </li>
                <li className={/[0-9]/.test(formData.newPassword) ? 'met' : ''}>
                  ✓ At least one number
                </li>
                <li className={/[@$!%*?&]/.test(formData.newPassword) ? 'met' : ''}>
                  ✓ At least one special character (@$!%*?&)
                </li>
              </ul>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label>Confirm New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPasswords.confirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your new password"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => togglePasswordVisibility('confirm')}
              >
                {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
              <div className="error-message">Passwords do not match</div>
            )}
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={() => navigate('/profile')}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-btn" 
              disabled={loading || (formData.newPassword && formData.newPassword !== formData.confirmPassword)}
            >
              {loading ? <><FaSpinner className="spin" /> Changing...</> : 'Change Password'}
            </button>
          </div>
        </form>

        <div className="password-tips">
          <h4>Tips for a strong password:</h4>
          <ul>
            <li>Use a mix of uppercase and lowercase letters</li>
            <li>Include numbers and special characters</li>
            <li>Avoid using personal information</li>
            <li>Don't reuse passwords from other sites</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;