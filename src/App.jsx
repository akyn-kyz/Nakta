import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import storage from './storage/db'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Warehouse from './pages/Warehouse'
import CashRegister from './pages/CashRegister'
import Sales from './pages/Sales'
import Finances from './pages/Finances'
import Analytics from './pages/Analytics'
import Admin from './pages/Admin'

function App() {
  useEffect(() => {
    // Initialize default data
    storage.init()
    
    // Автоматический вход без пароля
    const authData = localStorage.getItem('nakta_auth')
    if (!authData) {
      localStorage.setItem('nakta_auth', JSON.stringify({
        isAuthenticated: true,
        user: {
          id: '1',
          username: 'admin',
          role: 'admin',
          name: 'Администратор'
        }
      }))
    }
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
          <Route path="warehouse" element={<Warehouse />} />
          <Route path="cash-register" element={<CashRegister />} />
          <Route path="sales" element={<Sales />} />
          <Route path="finances" element={<Finances />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="admin" element={<Admin />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

