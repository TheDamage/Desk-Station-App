import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (email, password, name) =>
  api.post('/auth/register', { email, password, name });

export const getCurrentUser = () =>
  api.get('/auth/me');

// Desks
export const getDesks = () =>
  api.get('/desks');

export const getDesk = (id) =>
  api.get(`/desks/${id}`);

// Parkings
export const getParkings = () =>
  api.get('/parkings');

export const getParking = (id) =>
  api.get(`/parkings/${id}`);

// Reservations
export const createReservation = (resourceType, resourceId, date) =>
  api.post('/reservations', { resource_type: resourceType, resource_id: resourceId, date });

export const getMyReservations = (startDate, endDate) => {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  return api.get('/reservations/my', { params });
};

export const checkInReservation = (id) =>
  api.post(`/reservations/${id}/check-in`);

export const cancelReservation = (id) =>
  api.delete(`/reservations/${id}`);

export const getAvailableResources = (resourceType, date) =>
  api.get(`/reservations/available/${resourceType}`, { params: { date } });

// Admin - Desks
export const createDesk = (number, description, peripherals) =>
  api.post('/admin/desks', { number, description, peripherals });

export const updateDesk = (id, data) =>
  api.put(`/admin/desks/${id}`, data);

export const deleteDesk = (id) =>
  api.delete(`/admin/desks/${id}`);

// Admin - Parkings
export const createParking = (number, description) =>
  api.post('/admin/parkings', { number, description });

export const updateParking = (id, data) =>
  api.put(`/admin/parkings/${id}`, data);

export const deleteParking = (id) =>
  api.delete(`/admin/parkings/${id}`);

// Admin - Reservations
export const getAllReservations = (startDate, endDate, status) => {
  const params = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  if (status) params.status = status;
  return api.get('/admin/reservations', { params });
};

export const getAllUsers = () =>
  api.get('/admin/users');

export default api;
