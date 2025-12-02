import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  verify: (token) => api.post("/auth/verify", { token }),
};

// Members API
export const membersAPI = {
  getAll: () => api.get("/members"),
  getById: (id) => api.get(`/members/${id}`),
  getByMembershipId: (membershipId) =>
    api.get(`/members/membership/${membershipId}`),
  create: (data) => api.post("/members", data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
};

// Products API
export const productsAPI = {
  getAll: (type) => api.get("/products", { params: { type } }),
  getById: (id) => api.get(`/products/${id}`),
  checkAvailability: (params) =>
    api.get("/products/search/availability", { params }),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// Transactions API
export const transactionsAPI = {
  getAll: (status) => api.get("/transactions", { params: { status } }),
  getById: (id) => api.get(`/transactions/${id}`),
  issue: (data) => api.post("/transactions/issue", data),
  return: (data) => api.post("/transactions/return", data),
  getByMember: (memberId) => api.get(`/transactions/member/${memberId}`),
  getByProduct: (productId) => api.get(`/transactions/product/${productId}`),
};

// Reports API
export const reportsAPI = {
  getBooks: () => api.get("/reports/books"),
  getMovies: () => api.get("/reports/movies"),
  getActiveMemberships: () => api.get("/reports/active-memberships"),
  getActiveIssues: () => api.get("/reports/active-issues"),
  getOverdueReturns: () => api.get("/reports/overdue-returns"),
  getAllProducts: () => api.get("/reports/all-products"),
  getAllMembers: () => api.get("/reports/all-members"),
  getStatistics: () => api.get("/reports/statistics"),
};

// Users API
export const usersAPI = {
  getAll: () => api.get("/users"),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;
