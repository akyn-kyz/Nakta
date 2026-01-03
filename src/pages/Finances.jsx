import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { financeService } from '../services/financeService'
import { DollarSign, TrendingUp, TrendingDown, ArrowUp, ArrowDown } from 'lucide-react'

export default function Finances() {
  const { language } = useLanguage()
  const [finances, setFinances] = useState(null)
  const [dailyStats, setDailyStats] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const financesData = financeService.calculateFinances()
    setFinances(financesData)

    // Load last 7 days stats
    const stats = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      stats.push(financeService.getDailyStats(date))
    }
    setDailyStats(stats)
  }

  if (!finances) {
    return <div className="text-center py-12">Загрузка...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{t('finances', language)}</h1>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <FinanceCard
          title={t('revenue', language)}
          value={finances.revenue}
          icon={DollarSign}
          color="green"
          suffix=" сом"
        />
        <FinanceCard
          title={t('purchases', language)}
          value={finances.purchases}
          icon={TrendingDown}
          color="red"
          suffix=" сом"
        />
        <FinanceCard
          title={t('profit', language)}
          value={finances.profit}
          icon={TrendingUp}
          color={finances.profit >= 0 ? 'blue' : 'red'}
          suffix=" сом"
        />
        <FinanceCard
          title={t('losses', language)}
          value={finances.losses}
          icon={TrendingDown}
          color="orange"
          suffix=" сом"
        />
        <FinanceCard
          title={t('margin', language)}
          value={finances.margin}
          icon={ArrowUp}
          color="purple"
          suffix="%"
        />
        <FinanceCard
          title={t('netProfit', language)}
          value={finances.netProfit}
          icon={TrendingUp}
          color={finances.netProfit >= 0 ? 'green' : 'red'}
          suffix=" сом"
        />
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ru' ? 'Детальный расчёт' : 'Деталдуу эсептөө'}
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-green-50 rounded">
            <span className="font-medium">{t('revenue', language)}</span>
            <span className="text-xl font-bold text-green-600">
              +{finances.revenue.toLocaleString()} сом
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-red-50 rounded">
            <span className="font-medium">{t('purchases', language)}</span>
            <span className="text-xl font-bold text-red-600">
              -{finances.purchases.toLocaleString()} сом
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
            <span className="font-medium">{t('profit', language)}</span>
            <span className={`text-xl font-bold ${finances.profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {finances.profit >= 0 ? '+' : ''}{finances.profit.toLocaleString()} сом
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
            <span className="font-medium">{t('losses', language)}</span>
            <span className="text-xl font-bold text-orange-600">
              -{finances.losses.toLocaleString()} сом
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-purple-50 rounded border-2 border-purple-200">
            <span className="font-medium text-lg">{t('netProfit', language)}</span>
            <span className={`text-2xl font-bold ${finances.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {finances.netProfit >= 0 ? '+' : ''}{finances.netProfit.toLocaleString()} сом
            </span>
          </div>
        </div>
      </div>

      {/* Daily Stats */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          {language === 'ru' ? 'Статистика за последние 7 дней' : 'Акыркы 7 күндүн статистикасы'}
        </h2>
        <div className="space-y-2">
          {dailyStats.map((stat, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <div className="font-medium">
                  {new Date(stat.date).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-500">
                  {stat.salesCount} {language === 'ru' ? 'продаж' : 'сатуу'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary-600">
                  {stat.revenue.toLocaleString()} сом
                </div>
                <div className="text-sm text-gray-500">
                  {stat.averageCheck.toFixed(2)} {language === 'ru' ? 'средний чек' : 'орточо чек'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FinanceCard({ title, value, icon: Icon, color, suffix = '' }) {
  const colorClasses = {
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
    orange: 'bg-orange-50 text-orange-700',
    purple: 'bg-purple-50 text-purple-700',
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="text-sm text-gray-600 mb-1">{title}</div>
      <div className="text-2xl font-bold">
        {typeof value === 'number' ? value.toLocaleString() : value}{suffix}
      </div>
    </div>
  )
}

