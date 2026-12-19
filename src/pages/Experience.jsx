import { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = { period: '', title: '', description: '', order: 0 }

export default function Experience() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/experience')
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load experience')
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
        await api.put(`/experience/${editingId}`, form)
      } else {
        await api.post('/experience', form)
      }
      setForm(emptyForm)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save experience')
    }
  }

  const handleEdit = (item) => {
    setEditingId(item._id)
    setForm({
      period: item.period,
      title: item.title,
      description: item.description,
      order: item.order || 0,
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience step?')) return
    await api.delete(`/experience/${id}`)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h2>Experience</h2>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit Experience' : 'Add Experience'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <div className="form-grid">
          <div className="field">
            <label>Period (e.g. 2024-NOW)</label>
            <input value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required />
          </div>
          <div className="field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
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
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>
        <div className="actions-row">
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update' : 'Add'}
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
          <p>Loading experience...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Title</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.period}</td>
                    <td>
                      <strong>{item.title}</strong>
                      <div style={{ fontSize: 12, color: '#5d6b82' }}>{item.description}</div>
                    </td>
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
