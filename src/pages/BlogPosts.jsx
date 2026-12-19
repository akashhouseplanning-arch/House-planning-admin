import { useEffect, useState } from 'react'
import api, { getAssetUrl } from '../services/api'

const emptyForm = { number: '', category: '', title: '', excerpt: '', readTime: '', order: 0 }

export default function BlogPosts() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/blog-posts')
      setItems(res.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blog posts')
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
        await api.put(`/blog-posts/${editingId}`, data)
      } else {
        await api.post('/blog-posts', data)
      }
      setForm(emptyForm)
      setImageFile(null)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save blog post')
    }
  }

  const handleEdit = (item) => {
    setEditingId(item._id)
    setForm({
      number: item.number,
      category: item.category,
      title: item.title,
      excerpt: item.excerpt,
      readTime: item.readTime,
      order: item.order || 0,
    })
    setImageFile(null)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return
    await api.delete(`/blog-posts/${id}`)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h2>Blog / Insights</h2>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit Post' : 'Add Post'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <div className="form-grid">
          <div className="field">
            <label>Number (e.g. 01)</label>
            <input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} required />
          </div>
          <div className="field">
            <label>Category</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          </div>
          <div className="field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="field">
            <label>Read Time (e.g. 4 min read)</label>
            <input value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} required />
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
        <div className="field">
          <label>Excerpt</label>
          <textarea
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            required
          />
        </div>
        <div className="actions-row">
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Post' : 'Add Post'}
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
          <p>Loading blog posts...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item.image ? (
                        <img src={getAssetUrl(item.image)} alt={item.title} className="thumb" />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{item.number}</td>
                    <td>
                      <strong>{item.title}</strong>
                      <div style={{ fontSize: 12, color: '#5d6b82' }}>{item.readTime}</div>
                    </td>
                    <td>{item.category}</td>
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
