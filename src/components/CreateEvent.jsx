import { useState } from 'react'
import { eventService } from '../services/api'

function CreateEvent({ onEventCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    total_tickets: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.name || !formData.total_tickets) {
      setError('Please fill in all fields')
      return
    }

    if (parseInt(formData.total_tickets) <= 0) {
      setError('Total tickets must be greater than 0')
      return
    }

    setLoading(true)

    try {
      const event = await eventService.createEvent({
        name: formData.name,
        total_tickets: parseInt(formData.total_tickets),
      })
      setSuccess(`Event "${event.name}" created successfully with ${event.total_tickets} tickets!`)
      setFormData({ name: '', total_tickets: '' })
      onEventCreated()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '20px auto' }}>
      <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '24px', color: '#2d2d2d' }}>
        📝 Create New Event
      </h2>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label">Event Name</label>
          <input
            type="text"
            className="input"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Rock Concert 2026"
          />
        </div>

        <div className="form-group">
          <label className="label">Total Tickets</label>
          <input
            type="number"
            className="input"
            value={formData.total_tickets}
            onChange={(e) => setFormData({ ...formData, total_tickets: e.target.value })}
            placeholder="e.g., 100"
            min="1"
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </div>
  )
}

export default CreateEvent
