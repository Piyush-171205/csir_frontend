import api from './api';

// ─── Submit app feedback (Public) ────────────────────────────────────────────
export const submitAppFeedback = async (feedbackData) => {
  try {
    console.log('📤 Submitting feedback:', feedbackData);
    
    const response = await fetch('http://localhost:4000/api/app-feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(feedbackData)
    });
    
    console.log('📥 Response status:', response.status);
    
    const data = await response.json();
    console.log('📥 Response data:', data);
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit feedback');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Submit feedback error:', error);
    throw error;
  }
};

// ─── Get all app feedback (Admin) ────────────────────────────────────────────
export const getAllAppFeedback = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') params.append(k, v); });
  const { data } = await api.get(`/app-feedback?${params.toString()}`);
  return data.feedbacks;
};

// ─── Get app feedback by ID (Admin) ───────────────────────────────────────────
export const getAppFeedbackById = async (id) => {
  const { data } = await api.get(`/app-feedback/${id}`);
  return data.feedback;
};

// ─── Update app feedback status (Admin) ───────────────────────────────────────
export const updateAppFeedbackStatus = async (id, status, adminResponse = '') => {
  const { data } = await api.put(`/app-feedback/${id}/status`, { status, adminResponse });
  return data.feedback;
};

// ─── Delete app feedback (Admin) ──────────────────────────────────────────────
export const deleteAppFeedback = async (id) => {
  const { data } = await api.delete(`/app-feedback/${id}`);
  return data;
};

// ─── Get app feedback stats (Admin) ───────────────────────────────────────────
export const getAppFeedbackStats = async () => {
  const { data } = await api.get('/app-feedback/stats');
  return data.stats;
};