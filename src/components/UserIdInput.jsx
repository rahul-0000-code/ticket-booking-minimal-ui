function UserIdInput({ userId, setUserId }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <label style={{ fontSize: '14px', fontWeight: '600', color: '#2d2d2d' }}>
        User ID:
      </label>
      <input
        type="text"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="Enter your ID (e.g., rahul)"
        className="input"
        style={{ width: '220px' }}
      />
    </div>
  )
}

export default UserIdInput
