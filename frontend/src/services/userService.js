import api from './api';

export const userService = {
  // Get logged-in user details
  getLoggedInUserData: async () => {
    try {
      const response = await api.get('/user/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update user details
  updateUserDetails: async (userData) => {
    try {
      const response = await api.put('/user/me', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
