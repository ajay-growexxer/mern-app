import api from './api';

export const feedService = {
  // Get all feeds with pagination and filters
  getAllFeeds: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.search) queryParams.append('search', params.search);
      if (params.category) queryParams.append('category', params.category);
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const response = await api.get(`/feed?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get my feeds
  getMyFeeds: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.search) queryParams.append('search', params.search);
      if (params.category) queryParams.append('category', params.category);
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const response = await api.get(`/feed/my?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get feed by ID
  getFeedById: async (id) => {
    try {
      const response = await api.get(`/feed/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create new feed
  createFeed: async (feedData) => {
    try {
      const response = await api.post('/feed', feedData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update feed
  updateFeed: async (id, feedData) => {
    try {
      const response = await api.put(`/feed/${id}`, feedData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete feed
  deleteFeed: async (id) => {
    try {
      const response = await api.delete(`/feed/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Like feed
  likeFeed: async (id) => {
    try {
      const response = await api.post(`/feed/${id}/like`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Add comment to feed
  addComment: async (id, commentData) => {
    try {
      const response = await api.post(`/feed/${id}/comment`, commentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Toggle pin feed
  togglePinFeed: async (id) => {
    try {
      const response = await api.post(`/feed/${id}/pin`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
