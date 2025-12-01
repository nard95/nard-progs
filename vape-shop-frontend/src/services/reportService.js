import api from './api';

export const reportService = {
  getInventory: async (params = {}) => {
    const response = await api.get('/reports/inventory', { params });
    return response.data;
  },

  getSales: async (params = {}) => {
    const response = await api.get('/reports/sales', { params });
    return response.data;
  },

  getMovements: async (params = {}) => {
    const response = await api.get('/reports/movements', { params });
    return response.data;
  }
};