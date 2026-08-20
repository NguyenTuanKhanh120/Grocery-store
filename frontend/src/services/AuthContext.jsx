import { createContext, useContext, useMemo, useState } from 'react'
import api from '../api/api'

const AuthContext = createContext(null)

const readStoredSession = () => {
  const stored = JSON.parse(localStorage.getItem('grocery_auth') || 'null')
  if (stored?.demo || stored?.token === 'demo-token') {
    localStorage.removeItem('grocery_auth')
    return null
  }
  return stored
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const saveSession = (data) => {
    const next = { token: data.token, user: data.user }
    localStorage.setItem('grocery_auth', JSON.stringify(next))
    setSession(next)
  }

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    saveSession(data)
  }

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form)
    saveSession(data)
  }

  const logout = () => {
    localStorage.removeItem('grocery_auth')
    setSession(null)
  }

  const value = useMemo(() => ({ session, user: session?.user, login, register, logout }), [session])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
