function EventCard({ event, onBook, isBooking, bookingError, bookingSuccess, userId, userBookingsCount }) {
  const soldPercentage = ((event.total_tickets - event.available_tickets) / event.total_tickets) * 100
  const isSoldOut = event.available_tickets === 0
  const isAlmostSoldOut = soldPercentage >= 80 && !isSoldOut
  const userAtLimit = userBookingsCount >= 2
  const canBook = userId && !isSoldOut && !isBooking && !userAtLimit

  return (
    <div className="card event-card">
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '19px', fontWeight: '700', marginBottom: '10px', color: '#2d2d2d' }}>
          {event.name}
        </h3>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {isSoldOut ? (
            <span className="badge badge-danger">SOLD OUT</span>
          ) : isAlmostSoldOut ? (
            <span className="badge badge-warning">SELLING FAST</span>
          ) : (
            <span className="badge badge-success">AVAILABLE</span>
          )}
          {userBookingsCount > 0 && (
            <span className="badge" style={{ background: '#008cff', color: 'white' }}>
              YOUR BOOKINGS: {userBookingsCount}/2
            </span>
          )}
        </div>
      </div>

      {bookingError && (
        <div className="alert alert-error" style={{ marginBottom: '12px', fontSize: '13px' }}>
          {bookingError}
        </div>
      )}

      {bookingSuccess && (
        <div className="alert alert-success" style={{ marginBottom: '12px', fontSize: '13px' }}>
          {bookingSuccess}
        </div>
      )}

      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', color: '#757575', fontWeight: '500' }}>Tickets Available</span>
          <span style={{ fontSize: '16px', fontWeight: '700', color: '#2d2d2d' }}>
            {event.available_tickets} / {event.total_tickets}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${soldPercentage}%`,
              background: isSoldOut
                ? '#f44336'
                : isAlmostSoldOut
                ? '#ff9800'
                : '#008cff',
            }}
          ></div>
        </div>
      </div>

      <div style={{ fontSize: '12px', color: '#999', marginBottom: '16px', borderTop: '1px solid #f0f0f0', paddingTop: '12px' }}>
        <div style={{ marginBottom: '6px' }}>📅 {new Date(event.created_at).toLocaleDateString('en-IN', { 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric' 
        })}</div>
        <div style={{ fontWeight: '600', color: '#757575', fontSize: '13px' }}>
          ⚡ Max 2 tickets per user
        </div>
      </div>

      <button
        onClick={() => onBook(event.id)}
        disabled={!canBook}
        className="btn btn-primary"
        style={{ width: '100%' }}
        title={
          !userId ? 'Enter User ID first' :
          isSoldOut ? 'Event is sold out' :
          userAtLimit ? 'You have reached the maximum limit (2 tickets)' :
          'Click to book a ticket'
        }
      >
        {isBooking ? 'Booking...' : 
         isSoldOut ? 'Sold Out' : 
         userAtLimit ? 'Limit Reached (2/2)' :
         'Book Ticket'}
      </button>
    </div>
  )
}

export default EventCard
