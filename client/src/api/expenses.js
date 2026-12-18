import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

export const getExpenses = (params) => api.get('/expenses', { params }).then((r) => r.data);
export const getSummary = (params) => api.get('/expenses/summary', { params }).then((r) => r.data);
export const createExpense = (data) => api.post('/expenses', data).then((r) => r.data);
export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data).then((r) => r.data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`).then((r) => r.data);

// Turns an axios error into a readable message plus field errors from the API
export const parseError = (err) => ({
  message: err.response?.data?.message || 'Cannot reach the server',
  fields: Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message])),
});