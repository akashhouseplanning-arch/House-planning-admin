import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'

export default function Enquiries() {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/enquiries', { params: { search, status } })
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enquiries')
    } finally {
      setLoading(false)
    }
  }, [search, status])

  useEffect(() => {
    load()
  }, [load])

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await api.patch(`/enquiries/${id}`, { status: nextStatus })
      setItems((prev) => prev.map((item) => (item._id === id ? res.data.data : item)))
      if (selected?._id === id) setSelected(res.data.data)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return
    try {
      await api.delete(`/enquiries/${id}`)
      setItems((prev) => prev.filter((item) => item._id !== id))
      if (selected?._id === id) setSelected(null)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete enquiry')
    }
  }

  const getWhatsAppLink = (item) => {
    const cleanPhone = String(item.phone || '').replace(/\D/g, '')
    const text = encodeURIComponent(
      `Hello ${item.name}, thank you for contacting Akash House Planning regarding ${item.service || 'your house project'}.`,
    )
    return `https://wa.me/${cleanPhone}?text=${text}`
  }

  return (
    <div>
      <div className="page-header">
        <h2>Customer Enquiries</h2>
      </div>

      <div className="card">
        <div className="filters-bar">
          <input
            type="text"
            placeholder="Search name, phone, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: 240, flex: 1 }}
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {loading ? (
          <p>Loading enquiries...</p>
        ) : items.length === 0 ? (
          <p>No enquiries found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Service / Plot</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div style={{ fontSize: 12, color: '#5d6b82' }}>{item.source}</div>
                    </td>
                    <td>{item.phone}</td>
                    <td>
                      <div>{item.service || '—'}</div>
                      <div style={{ fontSize: 12, color: '#5d6b82' }}>{item.plotSize || ''}</div>
                    </td>
                    <td>
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        className={`badge badge-${item.status.toLowerCase()}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelected(item)}
                        >
                          View
                        </button>
                        <a
                          href={getWhatsAppLink(item)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Enquiry Details</h3>
            <p><strong>Name:</strong> {selected.name}</p>
            <p><strong>Phone:</strong> {selected.phone}</p>
            <p><strong>Service:</strong> {selected.service || '—'}</p>
            <p><strong>Plot Size:</strong> {selected.plotSize || '—'}</p>
            <p><strong>Source:</strong> {selected.source}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Message:</strong> {selected.message || '—'}</p>
            <div className="actions-row" style={{ marginTop: 18 }}>
              <a
                href={getWhatsAppLink(selected)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp"
              >
                Open on WhatsApp
              </a>
              <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
