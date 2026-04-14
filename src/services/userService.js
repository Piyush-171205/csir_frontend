import api from './api';

// ─── Get user profile ─────────────────────────────────────────────────────────
export const getUserProfile = async () => {
  try {
    const { data } = await api.get('/users/profile');
    console.log('📋 Profile data received:', data);
    return data.user;
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
};

// ─── Update user profile ──────────────────────────────────────────────────────
export const updateUserProfile = async (profileData) => {
  try {
    const { data } = await api.put('/users/profile', profileData);
    console.log('✅ Profile updated:', data);
    return data.user;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

// ─── Change password ──────────────────────────────────────────────────────────
export const changePassword = async (currentPassword, newPassword) => {
  try {
    const { data } = await api.put('/users/change-password', { currentPassword, newPassword });
    return data;
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
};

// ─── Get user stats for dashboard ────────────────────────────────────────────
export const getUserStats = async () => {
  try {
    const { data } = await api.get('/users/stats');
    return data.stats;
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

// ─── Get user notifications ───────────────────────────────────────────────────
export const getUserNotifications = async () => {
  try {
    const { data } = await api.get('/users/notifications');
    return { notifications: data.notifications, unreadCount: data.unreadCount };
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};