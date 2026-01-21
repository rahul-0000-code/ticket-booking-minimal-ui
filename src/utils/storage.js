const BOOKINGS_KEY = 'user_bookings';

export const storage = {
  getBookings: (userId) => {
    if (!userId) return [];
    const allBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '{}');
    return allBookings[userId] || [];
  },

  addBooking: (userId, booking) => {
    const allBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '{}');
    if (!allBookings[userId]) {
      allBookings[userId] = [];
    }
    allBookings[userId].push({
      ...booking,
      bookedAt: new Date().toISOString(),
    });
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(allBookings));
  },

  updateBooking: (userId, bookingId, updates) => {
    const allBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '{}');
    if (allBookings[userId]) {
      const index = allBookings[userId].findIndex(b => b.id === bookingId);
      if (index !== -1) {
        allBookings[userId][index] = {
          ...allBookings[userId][index],
          ...updates,
        };
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(allBookings));
      }
    }
  },

  clearBookings: () => {
    localStorage.removeItem(BOOKINGS_KEY);
  },
};
