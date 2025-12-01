import api from './api';

export const stockService = {
  getMovements: async (params = {}) => {
    const response = await api.get('/stock-movements', { params });
    return response.data;
  },

  createMovement: async (movementData) => {
    const response = await api.post('/stock-movements', movementData);
    return response.data;
  }
};