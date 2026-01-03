import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { saleService } from '../services/saleService'
import { productService } from '../services/productService'
import { financeService } from '../services/financeService'
import { BarChart3, TrendingUp, Package } from 'lucide-react'

export default function Analytics() {
  const { language } = useLanguage()
  const [topProducts, setTopProducts] = useState([])
  const [monthlyStats, setMonthlyStats] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadData()
  }, [selectedMonth, selectedYear])

  const loadData = () => {
    // Top products
    const sales = saleService.getAll()
    const productSales = {}
    
    sales.forEach(sale => {
      sale.items?.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            productId: item.productId,
            quantity: 0,
            revenue: 0
          }
        }
        productSales[item.productId].quantity += (item.quantity || 0) + (item.weight || 0)
        productSales[item.productId].revenue += item.price || 0
      })
    })

    const products = productService.getAll()
    const topProductsList = Object.values(productSales)
      .map(ps => {
        const product = products.find(p => p.id === ps.productId)
        return {
          ...ps,
          product,
          name: product ? (language === 'ru' ? product.name : product.nameKg) : '-'
        }
      })
      .filter(p => p.product)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)

    setTopProducts(topProductsList)

    // Monthly stats
    const months = []
    for (let i = 0; i < 12; i++) {
      const month = i + 1
      const stats = financeService.getMonthlyStats(selectedYear, month)
      months.push(stats)
    }
    setMonthlyStats(months)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{t('analytics', language)}</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {language === 'ru' ? 'Год' : 'Жыл'}
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg"
            >
              {[2023, 2024, 2025].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {language === 'ru' ? 'Месяц' : 'Ай'}
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(month => (
                <option key={month} value={month}>
                  {new Date(selectedYear, month - 1).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'ky-KG', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold">
            {language === 'ru' ? 'Топ товаров по выручке' : 'Киреше боюнча топ товарлар'}
          </h2>
        </div>
        <div className="space-y-3">
          {topProducts.map((item, idx) => (
            <div key={item.productId} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-600">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-sm text-gray-500">
                    {item.quantity.toFixed(2)} {item.product?.type === 'weight' ? 'кг' : 'шт'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary-600">
                  {item.revenue.toLocaleString()} сом
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold">
            {language === 'ru' ? 'Выручка по месяцам' : 'Айлар боюнча киреше'}
          </h2>
        </div>
        <div className="space-y-2">
          {monthlyStats.map((stat, idx) => {
            const monthName = new Date(stat.year, stat.month - 1).toLocaleDateString(
              language === 'ru' ? 'ru-RU' : 'ky-KG',
              { month: 'long' }
            )
            const maxRevenue = Math.max(...monthlyStats.map(s => s.revenue))
            const percentage = maxRevenue > 0 ? (stat.revenue / maxRevenue) * 100 : 0

            return (
              <div key={idx} className="p-3 border rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">{monthName}</span>
                  <span className="text-lg font-bold text-primary-600">
                    {stat.revenue.toLocaleString()} сом
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-primary-600 h-4 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  {stat.salesCount} {language === 'ru' ? 'продаж' : 'сатуу'} | {stat.averageCheck.toFixed(2)} {language === 'ru' ? 'средний чек' : 'орточо чек'}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

