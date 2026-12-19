import { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = { num: '', title: '', text: '', tag: '', order: 0 }

export default function Services() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/services')
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, form)
      } else {
        await api.post('/services', form)
      }
      setForm(emptyForm)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service')
    }
  }

  const handleEdit = (item) => {
    setEditingId(item._id)
    setForm({
      num: item.num,
      title: item.title,
      text: item.text,
      tag: item.tag,
      order: item.order || 0,
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return
    await api.delete(`/services/${id}`)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h2>Services</h2>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit Service' : 'Add Service'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <div className="form-grid">
          <div className="field">
            <label>Number (e.g. 01)</label>
            <input value={form.num} onChange={(e) => setForm({ ...form, num: e.target.value })} required />
          </div>
          <div className="field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="field">
            <label>Tag</label>
            <input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} required />
          </div>
          <div className="field">
            <label>Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            />
          </div>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea
            rows={2}
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            required
          />
        </div>
        <div className="actions-row">
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Service' : 'Add Service'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingId(null)
                setForm(emptyForm)
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card">
        {loading ? (
          <p>Loading services...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Tag</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.num}</td>
                    <td>
                      <strong>{item.title}</strong>
                      <div style={{ fontSize: 12, color: '#5d6b82' }}>{item.text}</div>
                    </td>
                    <td>{item.tag}</td>
                    <td>
                      <div className="actions-row">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)}>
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
    </div>
  )
}
