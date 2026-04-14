import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEnvelope, FaSpinner } from 'react-icons/fa';
import { forgotPassword, verifyOTP, resetPassword } from '../services/authService';

const ForgotPasswordPage = ({ t }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=newPassword
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Password strength checker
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

  const passwordStrength = getPasswordStrength(newPassword);
  const strengthColor = passwordStrength < 50 ? '#dc3545' : passwordStrength < 75 ? '#ffc107' : '#28a745';
  const strengthLabel = passwordStrength < 50 ? 'Weak' : passwordStrength < 75 ? 'Medium' : 'Strong';

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await forgotPassword(email);
      setSuccessMsg(response.message || 'OTP sent to your email!');
      setStep(2);
      // Start resend timer
      setResendTimer(60);
      const timer = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await verifyOTP(email, otp);
      setResetToken(response.resetToken);
      setSuccessMsg('OTP verified! Please set your new password.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    
    try {
      await resetPassword(resetToken, newPassword);
      setSuccessMsg('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    setError('');
    setLoading(true);
    
    try {
      await forgotPassword(email);
      setSuccessMsg('New OTP sent to your email!');
      setResendTimer(60);
      const timer = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="india-flag-page">
      <div className="flag-overlay"></div>
      <div className="flag-stripe top-saffron"></div>
      <div className="flag-stripe middle-white"></div>
      <div className="flag-stripe bottom-green"></div>
      <div className="flag-ashoka-chakra">🔄</div>

      <div className="page-content">
        <button className="back-home-btn" onClick={() => navigate('/login')}>
          <FaArrowLeft /> Back to Login
        </button>

        <div className="auth-card">
          <div className="auth-header">
            <h2>Forgot Password?</h2>
            <p>
              {step === 1 && 'Enter your email to receive a password reset OTP'}
              {step === 2 && 'Enter the OTP sent to your email'}
              {step === 3 && 'Create a new password'}
            </p>
          </div>

          {/* Step Indicators */}
          <div className="step-indicators">
            <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
              <div className="step-number">1</div>
              <div className="step-label">Email</div>
            </div>
            <div className={`step-line ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
              <div className="step-number">2</div>
              <div className="step-label">Verify OTP</div>
            </div>
            <div className={`step-line ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-number">3</div>
              <div className="step-label">Reset</div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
          {successMsg && <div className="success-message">{successMsg}</div>}

          {/* Step 1: Email Form */}
          {step === 1 && (
            <form className="auth-form" onSubmit={handleSendOTP}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <><FaSpinner className="spin" /> Sending OTP...</> : 'Send OTP'}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification Form */}
          {step === 2 && (
            <form className="auth-form" onSubmit={handleVerifyOTP}>
              <div className="form-group">
                <label>Enter OTP</label>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  required
                  disabled={loading}
                  style={{ textAlign: 'center', fontSize: '20px', letterSpacing: '5px' }}
                />
              </div>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <><FaSpinner className="spin" /> Verifying...</> : 'Verify OTP'}
              </button>
              <button 
                type="button" 
                className="resend-btn" 
                onClick={handleResendOTP}
                disabled={resendTimer > 0 || loading}
              >
                {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
              </button>
            </form>
          )}

          {/* Step 3: Reset Password Form */}
          {step === 3 && (
            <form className="auth-form" onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter new password (min 8 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                
                {/* Password Strength Meter */}
                {newPassword && (
                  <div className="password-strength-meter">
                    <div className="strength-bar-container">
                      <div className="strength-bar" style={{ width: `${passwordStrength}%`, backgroundColor: strengthColor }} />
                    </div>
                    <span className="strength-text" style={{ color: strengthColor }}>
                      Password Strength: {strengthLabel}
                    </span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <div className="error-message" style={{ marginTop: '5px' }}>Passwords do not match</div>
                )}
              </div>

              <div className="password-requirements">
                <p>Password must contain:</p>
                <ul>
                  <li className={newPassword.length >= 8 ? 'met' : ''}>✓ At least 8 characters</li>
                  <li className={/[A-Z]/.test(newPassword) ? 'met' : ''}>✓ At least one uppercase letter</li>
                  <li className={/[a-z]/.test(newPassword) ? 'met' : ''}>✓ At least one lowercase letter</li>
                  <li className={/[0-9]/.test(newPassword) ? 'met' : ''}>✓ At least one number</li>
                  <li className={/[@$!%*?&]/.test(newPassword) ? 'met' : ''}>✓ At least one special character (@$!%*?&)</li>
                </ul>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <><FaSpinner className="spin" /> Resetting...</> : 'Reset Password'}
              </button>
            </form>
          )}

          <div className="auth-footer">
            <p>
              Remember your password?{' '}
              <button onClick={() => navigate('/login')} disabled={loading}>
                Login
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;