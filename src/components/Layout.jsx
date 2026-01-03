import { Outlet, Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'
import { useAuth } from '../hooks/useAuth'
import { t } from '../utils/i18n'
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  Warehouse, 
  ShoppingCart, 
  Receipt, 
  DollarSign, 
  BarChart3, 
  Settings,
  Bell,
  LogOut
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { notificationService } from '../services/notificationService'

export default function Layout() {
  const location = useLocation()
  const { language, changeLanguage } = useLanguage()
  const { user, logout } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const updateNotifications = () => {
      const unread = notificationService.getUnread()
      setUnreadCount(unread.length)
    }
    updateNotifications()
    const interval = setInterval(updateNotifications, 5000)
    return () => clearInterval(interval)
  }, [])

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'dashboard' },
    { path: '/products', icon: Package, label: 'products' },
    { path: '/categories', icon: FolderTree, label: 'categories' },
    { path: '/warehouse', icon: Warehouse, label: 'warehouse' },
    { path: '/cash-register', icon: ShoppingCart, label: 'cashRegister' },
    { path: '/sales', icon: Receipt, label: 'sales' },
    { path: '/finances', icon: DollarSign, label: 'finances' },
    { path: '/analytics', icon: BarChart3, label: 'analytics' },
    { path: '/admin', icon: Settings, label: 'admin' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-bold text-primary-600">NAKTA</h1>
            <p className="text-sm text-gray-500">Supermarket</p>
          </div>
          
          <nav className="p-2">
            {menuItems.map(item => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{t(item.label, language)}</span>
                </Link>
              )
            })}
          </nav>

          <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => changeLanguage(language === 'ru' ? 'kg' : 'ru')}
                className="px-3 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200"
              >
                {language === 'ru' ? 'КГ' : 'РУ'}
              </button>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-2">{user?.name || 'Пользователь'}</div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
            >
              <LogOut className="w-4 h-4" />
              {t('logout', language)}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

