import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { saleService } from '../services/saleService'
import { productService } from '../services/productService'
import { Receipt, Search, Calendar } from 'lucide-react'

export default function Sales() {
  const { language } = useLanguage()
  const [sales, setSales] = useState([])
  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    let salesData = saleService.getAll()
    
    if (dateFilter) {
      salesData = saleService.getByDate(new Date(dateFilter))
    }
    
    setSales(salesData.reverse())
    setProducts(productService.getAll())
  }

  useEffect(() => {
    loadData()
  }, [dateFilter])

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? (language === 'ru' ? product.name : product.nameKg) : '-'
  }

  const filteredSales = sales.filter(sale => {
    if (!searchTerm) return true
    const search = searchTerm.toLowerCase()
    return (
      sale.receiptNumber?.toLowerCase().includes(search) ||
      sale.cashier?.toLowerCase().includes(search)
    )
  })

  const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.totalAmount || 0), 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('sales', language)}</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('search', language)}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div className="mt-4 text-lg font-semibold">
          {language === 'ru' ? 'Всего продаж:' : 'Баары сатуулар:'} {filteredSales.length} | {language === 'ru' ? 'Выручка:' : 'Киреше:'} {totalRevenue.toLocaleString()} сом
        </div>
      </div>

      {/* Sales List */}
      <div className="space-y-4">
        {filteredSales.map(sale => (
          <div key={sale.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Receipt className="w-5 h-5 text-primary-600" />
                  <span className="font-bold text-lg">{sale.receiptNumber}</span>
                </div>
                <div className="text-sm text-gray-600">
                  {new Date(sale.date).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">
                  {language === 'ru' ? 'Кассир:' : 'Кассир:'} {sale.cashier}
                </div>
                <div className="text-sm text-gray-600">
                  {sale.paymentMethod === 'cash' ? t('cash', language) : t('card', language)}
                </div>
              </div>
              <div className="text-2xl font-bold text-primary-600">
                {sale.totalAmount.toFixed(2)} сом
              </div>
            </div>
            
            <div className="border-t pt-4">
              <div className="space-y-2">
                {sale.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>
                      {getProductName(item.productId)} 
                      {item.quantity > 0 && ` x ${item.quantity}`}
                      {item.weight > 0 && ` x ${item.weight} кг`}
                    </span>
                    <span className="font-semibold">{item.price.toFixed(2)} сом</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSales.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          {language === 'ru' ? 'Нет продаж' : 'Сатуулар жок'}
        </div>
      )}
    </div>
  )
}

