import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const eventService = {
  createEvent: async (data) => {
    const response = await api.post('/events', data);
    return response.data;
  },

  getEvent: async (eventId) => {
    const response = await api.get(`/events/${eventId}`);
    return response.data;
  },

  listEvents: async (skip = 0, limit = 100) => {
    const response = await api.get('/events', {
      params: { skip, limit },
    });
    return response.data;
  },
};

export const bookingService = {
  bookTicket: async (eventId, userId) => {
    const response = await api.post(`/events/${eventId}/book`, {
      user_id: userId,
    });
    return response.data;
  },

  cancelBooking: async (bookingId, userId) => {
    const response = await api.delete(`/bookings/${bookingId}`, {
      params: { user_id: userId },
    });
    return response.data;
  },

  getBooking: async (bookingId) => {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  },
};

export default api;
