import { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = {
  eyebrow: 'SITE INFORMATION',
  heading: 'Clear terms for a clear process.',
  privacyTitle: 'Privacy policy',
  privacyText: '',
  termsTitle: 'Terms of use',
  termsText: '',
  disclaimerTitle: 'Design disclaimer',
  disclaimerText: '',
}

export default function Content() {
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    api
      .get('/content/legal')
      .then((res) => setForm({ ...emptyForm, ...(res.data.data || {}) }))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load website content'))
      .finally(() => setLoading(false))
  }, [])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await api.put('/content/legal', form)
      setSuccess('Content updated. Changes are now live on the website.')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update website content')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Loading website content...</p>

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Website Content</h2>
          <p className="page-helper">Update privacy, terms and disclaimer text shown in the public website footer.</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{success}</div>}

        <div className="form-grid">
          <div className="field">
            <label>Section eyebrow</label>
            <input value={form.eyebrow} onChange={(event) => update('eyebrow', event.target.value)} required />
          </div>
          <div className="field">
            <label>Section heading</label>
            <input value={form.heading} onChange={(event) => update('heading', event.target.value)} required />
          </div>
        </div>

        <div className="content-edit-grid">
          <section className="content-edit-block">
            <h3>Privacy policy</h3>
            <div className="field">
              <label>Card title</label>
              <input value={form.privacyTitle} onChange={(event) => update('privacyTitle', event.target.value)} required />
            </div>
            <div className="field">
              <label>Privacy content</label>
              <textarea rows={6} value={form.privacyText} onChange={(event) => update('privacyText', event.target.value)} required />
            </div>
          </section>

          <section className="content-edit-block">
            <h3>Terms of use</h3>
            <div className="field">
              <label>Card title</label>
              <input value={form.termsTitle} onChange={(event) => update('termsTitle', event.target.value)} required />
            </div>
            <div className="field">
              <label>Terms content</label>
              <textarea rows={6} value={form.termsText} onChange={(event) => update('termsText', event.target.value)} required />
            </div>
          </section>

          <section className="content-edit-block">
            <h3>Design disclaimer</h3>
            <div className="field">
              <label>Card title</label>
              <input value={form.disclaimerTitle} onChange={(event) => update('disclaimerTitle', event.target.value)} required />
            </div>
            <div className="field">
              <label>Disclaimer content</label>
              <textarea rows={6} value={form.disclaimerText} onChange={(event) => update('disclaimerText', event.target.value)} required />
            </div>
          </section>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Publishing...' : 'Save & Publish Content'}
        </button>
      </form>
    </div>
  )
}
