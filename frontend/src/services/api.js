import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const fetchMetrics = () => api.get('/jobs/metrics').then((r) => r.data.data);

export const fetchJobs = (state = 'waiting', start = 0, end = 19) =>
  api.get('/jobs', { params: { state, start, end } }).then((r) => r.data.data);

export const fetchHistory = () => api.get('/jobs/history').then((r) => r.data.data);

export const createJob = (jobType, payload = {}) =>
  api.post('/jobs', { jobType, payload }).then((r) => r.data.data);

export const retryJob = (id) => api.post(`/jobs/${id}/retry`).then((r) => r.data);

export const deleteJob = (id) => api.delete(`/jobs/${id}`).then((r) => r.data);

export default api;