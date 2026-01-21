import { useState, useEffect } from 'react'
import EventList from './components/EventList'
import CreateEvent from './components/CreateEvent'
import MyBookings from './components/MyBookings'
import StressTest from './components/StressTest'
import UserIdInput from './components/UserIdInput'
import { useBookings } from './hooks/useBookings'

function App() {
  const [activeTab, setActiveTab] = useState('events')
  const [userId, setUserId] = useState(localStorage.getItem('userId') || '')
  const [refreshKey, setRefreshKey] = useState(0)
  const { bookings, addBooking, updateBooking, getActiveBookingsForEvent } = useBookings(userId)

  useEffect(() => {
    if (userId) {
      localStorage.setItem('userId', userId)
    }
  }, [userId])

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleBookingCreated = (booking) => {
    addBooking(booking)
    handleRefresh()
  }

  const handleBookingCancelled = (bookingId) => {
    updateBooking(bookingId, { status: 'cancelled', cancelled_at: new Date().toISOString() })
    handleRefresh()
  }

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#008cff', letterSpacing: '-0.5px' }}>
              🎫 ABC
            </h1>
            <p style={{ fontSize: '13px', color: '#757575', marginTop: '2px', fontWeight: '500' }}>
              India's Leading Ticket Booking Platform
            </p>
          </div>
          <UserIdInput userId={userId} setUserId={setUserId} />
        </div>
      </div>

      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            Available Events
          </button>
          <button
            className={`tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            Create Event
          </button>
          <button
            className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            My Bookings {bookings.filter(b => b.status === 'confirmed').length > 0 && 
              <span className="badge badge-success" style={{ marginLeft: '8px', fontSize: '11px' }}>
                {bookings.filter(b => b.status === 'confirmed').length}
              </span>
            }
          </button>
          <button
            className={`tab ${activeTab === 'stress' ? 'active' : ''}`}
            onClick={() => setActiveTab('stress')}
          >
            Stress Test
          </button>
        </div>

        {activeTab === 'events' && (
          <EventList 
            userId={userId} 
            refreshKey={refreshKey}
            onBookingCreated={handleBookingCreated}
            getActiveBookingsForEvent={getActiveBookingsForEvent}
          />
        )}
        {activeTab === 'create' && (
          <CreateEvent onEventCreated={handleRefresh} />
        )}
        {activeTab === 'bookings' && (
          <MyBookings 
            userId={userId}
            bookings={bookings}
            refreshKey={refreshKey}
            onBookingCancelled={handleBookingCancelled}
          />
        )}
        {activeTab === 'stress' && (
          <StressTest onTestComplete={handleRefresh} />
        )}
      </div>
    </div>
  )
}

export default App
