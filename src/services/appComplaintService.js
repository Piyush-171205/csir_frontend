import api from './api';

// ─── Submit app complaint (Public) ────────────────────────────────────────────
export const submitAppComplaint = async (formData) => {
  // Use base axios without auth for public submission
  const response = await fetch('http://localhost:4000/api/app-complaints', {
    method: 'POST',
    body: formData
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
};

// ─── Get all app complaints (Admin) ────────────────────────────────────────────
export const getAllAppComplaints = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') params.append(k, v); });
  const { data } = await api.get(`/app-complaints?${params.toString()}`);
  return data.complaints;
};

// ─── Get app complaint by ID (Admin) ───────────────────────────────────────────
export const getAppComplaintById = async (id) => {
  const { data } = await api.get(`/app-complaints/${id}`);
  return data.complaint;
};

// ─── Update app complaint status (Admin) ───────────────────────────────────────
export const updateAppComplaintStatus = async (id, status, adminResponse = '') => {
  const { data } = await api.put(`/app-complaints/${id}/status`, { status, adminResponse });
  return data.complaint;
};

// ─── Delete app complaint (Admin) ──────────────────────────────────────────────
export const deleteAppComplaint = async (id) => {
  const { data } = await api.delete(`/app-complaints/${id}`);
  return data;
};

// ─── Get app complaint stats (Admin) ───────────────────────────────────────────
export const getAppComplaintStats = async () => {
  const { data } = await api.get('/app-complaints/stats');
  return data.stats;
};