import { useEffect, useState } from 'react'
import api, { getAssetUrl } from '../services/api'

const emptyForm = { name: '', type: '', meta: '', cls: 'project-a', description: '', order: 0 }

export default function Projects() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/projects')
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects')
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
      const data = new FormData()
      Object.entries(form).forEach(([k, v]) => data.append(k, v))
      if (imageFile) data.append('image', imageFile)

      if (editingId) {
        await api.put(`/projects/${editingId}`, data)
      } else {
        await api.post('/projects', data)
      }
      setForm(emptyForm)
      setImageFile(null)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save project')
    }
  }

  const handleEdit = (item) => {
    setEditingId(item._id)
    setForm({
      name: item.name,
      type: item.type,
      meta: item.meta,
      cls: item.cls || 'project-a',
      description: item.description || '',
      order: item.order || 0,
    })
    setImageFile(null)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return
    await api.delete(`/projects/${id}`)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h2>Projects</h2>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit Project' : 'Add Project'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <div className="form-grid">
          <div className="field">
            <label>Project Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Type (e.g. RESIDENTIAL | 3D ELEVATION)</label>
            <input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
          </div>
          <div className="field">
            <label>Meta (e.g. 2,400 SQ.FT.)</label>
            <input value={form.meta} onChange={(e) => setForm({ ...form, meta: e.target.value })} required />
          </div>
          <div className="field">
            <label>Card Class</label>
            <select value={form.cls} onChange={(e) => setForm({ ...form, cls: e.target.value })}>
              <option value="project-a">project-a</option>
              <option value="project-b">project-b</option>
              <option value="project-c">project-c</option>
            </select>
          </div>
          <div className="field">
            <label>Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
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
        <div className="actions-row">
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Project' : 'Add Project'}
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
          <p>Loading projects...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Area</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item.image ? (
                        <img src={getAssetUrl(item.image)} alt={item.name} className="thumb" />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.type}</td>
                    <td>{item.meta}</td>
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
