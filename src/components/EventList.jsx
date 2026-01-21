import { useState, useEffect } from 'react'
import { eventService, bookingService } from '../services/api'
import EventCard from './EventCard'

function EventList({ userId, refreshKey, onBookingCreated, getActiveBookingsForEvent }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingInProgress, setBookingInProgress] = useState({})
  const [bookingError, setBookingError] = useState({})
  const [bookingSuccess, setBookingSuccess] = useState({})

  useEffect(() => {
    loadEvents()
  }, [refreshKey])

  const loadEvents = async () => {
    try {
      setLoading(true)
      const data = await eventService.listEvents()
      setEvents(data)
      setError('')
    } catch (err) {
      setError('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  const handleBook = async (eventId) => {
    if (!userId) {
      setBookingError({ ...bookingError, [eventId]: 'Please enter your User ID first' })
      setTimeout(() => {
        setBookingError({ ...bookingError, [eventId]: '' })
      }, 3000)
      return
    }

    setBookingInProgress({ ...bookingInProgress, [eventId]: true })
    setBookingError({ ...bookingError, [eventId]: '' })
    setBookingSuccess({ ...bookingSuccess, [eventId]: '' })

    try {
      const booking = await bookingService.bookTicket(eventId, userId)
      setBookingSuccess({ 
        ...bookingSuccess, 
        [eventId]: `Ticket booked! Booking ID: ${booking.id.substring(0, 8)}...` 
      })
      onBookingCreated(booking)
      loadEvents()
      
      setTimeout(() => {
        setBookingSuccess({ ...bookingSuccess, [eventId]: '' })
      }, 5000)
    } catch (err) {
      const message = err.response?.data?.detail || 'Failed to book ticket'
      setBookingError({ ...bookingError, [eventId]: message })
      
      setTimeout(() => {
        setBookingError({ ...bookingError, [eventId]: '' })
      }, 5000)
    } finally {
      setBookingInProgress({ ...bookingInProgress, [eventId]: false })
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  if (events.length === 0) {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>No events available</p>
          <p style={{ fontSize: '14px' }}>Create an event to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-2">
      {events.map((event) => {
        const userBookingsCount = getActiveBookingsForEvent ? 
          getActiveBookingsForEvent(event.id).length : 0;
        
        return (
          <EventCard
            key={event.id}
            event={event}
            onBook={handleBook}
            isBooking={bookingInProgress[event.id]}
            bookingError={bookingError[event.id]}
            bookingSuccess={bookingSuccess[event.id]}
            userId={userId}
            userBookingsCount={userBookingsCount}
          />
        );
      })}
    </div>
  )
}

export default EventList
