import { useState, useEffect } from 'react'
import { eventService, bookingService } from '../services/api'

function MyBookings({ userId, bookings, refreshKey, onBookingCancelled }) {
  const [events, setEvents] = useState({})
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState(null)
  const [cancelError, setCancelError] = useState({})

  useEffect(() => {
    loadEvents()
  }, [refreshKey])

  const loadEvents = async () => {
    try {
      setLoading(true)
      const allEvents = await eventService.listEvents()
      const eventsMap = {}
      allEvents.forEach(event => {
        eventsMap[event.id] = event
      })
      setEvents(eventsMap)
    } catch (err) {
      console.error('Error loading events:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    setCancellingId(bookingId)
    setCancelError({ ...cancelError, [bookingId]: '' })

    try {
      await bookingService.cancelBooking(bookingId, userId)
      onBookingCancelled(bookingId)
      await loadEvents()
    } catch (err) {
      const message = err.response?.data?.detail || 'Failed to cancel booking'
      setCancelError({ ...cancelError, [bookingId]: message })
    } finally {
      setCancellingId(null)
    }
  }

  if (!userId) {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
          <p style={{ fontSize: '18px' }}>Please enter your User ID to view bookings</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  const activeBookings = bookings.filter(b => b.status === 'confirmed')
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled')

  if (bookings.length === 0) {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>No bookings found</p>
          <p style={{ fontSize: '14px' }}>Book some tickets to see them here</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {activeBookings.length > 0 && (
        <>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#2d2d2d', background: 'white', padding: '16px', borderRadius: '4px' }}>
            ✅ Active Bookings ({activeBookings.length})
          </h2>
          <div className="grid grid-2">
            {activeBookings.map((booking) => {
              const event = events[booking.event_id]
              return (
                <div key={booking.id} className="card">
                  {cancelError[booking.id] && (
                    <div className="alert alert-error" style={{ marginBottom: '12px', fontSize: '13px' }}>
                      {cancelError[booking.id]}
                    </div>
                  )}

                  <div style={{ marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                      {event?.name || 'Loading...'}
                    </h3>
                    <span className="badge badge-success">CONFIRMED</span>
                  </div>

                  <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '16px' }}>
                    <div style={{ marginBottom: '6px' }}>
                      <strong>Booking ID:</strong>
                      <div style={{ 
                        fontFamily: 'monospace', 
                        fontSize: '12px', 
                        background: '#f7fafc', 
                        padding: '6px 8px', 
                        borderRadius: '4px',
                        marginTop: '4px',
                        wordBreak: 'break-all'
                      }}>
                        {booking.id}
                      </div>
                    </div>
                    <div style={{ marginBottom: '4px' }}>
                      <strong>Booked:</strong> {new Date(booking.booked_at).toLocaleString()}
                    </div>
                    {event && (
                      <div>
                        <strong>Available Now:</strong> {event.available_tickets} / {event.total_tickets}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="btn btn-danger"
                    style={{ width: '100%' }}
                  >
                    {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {cancelledBookings.length > 0 && (
        <>
          <h2 style={{ 
            fontSize: '20px', 
            fontWeight: '700', 
            marginTop: activeBookings.length > 0 ? '32px' : '0',
            marginBottom: '16px', 
            color: '#2d2d2d',
            background: 'white',
            padding: '16px',
            borderRadius: '4px'
          }}>
            ❌ Cancelled Bookings ({cancelledBookings.length})
          </h2>
          <div className="grid grid-2">
            {cancelledBookings.map((booking) => {
              const event = events[booking.event_id]
              return (
                <div key={booking.id} className="card" style={{ opacity: 0.7 }}>
                  <div style={{ marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                      {event?.name || 'Loading...'}
                    </h3>
                    <span className="badge badge-danger">CANCELLED</span>
                  </div>

                  <div style={{ fontSize: '14px', color: '#4a5568' }}>
                    <div style={{ marginBottom: '4px' }}>
                      <strong>Booked:</strong> {new Date(booking.booked_at).toLocaleString()}
                    </div>
                    <div>
                      <strong>Cancelled:</strong> {new Date(booking.cancelled_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default MyBookings
