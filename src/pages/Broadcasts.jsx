import { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = { title: '', message: '', audience: 'all', recipient: '', channel: 'website' }

export default function Broadcasts() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/broadcasts')
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load broadcasts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSending(true)
    setError('')
    setSuccess('')
    try {
      const res = await api.post('/broadcasts', form)
      if (form.channel === 'push') {
        await api.post('/push/send', {
          audience: form.audience,
          recipient: form.recipient,
          title: form.title,
          body: form.message,
          link: window.location.origin,
        })
      }
      setSuccess(res.data.message || 'Broadcast queued successfully')
      setForm(emptyForm)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to queue broadcast')
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this broadcast?')) return
    try {
      await api.delete(`/broadcasts/${id}`)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete broadcast')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Broadcasts</h2>
          <p className="page-helper">Prepare a message for everyone or queue it for one specific user.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{success}</div>}
        <div className="form-grid">
          <div className="field">
            <label>Broadcast title</label>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          </div>
          <div className="field">
            <label>Channel</label>
            <select value={form.channel} onChange={(event) => setForm({ ...form, channel: event.target.value })}>
              <option value="website">Website announcement</option>
              <option value="push">Web push notification</option>
              <option value="whatsapp">WhatsApp queue</option>
              <option value="email">Email queue</option>
            </select>
          </div>
          <div className="field">
            <label>Audience</label>
            <select value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value, recipient: '' })}>
              <option value="all">All users</option>
              <option value="user">Specific user</option>
            </select>
          </div>
          {form.audience === 'user' && (
            <div className="field">
              <label>Recipient email or phone</label>
              <input value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} required />
            </div>
          )}
        </div>
        <div className="field">
          <label>Message</label>
          <textarea rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
        </div>
        <button type="submit" className="btn btn-primary" disabled={sending}>
          {sending ? 'Queueing...' : 'Send Broadcast'}
        </button>
      </form>

      <div className="card">
        <div className="section-card-heading">
          <h3>Broadcast history</h3>
          <span>Queued messages</span>
        </div>
        {loading ? (
          <p>Loading broadcasts...</p>
        ) : items.length === 0 ? (
          <p>No broadcasts yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Title</th><th>Audience</th><th>Channel</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td><strong>{item.title}</strong><div className="table-subtext">{item.message}</div></td>
                    <td>{item.audience === 'all' ? 'All users' : item.recipient}</td>
                    <td>{item.channel}</td>
                    <td><span className="status-pill">{item.status}</span></td>
                    <td><button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
