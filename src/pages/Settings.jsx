import { useEffect, useState } from 'react'
import api from '../services/api'

export default function Settings() {
  const [form, setForm] = useState({
    whatsappPhone: '',
    defaultWhatsappMessage: '',
    email: '',
    address: '',
    capabilitiesText: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const s = res.data.data || {}
        setForm({
          whatsappPhone: s.whatsappPhone || '',
          defaultWhatsappMessage: s.defaultWhatsappMessage || '',
          email: s.email || '',
          address: s.address || '',
          capabilitiesText: Array.isArray(s.capabilities) ? s.capabilities.join(', ') : '',
        })
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load settings'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const capabilities = form.capabilitiesText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)

      await api.put('/settings', {
        whatsappPhone: form.whatsappPhone,
        defaultWhatsappMessage: form.defaultWhatsappMessage,
        email: form.email,
        address: form.address,
        capabilities,
      })
      setSuccess('Settings saved successfully')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Loading settings...</p>

  return (
    <div>
      <div className="page-header">
        <h2>Site Settings</h2>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{success}</div>}

        <div className="form-grid">
          <div className="field">
            <label>WhatsApp Number (with country code)</label>
            <input
              value={form.whatsappPhone}
              onChange={(e) => setForm({ ...form, whatsappPhone: e.target.value })}
              placeholder="919171780508"
              required
            />
          </div>
          <div className="field">
            <label>Contact Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="akash@example.com"
            />
          </div>
        </div>

        <div className="field">
          <label>Default WhatsApp Message</label>
          <input
            value={form.defaultWhatsappMessage}
            onChange={(e) => setForm({ ...form, defaultWhatsappMessage: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>Office Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Capabilities (comma-separated)</label>
          <input
            value={form.capabilitiesText}
            onChange={(e) => setForm({ ...form, capabilitiesText: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
