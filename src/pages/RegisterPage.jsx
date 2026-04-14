import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import FormGroup from '../components/common/FormGroup';
import { validateUsername, validatePassword, validateEmail, validateMobile, validatePincode } from '../utils/validators';
import { registerUser } from '../services/authService';

const RegisterPage = ({ t, securityQuestions }) => {
  const navigate = useNavigate();
  const [registerData, setRegisterData] = useState({
    firstName: '', middleName: '', lastName: '', dob: '', gender: '',
    mobile: '', altMobile: '', email: '', address1: '', address2: '',
    city: '', district: '', state: '', pincode: '',
    identityType: '', idNumber: '', username: '', password: '',
    confirmPassword: '', securityQuestion: '', securityAnswer: '',
    acceptTerms: false,
  });
  const [registerErrors, setRegisterErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegisterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRegisterData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error for this field when user starts typing
    if (registerErrors[name]) {
      setRegisterErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (apiError) setApiError('');
  };

  // Real-time validation for better UX
  const validateField = (name, value) => {
    switch (name) {
      case 'username':
        if (!validateUsername(value)) {
          return 'Username must contain 1 capital, 1 small, 1 number, and 1 special character';
        }
        break;
      case 'password':
        if (!validatePassword(value)) {
          return 'Password must be at least 8 characters long';
        }
        break;
      case 'confirmPassword':
        if (value !== registerData.password) {
          return 'Passwords do not match';
        }
        break;
      case 'email':
        if (value && !validateEmail(value)) {
          return 'Please enter a valid email address';
        }
        break;
      case 'mobile':
        if (value && !validateMobile(value)) {
          return 'Mobile number must be 10 digits';
        }
        break;
      case 'pincode':
        if (value && !validatePincode(value)) {
          return 'PIN code must be 6 digits';
        }
        break;
      default:
        return null;
    }
    return null;
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    if (error) {
      setRegisterErrors(prev => ({ ...prev, [name]: error }));
    } else {
      setRegisterErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    // Comprehensive validation
    const errors = {};

    // Personal Info Validation
    if (!registerData.firstName.trim()) errors.firstName = 'First name is required';
    if (!registerData.lastName.trim()) errors.lastName = 'Last name is required';
    if (!registerData.dob) errors.dob = 'Date of birth is required';
    if (!registerData.gender) errors.gender = 'Gender is required';

    // Contact Info Validation
    if (!registerData.mobile) errors.mobile = 'Mobile number is required';
    else if (!validateMobile(registerData.mobile)) errors.mobile = 'Mobile number must be 10 digits';
    
    if (!registerData.email) errors.email = 'Email is required';
    else if (!validateEmail(registerData.email)) errors.email = 'Please enter a valid email address';
    
    // Address Validation
    if (!registerData.address1) errors.address1 = 'Address is required';
    if (!registerData.city) errors.city = 'City is required';
    if (!registerData.district) errors.district = 'District is required';
    if (!registerData.state) errors.state = 'State is required';
    if (!registerData.pincode) errors.pincode = 'PIN code is required';
    else if (!validatePincode(registerData.pincode)) errors.pincode = 'PIN code must be 6 digits';
    
    // Identity Validation
    if (!registerData.identityType) errors.identityType = 'Identity type is required';
    if (!registerData.idNumber) errors.idNumber = 'ID number is required';
    
    // Account Validation
    if (!registerData.username) errors.username = 'Username is required';
    else if (!validateUsername(registerData.username)) {
      errors.username = 'Username must contain 1 capital, 1 small, 1 number, and 1 special character';
    }
    
    if (!registerData.password) errors.password = 'Password is required';
    else if (!validatePassword(registerData.password)) {
      errors.password = 'Password must be at least 8 characters long';
    }
    
    if (registerData.password !== registerData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    // Security Validation
    if (!registerData.securityQuestion) errors.securityQuestion = 'Please select a security question';
    if (!registerData.securityAnswer) errors.securityAnswer = 'Security answer is required';
    
    if (!registerData.acceptTerms) {
      errors.acceptTerms = 'You must accept Terms & Conditions';
    }

    if (Object.keys(errors).length > 0) {
      setRegisterErrors(errors);
      // Scroll to first error
      const firstError = document.querySelector('.error-message');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      // Prepare payload for API
      const payload = {
        firstName: registerData.firstName.trim(),
        middleName: registerData.middleName?.trim() || '',
        lastName: registerData.lastName.trim(),
        dob: registerData.dob,
        gender: registerData.gender,
        mobile: registerData.mobile,
        altMobile: registerData.altMobile?.trim() || '',
        email: registerData.email.toLowerCase().trim(),
        address1: registerData.address1.trim(),
        address2: registerData.address2?.trim() || '',
        city: registerData.city.trim(),
        district: registerData.district.trim(),
        state: registerData.state.trim(),
        pincode: registerData.pincode,
        identityType: registerData.identityType,
        idNumber: registerData.idNumber.trim(),
        username: registerData.username.trim(),
        password: registerData.password,
        securityQuestion: registerData.securityQuestion,
        securityAnswer: registerData.securityAnswer.trim(),
        userType: 'citizen'
      };

      console.log('📝 Sending registration data:', {
        ...payload,
        password: '***',
        securityAnswer: '***'
      });

      const response = await registerUser(payload);
      console.log('✅ Registration successful:', response);

      alert('Registration successful! Please login with your credentials.');
      navigate('/login');
    } catch (error) {
      console.error('❌ Registration error:', error);
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      setApiError(message);
      
      // Scroll to error message
      setTimeout(() => {
        const errorElement = document.querySelector('.error-message');
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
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

      <div className="page-content register-page-content">
        <button className="back-home-btn" onClick={() => navigate('/')} disabled={loading}>
          <FaArrowLeft /> Home
        </button>

        <div className="auth-card register-card">
          <div className="auth-header">
            <h2>{t.registerNew}</h2>
            <p>Create your account to start reporting issues</p>
          </div>

          <form className="auth-form registration-form" onSubmit={handleRegisterSubmit}>

            {apiError && <div className="error-message" style={{ marginBottom: '15px' }}>{apiError}</div>}

            {/* ── Personal Info ── */}
            <h3>{t.personalInfo}</h3>
            <div className="form-row">
              <FormGroup label={t.firstName} required>
                <input 
                  type="text" 
                  name="firstName" 
                  value={registerData.firstName} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="Enter first name"
                />
                {registerErrors.firstName && <div className="error-message">{registerErrors.firstName}</div>}
              </FormGroup>
              <FormGroup label={t.middleName}>
                <input 
                  type="text" 
                  name="middleName" 
                  value={registerData.middleName} 
                  onChange={handleRegisterChange} 
                  disabled={loading}
                  placeholder="Enter middle name (optional)"
                />
              </FormGroup>
              <FormGroup label={t.lastName} required>
                <input 
                  type="text" 
                  name="lastName" 
                  value={registerData.lastName} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="Enter last name"
                />
                {registerErrors.lastName && <div className="error-message">{registerErrors.lastName}</div>}
              </FormGroup>
            </div>

            <div className="form-row">
              <FormGroup label={t.dob} required>
                <input 
                  type="date" 
                  name="dob" 
                  value={registerData.dob} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                />
                {registerErrors.dob && <div className="error-message">{registerErrors.dob}</div>}
              </FormGroup>
              <FormGroup label={t.gender} required>
                <select 
                  name="gender" 
                  value={registerData.gender} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                >
                  <option value="">Select gender</option>
                  <option value="male">{t.male}</option>
                  <option value="female">{t.female}</option>
                  <option value="other">{t.genderOther}</option>
                </select>
                {registerErrors.gender && <div className="error-message">{registerErrors.gender}</div>}
              </FormGroup>
            </div>

            {/* ── Contact Info ── */}
            <h3>{t.contactInfo}</h3>
            <div className="form-row">
              <FormGroup label={t.mobile} required>
                <input 
                  type="tel" 
                  name="mobile" 
                  value={registerData.mobile} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="10 digit mobile number"
                  maxLength={10}
                />
                {registerErrors.mobile && <div className="error-message">{registerErrors.mobile}</div>}
              </FormGroup>
              <FormGroup label={t.altMobile}>
                <input 
                  type="tel" 
                  name="altMobile" 
                  value={registerData.altMobile} 
                  onChange={handleRegisterChange} 
                  disabled={loading}
                  placeholder="Alternate mobile (optional)"
                  maxLength={10}
                />
              </FormGroup>
            </div>

            <FormGroup label={t.email} required>
              <input 
                type="email" 
                name="email" 
                value={registerData.email} 
                onChange={handleRegisterChange} 
                onBlur={handleBlur}
                required 
                disabled={loading}
                placeholder="Enter email address"
              />
              {registerErrors.email && <div className="error-message">{registerErrors.email}</div>}
            </FormGroup>

            {/* ── Address ── */}
            <h3>{t.addressInformation}</h3>
            <FormGroup label={t.address1} required>
              <input 
                type="text" 
                name="address1" 
                value={registerData.address1} 
                onChange={handleRegisterChange} 
                onBlur={handleBlur}
                required 
                disabled={loading}
                placeholder="House no., street name"
              />
              {registerErrors.address1 && <div className="error-message">{registerErrors.address1}</div>}
            </FormGroup>

            <FormGroup label={t.address2}>
              <input 
                type="text" 
                name="address2" 
                value={registerData.address2} 
                onChange={handleRegisterChange} 
                disabled={loading}
                placeholder="Landmark, area (optional)"
              />
            </FormGroup>

            <div className="form-row">
              <FormGroup label={t.cityTown} required>
                <input 
                  type="text" 
                  name="city" 
                  value={registerData.city} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="City / Town"
                />
                {registerErrors.city && <div className="error-message">{registerErrors.city}</div>}
              </FormGroup>
              <FormGroup label={t.district} required>
                <input 
                  type="text" 
                  name="district" 
                  value={registerData.district} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="District"
                />
                {registerErrors.district && <div className="error-message">{registerErrors.district}</div>}
              </FormGroup>
            </div>

            <div className="form-row">
              <FormGroup label={t.state} required>
                <input 
                  type="text" 
                  name="state" 
                  value={registerData.state} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="State"
                />
                {registerErrors.state && <div className="error-message">{registerErrors.state}</div>}
              </FormGroup>
              <FormGroup label={t.pincode} required>
                <input 
                  type="text" 
                  name="pincode" 
                  value={registerData.pincode} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="6 digit PIN code"
                  maxLength={6}
                />
                {registerErrors.pincode && <div className="error-message">{registerErrors.pincode}</div>}
              </FormGroup>
            </div>

            {/* ── Identity Verification ── */}
            <h3>{t.identityVerification}</h3>
            <div className="form-row">
              <FormGroup label={t.identityType} required>
                <select 
                  name="identityType" 
                  value={registerData.identityType} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                >
                  <option value="">Select identity type</option>
                  <option value="aadhaar">{t.aadhaar}</option>
                  <option value="pan">{t.pan}</option>
                  <option value="voter">{t.voterId}</option>
                  <option value="license">{t.drivingLicense}</option>
                </select>
                {registerErrors.identityType && <div className="error-message">{registerErrors.identityType}</div>}
              </FormGroup>
              <FormGroup label={t.idNumber} required>
                <input 
                  type="text" 
                  name="idNumber" 
                  value={registerData.idNumber} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="Enter ID number"
                />
                {registerErrors.idNumber && <div className="error-message">{registerErrors.idNumber}</div>}
              </FormGroup>
            </div>

            <FormGroup label={t.uploadId}>
              <input 
                type="file" 
                accept="image/*,.pdf" 
                disabled={loading} 
                onChange={(e) => console.log('File selected:', e.target.files[0]?.name)}
              />
              <small className="form-hint">Upload ID proof (optional, max 5MB)</small>
            </FormGroup>

            {/* ── Account Credentials ── */}
            <h3>{t.accountCredentials}</h3>
            <FormGroup label={t.username} required>
              <input 
                type="text" 
                name="username" 
                value={registerData.username} 
                onChange={handleRegisterChange} 
                onBlur={handleBlur}
                required 
                disabled={loading}
                placeholder="Choose a username"
              />
              <div className="username-requirements">
                Must contain: 1 capital, 1 small, 1 number, 1 special character (@$!%*?&)
              </div>
              {registerErrors.username && <div className="error-message">{registerErrors.username}</div>}
            </FormGroup>

            <div className="form-row">
              <FormGroup label={t.password} required>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? "text" : "password"}
                    name="password" 
                    value={registerData.password} 
                    onChange={handleRegisterChange} 
                    onBlur={handleBlur}
                    required 
                    disabled={loading}
                    placeholder="Enter password"
                  />
                  <button 
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <div className="password-requirements">Minimum 8 characters</div>
                {registerErrors.password && <div className="error-message">{registerErrors.password}</div>}
              </FormGroup>
              <FormGroup label={t.confirmPassword} required>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword" 
                    value={registerData.confirmPassword} 
                    onChange={handleRegisterChange} 
                    onBlur={handleBlur}
                    required 
                    disabled={loading}
                    placeholder="Confirm password"
                  />
                  <button 
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }}
                  >
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {registerErrors.confirmPassword && <div className="error-message">{registerErrors.confirmPassword}</div>}
              </FormGroup>
            </div>

            {/* ── Security ── */}
            <h3>{t.security}</h3>
            <div className="form-row">
              <FormGroup label={t.securityQuestion} required>
                <select 
                  name="securityQuestion" 
                  value={registerData.securityQuestion} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                >
                  <option value="">Select a security question</option>
                  {securityQuestions.map((q, index) => (
                    <option key={index} value={q}>{q}</option>
                  ))}
                </select>
                {registerErrors.securityQuestion && <div className="error-message">{registerErrors.securityQuestion}</div>}
              </FormGroup>
              <FormGroup label={t.securityAnswer} required>
                <input 
                  type="text" 
                  name="securityAnswer" 
                  value={registerData.securityAnswer} 
                  onChange={handleRegisterChange} 
                  onBlur={handleBlur}
                  required 
                  disabled={loading}
                  placeholder="Your answer"
                />
                {registerErrors.securityAnswer && <div className="error-message">{registerErrors.securityAnswer}</div>}
              </FormGroup>
            </div>

            <div className="form-group checkbox-group">
              <input 
                type="checkbox" 
                name="acceptTerms" 
                checked={registerData.acceptTerms} 
                onChange={handleRegisterChange} 
                id="acceptTerms" 
                disabled={loading} 
              />
              <label htmlFor="acceptTerms">{t.acceptTerms}</label>
            </div>
            {registerErrors.acceptTerms && <div className="error-message">{registerErrors.acceptTerms}</div>}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span> Registering...
                </>
              ) : (
                t.registerBtn
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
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

export default RegisterPage;