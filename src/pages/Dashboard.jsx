import { useEffect, useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { financeService } from '../services/financeService'
import { saleService } from '../services/saleService'
import { warehouseService } from '../services/warehouseService'
import { notificationService } from '../services/notificationService'
import { DollarSign, TrendingUp, TrendingDown, Package, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { language } = useLanguage()
  const [finances, setFinances] = useState(null)
  const [todaySales, setTodaySales] = useState(0)
  const [lowStockCount, setLowStockCount] = useState(0)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const loadData = () => {
      const financesData = financeService.calculateFinances()
      setFinances(financesData)

      const today = new Date()
      const todaySalesData = saleService.getByDate(today)
      const todayRevenue = todaySalesData.reduce((sum, s) => sum + (s.totalAmount || 0), 0)
      setTodaySales(todayRevenue)

      const lowStock = warehouseService.getLowStock()
      setLowStockCount(lowStock.length)

      const unread = notificationService.getUnread().slice(0, 5)
      setNotifications(unread)
    }

    loadData()
    const interval = setInterval(loadData, 30000)
    return () => clearInterval(interval)
  }, [])

  if (!finances) {
    return <div className="text-center py-12">Загрузка...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{t('dashboard', language)}</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title={t('revenue', language)}
          value={finances.revenue.toLocaleString()}
          icon={DollarSign}
          color="green"
          suffix=" сом"
        />
        <StatCard
          title={t('profit', language)}
          value={finances.netProfit.toLocaleString()}
          icon={TrendingUp}
          color={finances.netProfit >= 0 ? 'green' : 'red'}
          suffix=" сом"
        />
        <StatCard
          title={language === 'ru' ? 'Продажи сегодня' : 'Бүгүнкү сатуулар'}
          value={todaySales.toLocaleString()}
          icon={DollarSign}
          color="blue"
          suffix=" сом"
        />
        <StatCard
          title={language === 'ru' ? 'Низкий остаток' : 'Төмөн калдык'}
          value={lowStockCount}
          icon={AlertTriangle}
          color="orange"
          suffix={language === 'ru' ? ' товаров' : ' товар'}
        />
      </div>

      {/* Financial Overview */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ru' ? 'Финансовый обзор' : 'Каржылык көрүнүш'}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-600">{t('revenue', language)}</div>
            <div className="text-2xl font-bold text-green-600">
              {finances.revenue.toLocaleString()} сом
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t('purchases', language)}</div>
            <div className="text-2xl font-bold text-red-600">
              {finances.purchases.toLocaleString()} сом
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t('margin', language)}</div>
            <div className="text-2xl font-bold text-blue-600">
              {finances.margin.toFixed(2)}%
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t('losses', language)}</div>
            <div className="text-2xl font-bold text-orange-600">
              {finances.losses.toLocaleString()} сом
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t('profit', language)}</div>
            <div className="text-2xl font-bold text-purple-600">
              {finances.profit.toLocaleString()} сом
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t('netProfit', language)}</div>
            <div className="text-2xl font-bold text-indigo-600">
              {finances.netProfit.toLocaleString()} сом
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            {language === 'ru' ? 'Уведомления' : 'Эскертүүлөр'}
          </h2>
          <div className="space-y-2">
            {notifications.map(notif => (
              <div
                key={notif.id}
                className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
              >
                <div className="text-sm">{notif.message}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(notif.date).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/cash-register"
          className="bg-primary-600 text-white p-6 rounded-lg shadow hover:bg-primary-700 transition-colors text-center font-medium"
        >
          {language === 'ru' ? 'Открыть кассу' : 'Кассаны ачуу'}
        </Link>
        <Link
          to="/warehouse"
          className="bg-green-600 text-white p-6 rounded-lg shadow hover:bg-green-700 transition-colors text-center font-medium"
        >
          {language === 'ru' ? 'Приёмка товара' : 'Товар кабыл алуу'}
        </Link>
        <Link
          to="/products"
          className="bg-blue-600 text-white p-6 rounded-lg shadow hover:bg-blue-700 transition-colors text-center font-medium"
        >
          {language === 'ru' ? 'Управление товарами' : 'Товарларды башкаруу'}
        </Link>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color, suffix = '' }) {
  const colorClasses = {
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
    orange: 'bg-orange-50 text-orange-700',
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-600 mb-1">{title}</div>
          <div className="text-2xl font-bold">{value}{suffix}</div>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

