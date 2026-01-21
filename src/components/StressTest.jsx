import { useState } from 'react'
import { eventService, bookingService } from '../services/api'

function StressTest({ onTestComplete }) {
  const [testConfig, setTestConfig] = useState({
    eventName: 'Stress Test Event',
    totalTickets: 10,
    concurrentUsers: 50,
  })
  const [testing, setTesting] = useState(false)
  const [results, setResults] = useState(null)
  const [progress, setProgress] = useState('')

  const runStressTest = async () => {
    setTesting(true)
    setResults(null)
    setProgress('Creating test event...')

    try {
      const event = await eventService.createEvent({
        name: testConfig.eventName,
        total_tickets: parseInt(testConfig.totalTickets),
      })

      setProgress(`Event created with ${testConfig.totalTickets} tickets. Starting ${testConfig.concurrentUsers} concurrent booking requests...`)

      const startTime = Date.now()
      const promises = []

      for (let i = 0; i < testConfig.concurrentUsers; i++) {
        promises.push(
          bookingService.bookTicket(event.id, `stress_user_${i}`)
            .then(() => ({ success: true, userId: `stress_user_${i}` }))
            .catch((err) => ({ 
              success: false, 
              userId: `stress_user_${i}`,
              error: err.response?.data?.detail || err.message 
            }))
        )
      }

      setProgress('Booking requests sent. Waiting for responses...')
      const bookingResults = await Promise.all(promises)
      const endTime = Date.now()

      const successful = bookingResults.filter(r => r.success).length
      const failed = bookingResults.filter(r => !r.success).length
      const duration = endTime - startTime

      const updatedEvent = await eventService.getEvent(event.id)

      const errorCounts = {}
      bookingResults.forEach(r => {
        if (!r.success) {
          errorCounts[r.error] = (errorCounts[r.error] || 0) + 1
        }
      })

      setResults({
        eventId: event.id,
        eventName: event.name,
        totalTickets: testConfig.totalTickets,
        concurrentRequests: testConfig.concurrentUsers,
        successful,
        failed,
        duration,
        remainingTickets: updatedEvent.available_tickets,
        errorBreakdown: errorCounts,
        passed: successful === parseInt(testConfig.totalTickets),
      })

      setProgress('Test complete!')
      onTestComplete()

    } catch (err) {
      setProgress(`Error: ${err.message}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div>
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
          Race Condition Stress Test
        </h2>
        
        <div className="alert alert-info" style={{ marginBottom: '20px' }}>
          This test simulates concurrent booking attempts to verify the system handles race conditions correctly.
          It will create an event and attempt to book more tickets than available simultaneously.
        </div>

        <div style={{ display: 'grid', gap: '16px', marginBottom: '20px' }}>
          <div className="form-group">
            <label className="label">Event Name</label>
            <input
              type="text"
              className="input"
              value={testConfig.eventName}
              onChange={(e) => setTestConfig({ ...testConfig, eventName: e.target.value })}
              disabled={testing}
            />
          </div>

          <div className="form-group">
            <label className="label">Total Tickets (should be less than concurrent users)</label>
            <input
              type="number"
              className="input"
              value={testConfig.totalTickets}
              onChange={(e) => setTestConfig({ ...testConfig, totalTickets: e.target.value })}
              disabled={testing}
              min="1"
              max="100"
            />
          </div>

          <div className="form-group">
            <label className="label">Concurrent Users (booking attempts)</label>
            <input
              type="number"
              className="input"
              value={testConfig.concurrentUsers}
              onChange={(e) => setTestConfig({ ...testConfig, concurrentUsers: e.target.value })}
              disabled={testing}
              min="1"
              max="200"
            />
          </div>
        </div>

        {progress && (
          <div className="alert alert-info" style={{ marginBottom: '16px' }}>
            {progress}
          </div>
        )}

        <button
          onClick={runStressTest}
          disabled={testing}
          className="btn btn-primary"
          style={{ width: '100%', padding: '14px' }}
        >
          {testing ? 'Running Test...' : 'Run Stress Test'}
        </button>
      </div>

      {results && (
        <div className="card" style={{ maxWidth: '800px', margin: '20px auto' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
            Test Results
          </h3>

          <div className={`alert ${results.passed ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '20px' }}>
            <strong>{results.passed ? '✓ PASSED' : '✗ FAILED'}</strong>
            <div style={{ fontSize: '13px', marginTop: '4px' }}>
              {results.passed 
                ? 'No overselling detected! System correctly handled race conditions.'
                : 'WARNING: System may have oversold or under-sold tickets.'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '20px' }}>
            <div style={{ padding: '16px', background: '#f7fafc', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#718096', marginBottom: '4px' }}>Event</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2d3748' }}>
                {results.eventName}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#f7fafc', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#718096', marginBottom: '4px' }}>Total Tickets</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2d3748' }}>
                {results.totalTickets}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#f7fafc', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#718096', marginBottom: '4px' }}>Concurrent Requests</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2d3748' }}>
                {results.concurrentRequests}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#f7fafc', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#718096', marginBottom: '4px' }}>Duration</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2d3748' }}>
                {results.duration}ms
              </div>
            </div>

            <div style={{ padding: '16px', background: '#c6f6d5', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#2f855a', marginBottom: '4px' }}>Successful Bookings</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#22543d' }}>
                {results.successful}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#fed7d7', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#c53030', marginBottom: '4px' }}>Failed Bookings</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#742a2a' }}>
                {results.failed}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#bee3f8', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#2c5282', marginBottom: '4px' }}>Remaining Tickets</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2c5282' }}>
                {results.remainingTickets}
              </div>
            </div>

            <div style={{ padding: '16px', background: '#feebc8', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: '#c05621', marginBottom: '4px' }}>Expected</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#7c2d12' }}>
                {results.totalTickets - results.successful}
              </div>
            </div>
          </div>

          {Object.keys(results.errorBreakdown).length > 0 && (
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
                Error Breakdown
              </h4>
              <div style={{ fontSize: '13px' }}>
                {Object.entries(results.errorBreakdown).map(([error, count]) => (
                  <div key={error} style={{ 
                    padding: '8px 12px', 
                    background: '#f7fafc', 
                    marginBottom: '8px',
                    borderRadius: '4px',
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}>
                    <span>{error}</span>
                    <span style={{ fontWeight: 'bold' }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StressTest
