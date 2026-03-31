// services/api.js
// API abstraction layer - all HTTP calls go through here

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      throw new ApiError(`HTTP error! status: ${response.status}`, response.status);
    }
    // Handle 204 No Content
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError('Network error. Please check your connection.', 0);
  }
};

export const authService = {
  login: async (email, password) => {
    const users = await request(`/users?email=${encodeURIComponent(email)}`);
    if (!users || users.length === 0) throw new ApiError('Email tidak ditemukan', 401);
    const user = users[0];
    if (user.password !== password) throw new ApiError('Password salah', 401);
    // Return user without password
    const { password: _, ...safeUser } = user;
    return safeUser;
  },
};

export const packageService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.provider) query.append('provider', params.provider);
    if (params._page) query.append('_page', params._page);
    if (params._per_page) query.append('_per_page', params._per_page);
    if (params._sort) query.append('_sort', params._sort);
    const qs = query.toString();
    return request(`/packages${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => request(`/packages/${id}`),
};

export const transactionService = {
  getByUser: (userId) => request(`/transactions?userId=${userId}&_sort=createdAt&_order=desc`),
  create: (data) =>
    request('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
