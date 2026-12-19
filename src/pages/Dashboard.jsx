import { useEffect, useState } from 'react'
import api from '../services/api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading dashboard...</p>
  if (error) return <div className="alert-error">{error}</div>

  const status = stats?.enquiryStatus || { new: stats?.newEnquiries || 0, contacted: 0, closed: 0 }
  const statusTotal = status.new + status.contacted + status.closed
  const metrics = [
    { label: 'Enquiries', value: stats?.totalEnquiries ?? 0, tone: 'gold' },
    { label: 'Projects', value: stats?.totalProjects ?? 0, tone: 'blue' },
    { label: 'Services', value: stats?.totalServices ?? 0, tone: 'teal' },
    { label: 'Blog posts', value: stats?.totalBlogPosts ?? 0, tone: 'slate' },
  ]
  const maxMetric = Math.max(...metrics.map((metric) => metric.value), 1)

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Enquiries</span>
          <strong>{stats?.totalEnquiries ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>New Enquiries</span>
          <strong>{stats?.newEnquiries ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>Total Projects</span>
          <strong>{stats?.totalProjects ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>Services</span>
          <strong>{stats?.totalServices ?? 0}</strong>
        </div>
        <div className="stat-card">
          <span>Blog Posts</span>
          <strong>{stats?.totalBlogPosts ?? 0}</strong>
        </div>
      </div>

      <div className="dashboard-visuals">
        <section className="dashboard-chart-card">
          <div className="dashboard-card-heading">
            <div>
              <span className="dashboard-kicker">ENQUIRY PIPELINE</span>
              <h3>Lead status overview</h3>
            </div>
            <span className="chart-total">{statusTotal} total</span>
          </div>
          <div className="donut-layout">
            <div
              className="status-donut"
              style={{
                background: statusTotal
                  ? `conic-gradient(#d4a853 0deg ${(status.new / statusTotal) * 360}deg, #2b6b9b ${(status.new / statusTotal) * 360}deg ${((status.new + status.contacted) / statusTotal) * 360}deg, #6d7b88 ${((status.new + status.contacted) / statusTotal) * 360}deg 360deg)`
                  : '#dce3ee',
              }}
            >
              <div><strong>{statusTotal}</strong><span>enquiries</span></div>
            </div>
            <div className="chart-legend">
              <span><i className="legend-dot gold" />New <b>{status.new}</b></span>
              <span><i className="legend-dot blue" />Contacted <b>{status.contacted}</b></span>
              <span><i className="legend-dot slate" />Closed <b>{status.closed}</b></span>
            </div>
          </div>
        </section>

        <section className="dashboard-chart-card">
          <div className="dashboard-card-heading">
            <div>
              <span className="dashboard-kicker">CONTENT SNAPSHOT</span>
              <h3>What is live right now</h3>
            </div>
            <span className="chart-total">{metrics.reduce((sum, metric) => sum + metric.value, 0)} items</span>
          </div>
          <div className="bar-chart">
            {metrics.map((metric) => (
              <div className="bar-column" key={metric.label}>
                <div className={`bar-value ${metric.tone}`} style={{ height: `${Math.max((metric.value / maxMetric) * 100, 8)}%` }}>
                  <strong>{metric.value}</strong>
                </div>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="dashboard-note-card">
        <div>
          <span className="dashboard-kicker">ADMIN WORKSPACE</span>
          <h3>Keep your project story up to date.</h3>
          <p>Use Website Content for legal text, Broadcasts for announcements, and Projects or Blog for public-facing updates.</p>
        </div>
        <div className="workspace-status"><span />Local data connected</div>
      </section>
    </div>
  )
}
