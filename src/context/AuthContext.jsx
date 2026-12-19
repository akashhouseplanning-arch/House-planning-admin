import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('ahp_admin_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ahp_admin_token')
    if (!token) {
      setLoading(false)
      return
    }

    api
      .get('/auth/me')
      .then((res) => {
        const user = res.data?.data?.admin || null
        setAdmin(user)
        if (user) localStorage.setItem('ahp_admin_user', JSON.stringify(user))
      })
      .catch(() => {
        localStorage.removeItem('ahp_admin_token')
        localStorage.removeItem('ahp_admin_user')
        setAdmin(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token, admin: user } = res.data.data
    localStorage.setItem('ahp_admin_token', token)
    localStorage.setItem('ahp_admin_user', JSON.stringify(user))
    setAdmin(user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('ahp_admin_token')
    localStorage.removeItem('ahp_admin_user')
    setAdmin(null)
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
