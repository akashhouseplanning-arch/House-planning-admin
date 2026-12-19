import { useEffect, useState } from 'react'
import { isAdminPushConfigured, registerAdminPush } from '../services/push'

export default function PushPermissionPrompt() {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!isAdminPushConfigured || !('Notification' in window)) return
    if (Notification.permission === 'default') setVisible(true)
    if (Notification.permission === 'granted') registerAdminPush().catch(() => {})
  }, [])

  if (!visible) return null

  const enable = async () => {
    setBusy(true)
    try {
      if (await registerAdminPush()) setVisible(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="push-permission-card admin-push-card" role="dialog" aria-label="Enable admin notifications">
      <button className="push-dismiss" type="button" onClick={() => setVisible(false)} aria-label="Dismiss notifications prompt">×</button>
      <span className="push-icon">⌁</span>
      <div>
        <strong>Enable admin alerts</strong>
        <p>Get an instant browser notification when a new enquiry arrives.</p>
        <button className="push-allow" type="button" onClick={enable} disabled={busy}>
          {busy ? 'Enabling...' : 'Allow admin alerts'}
        </button>
      </div>
    </aside>
  )
}
