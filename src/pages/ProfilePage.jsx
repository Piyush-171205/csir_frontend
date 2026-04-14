import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle, FaEdit, FaSave, FaKey } from 'react-icons/fa';
import FormGroup from '../components/common/FormGroup';
import { getUserProfile, updateUserProfile } from '../services/userService';
import Loading from '../components/common/Loading';

const ProfilePage = ({ currentUser, t, handleLogout }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch profile on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userData = await getUserProfile();
        setProfileData(userData);
        console.log('✅ Profile loaded:', userData);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    
    try {
      const updatedUser = await updateUserProfile(profileData);
      setProfileData(updatedUser);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      setIsEditing(false);
      console.log('✅ Profile updated successfully');
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="page-header">
          <h2>{t.userProfile}</h2>
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
        </div>
        <Loading message="Loading profile..." />
      </div>
    );
  }

  if (error && !profileData) {
    return (
      <div className="profile-container">
        <div className="page-header">
          <h2>{t.userProfile}</h2>
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
        </div>
        <div className="error-message glass-card" style={{ padding: '20px', textAlign: 'center' }}>
          <p>{error}</p>
          <button className="submit-btn" onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="page-header">
        <h2>{t.userProfile}</h2>
        <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
      </div>

      {showSuccess && (
        <div className="success-message">
          ✅ {t.profileUpdated}
        </div>
      )}

      {error && isEditing && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      <div className="profile-card glass-card">
        <div className="profile-header">
          <div className="profile-avatar-large">
            <FaUserCircle size={80} color="#000080" />
          </div>
          <h3>{profileData.firstName} {profileData.lastName}</h3>
          <p className="username">@{profileData.username}</p>
        </div>

        {!isEditing ? (
          <>
            {/* Personal Information */}
            <div className="profile-section">
              <h4>{t.personalInformation}</h4>
              <div className="profile-details-grid">
                <div className="detail-item">
                  <label>{t.firstName}:</label>
                  <span>{profileData.firstName}</span>
                </div>
                <div className="detail-item">
                  <label>{t.middleName}:</label>
                  <span>{profileData.middleName || '-'}</span>
                </div>
                <div className="detail-item">
                  <label>{t.lastName}:</label>
                  <span>{profileData.lastName}</span>
                </div>
                <div className="detail-item">
                  <label>{t.dob}:</label>
                  <span>{profileData.dob ? new Date(profileData.dob).toLocaleDateString() : '-'}</span>
                </div>
                <div className="detail-item">
                  <label>{t.gender}:</label>
                  <span>{profileData.gender}</span>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="profile-section">
              <h4>{t.contactInformation}</h4>
              <div className="profile-details-grid">
                <div className="detail-item">
                  <label>{t.mobile}:</label>
                  <span>{profileData.mobile}</span>
                </div>
                <div className="detail-item">
                  <label>{t.altMobile}:</label>
                  <span>{profileData.altMobile || '-'}</span>
                </div>
                <div className="detail-item">
                  <label>{t.email}:</label>
                  <span>{profileData.email}</span>
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="profile-section">
              <h4>{t.addressInformation}</h4>
              <div className="profile-details-grid">
                <div className="detail-item full-width">
                  <label>{t.address1}:</label>
                  <span>{profileData.address1}</span>
                </div>
                {profileData.address2 && (
                  <div className="detail-item full-width">
                    <label>{t.address2}:</label>
                    <span>{profileData.address2}</span>
                  </div>
                )}
                <div className="detail-item">
                  <label>{t.cityTown}:</label>
                  <span>{profileData.city}</span>
                </div>
                <div className="detail-item">
                  <label>{t.district}:</label>
                  <span>{profileData.district}</span>
                </div>
                <div className="detail-item">
                  <label>{t.state}:</label>
                  <span>{profileData.state}</span>
                </div>
                <div className="detail-item">
                  <label>{t.pincode}:</label>
                  <span>{profileData.pincode}</span>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="profile-section">
              <h4>{t.accountInformation}</h4>
              <div className="profile-details-grid">
                <div className="detail-item">
                  <label>{t.username}:</label>
                  <span>{profileData.username}</span>
                </div>
                <div className="detail-item">
                  <label>Member Since:</label>
                  <span>{new Date(profileData.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                <FaEdit /> {t.editProfile}
              </button>
              <button className="password-btn" onClick={() => navigate('/change-password')}>
                <FaKey /> Change Password
              </button>
              <button className="logout-btn-profile" onClick={handleLogout}>
                {t.logout}
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Edit Form - Personal Information */}
            <div className="profile-section">
              <h4>{t.personalInformation}</h4>
              <div className="form-row">
                <FormGroup label={t.firstName}>
                  <input type="text" name="firstName" value={profileData.firstName} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
                <FormGroup label={t.middleName}>
                  <input type="text" name="middleName" value={profileData.middleName} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
                <FormGroup label={t.lastName}>
                  <input type="text" name="lastName" value={profileData.lastName} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
              </div>
              <div className="form-row">
                <FormGroup label={t.dob}>
                  <input type="date" name="dob" value={profileData.dob?.split('T')[0] || ''} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
                <FormGroup label={t.gender}>
                  <select name="gender" value={profileData.gender} onChange={handleInputChange} disabled={saving}>
                    <option value="male">{t.male}</option>
                    <option value="female">{t.female}</option>
                    <option value="other">{t.genderOther}</option>
                  </select>
                </FormGroup>
              </div>
            </div>

            {/* Edit Form - Contact Information */}
            <div className="profile-section">
              <h4>{t.contactInformation}</h4>
              <div className="form-row">
                <FormGroup label={t.mobile}>
                  <input type="tel" name="mobile" value={profileData.mobile} onChange={handleInputChange} disabled={saving} maxLength={10} />
                </FormGroup>
                <FormGroup label={t.altMobile}>
                  <input type="tel" name="altMobile" value={profileData.altMobile} onChange={handleInputChange} disabled={saving} maxLength={10} />
                </FormGroup>
              </div>
              <FormGroup label={t.email}>
                <input type="email" name="email" value={profileData.email} onChange={handleInputChange} disabled={saving} />
              </FormGroup>
            </div>

            {/* Edit Form - Address Information */}
            <div className="profile-section">
              <h4>{t.addressInformation}</h4>
              <FormGroup label={t.address1}>
                <input type="text" name="address1" value={profileData.address1} onChange={handleInputChange} disabled={saving} />
              </FormGroup>
              <FormGroup label={t.address2}>
                <input type="text" name="address2" value={profileData.address2} onChange={handleInputChange} disabled={saving} />
              </FormGroup>
              <div className="form-row">
                <FormGroup label={t.cityTown}>
                  <input type="text" name="city" value={profileData.city} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
                <FormGroup label={t.district}>
                  <input type="text" name="district" value={profileData.district} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
              </div>
              <div className="form-row">
                <FormGroup label={t.state}>
                  <input type="text" name="state" value={profileData.state} onChange={handleInputChange} disabled={saving} />
                </FormGroup>
                <FormGroup label={t.pincode}>
                  <input type="text" name="pincode" value={profileData.pincode} onChange={handleInputChange} disabled={saving} maxLength={6} />
                </FormGroup>
              </div>
            </div>

            <div className="profile-actions">
              <button className="save-btn" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : <><FaSave /> {t.saveChanges}</>}
              </button>
              <button className="cancel-btn" onClick={() => setIsEditing(false)} disabled={saving}>
                {t.cancel}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;