import { useState, useEffect } from 'react';
import { storage } from '../utils/storage';

export function useBookings(userId) {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (userId) {
      setBookings(storage.getBookings(userId));
    } else {
      setBookings([]);
    }
  }, [userId]);

  const addBooking = (booking) => {
    storage.addBooking(userId, booking);
    setBookings(storage.getBookings(userId));
  };

  const updateBooking = (bookingId, updates) => {
    storage.updateBooking(userId, bookingId, updates);
    setBookings(storage.getBookings(userId));
  };

  const getActiveBookingsForEvent = (eventId) => {
    return bookings.filter(
      b => b.event_id === eventId && b.status === 'confirmed'
    );
  };

  return {
    bookings,
    addBooking,
    updateBooking,
    getActiveBookingsForEvent,
  };
}
