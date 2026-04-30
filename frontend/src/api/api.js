import axios from 'axios';

const BASE_URL = 'http://localhost:8081/api';

const api = axios.create({ baseURL: BASE_URL });

// Auto-attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// Customers
export const getCustomers = () => api.get('/customers');
export const createCustomer = (data) => api.post('/customers', data);
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);
export const predictChurn = (id) => api.get(`/customers/${id}/predict-churn`);

// Plans
export const getPlans = () => api.get('/plans');
export const createPlan = (data) => api.post('/plans', data);
export const deletePlan = (id) => api.delete(`/plans/${id}`);

// Subscriptions
export const getSubscriptions = () => api.get('/subscriptions');
export const createSubscription = (data) => api.post('/subscriptions', data);
export const cancelSubscription = (id) => api.put(`/subscriptions/${id}/cancel`, {});

// Invoices
export const getInvoices = () => api.get('/invoices');
export const markPaid = (id) => api.put(`/invoices/${id}/mark-paid`, {});
export const predictFailure = (id) => api.get(`/invoices/${id}/predict-failure`);

// Payments
export const getPayments = () => api.get('/payments');

export default api;