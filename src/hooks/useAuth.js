import { useState, useEffect } from 'react'
import storage from '../storage/db'

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [user, setUser] = useState({
    id: '1',
    username: 'admin',
    role: 'admin',
    name: 'Администратор'
  })

  useEffect(() => {
    const authData = localStorage.getItem('nakta_auth')
    if (authData) {
      try {
        const parsed = JSON.parse(authData)
        setIsAuthenticated(parsed.isAuthenticated !== false)
        setUser(parsed.user || {
          id: '1',
          username: 'admin',
          role: 'admin',
          name: 'Администратор'
        })
      } catch (e) {
        // Автоматический вход без пароля
        setIsAuthenticated(true)
        setUser({
          id: '1',
          username: 'admin',
          role: 'admin',
          name: 'Администратор'
        })
      }
    } else {
      // Автоматический вход без пароля
      const defaultAuth = {
        isAuthenticated: true,
        user: {
          id: '1',
          username: 'admin',
          role: 'admin',
          name: 'Администратор'
        }
      }
      localStorage.setItem('nakta_auth', JSON.stringify(defaultAuth))
      setIsAuthenticated(true)
      setUser(defaultAuth.user)
    }
  }, [])

  const login = (username, password) => {
    const users = storage.getUsers()
    const user = users.find(u => u.username === username && u.password === password)
    
    if (user) {
      const authData = {
        isAuthenticated: true,
        user: { ...user, password: undefined }
      }
      localStorage.setItem('nakta_auth', JSON.stringify(authData))
      setIsAuthenticated(true)
      setUser(authData.user)
      return true
    }
    
    return false
  }

  const logout = () => {
    localStorage.removeItem('nakta_auth')
    setIsAuthenticated(false)
    setUser(null)
  }

  return { isAuthenticated, user, login, logout }
}

