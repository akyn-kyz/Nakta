import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { warehouseService } from '../services/warehouseService'
import { productService } from '../services/productService'
import { purchaseService } from '../services/purchaseService'
import { returnService } from '../services/returnService'
import { writeOffService } from '../services/writeOffService'
import { inventoryService } from '../services/inventoryService'
import { Plus, Package, ArrowDown, ArrowUp, FileText, AlertTriangle } from 'lucide-react'

export default function Warehouse() {
  const { language } = useLanguage()
  const [warehouse, setWarehouse] = useState([])
  const [products, setProducts] = useState([])
  const [activeTab, setActiveTab] = useState('stock')
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('receipt')
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    supplier: '',
    purchasePrice: '',
    reason: '',
    actualQuantity: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setWarehouse(warehouseService.getAllStock())
    setProducts(productService.getActive())
  }

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? (language === 'ru' ? product.name : product.nameKg) : '-'
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    switch (modalType) {
      case 'receipt':
        purchaseService.create({
          productId: formData.productId,
          quantity: parseFloat(formData.quantity),
          supplier: formData.supplier,
          purchasePrice: parseFloat(formData.purchasePrice)
        })
        break
      case 'return':
        returnService.create({
          productId: formData.productId,
          quantity: parseFloat(formData.quantity),
          supplier: formData.supplier
        })
        break
      case 'writeoff':
        writeOffService.create({
          productId: formData.productId,
          quantity: parseFloat(formData.quantity),
          reason: formData.reason
        })
        break
      case 'inventory':
        inventoryService.create({
          productId: formData.productId,
          actualQuantity: parseFloat(formData.actualQuantity)
        })
        break
    }

    loadData()
    setShowModal(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      productId: '',
      quantity: '',
      supplier: '',
      purchasePrice: '',
      reason: '',
      actualQuantity: ''
    })
  }

  const openModal = (type) => {
    setModalType(type)
    resetForm()
    setShowModal(true)
  }

  const getStockInfo = (productId) => {
    return warehouse.find(w => w.productId === productId)
  }

  const lowStock = warehouse.filter(w => {
    const stock = getStockInfo(w.productId)
    return stock && stock.quantity <= stock.minQuantity
  })

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{t('warehouse', language)}</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('stock')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'stock'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600'
          }`}
        >
          {language === 'ru' ? 'Остатки' : 'Калдыктар'}
        </button>
        <button
          onClick={() => setActiveTab('receipts')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'receipts'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600'
          }`}
        >
          {language === 'ru' ? 'Приёмка' : 'Кабыл алуу'}
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'returns'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600'
          }`}
        >
          {language === 'ru' ? 'Возвраты' : 'Кайтаруулар'}
        </button>
        <button
          onClick={() => setActiveTab('writeoffs')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'writeoffs'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600'
          }`}
        >
          {language === 'ru' ? 'Списание' : 'Жокко чыгаруу'}
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'inventory'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600'
          }`}
        >
          {language === 'ru' ? 'Инвентаризация' : 'Инвентаризация'}
        </button>
      </div>

      {/* Actions */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <button
          onClick={() => openModal('receipt')}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
        >
          <ArrowDown className="w-5 h-5" />
          {language === 'ru' ? 'Приёмка' : 'Кабыл алуу'}
        </button>
        <button
          onClick={() => openModal('return')}
          className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 flex items-center gap-2"
        >
          <ArrowUp className="w-5 h-5" />
          {language === 'ru' ? 'Возврат поставщику' : 'Жеткирүүчүгө кайтаруу'}
        </button>
        <button
          onClick={() => openModal('writeoff')}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2"
        >
          <FileText className="w-5 h-5" />
          {language === 'ru' ? 'Списание' : 'Жокко чыгаруу'}
        </button>
        <button
          onClick={() => openModal('inventory')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Package className="w-5 h-5" />
          {language === 'ru' ? 'Инвентаризация' : 'Инвентаризация'}
        </button>
      </div>

      {/* Stock Tab */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {lowStock.length > 0 && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                <span className="font-medium">
                  {language === 'ru' 
                    ? `Низкий остаток: ${lowStock.length} товаров`
                    : `Төмөн калдык: ${lowStock.length} товар`
                  }
                </span>
              </div>
            </div>
          )}
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('name', language)}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('currentStock', language)}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('minStock', language)}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('stockHistory', language)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {warehouse.map(stock => {
                const product = products.find(p => p.id === stock.productId)
                if (!product) return null
                const isLow = stock.quantity <= stock.minQuantity
                return (
                  <tr key={stock.productId} className={isLow ? 'bg-yellow-50' : ''}>
                    <td className="px-6 py-4">
                      {language === 'ru' ? product.name : product.nameKg}
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      {stock.quantity} {product.type === 'weight' ? 'кг' : 'шт'}
                    </td>
                    <td className="px-6 py-4">{stock.minQuantity} {product.type === 'weight' ? 'кг' : 'шт'}</td>
                    <td className="px-6 py-4">
                      <details className="cursor-pointer">
                        <summary className="text-primary-600 hover:text-primary-700">
                          {language === 'ru' ? 'Показать историю' : 'Тарыхты көрсөтүү'}
                        </summary>
                        <div className="mt-2 max-h-40 overflow-y-auto">
                          {stock.history.slice(0, 10).map((h, idx) => (
                            <div key={idx} className="text-sm py-1">
                              {new Date(h.date).toLocaleString()} - {h.reason}: {h.difference > 0 ? '+' : ''}{h.difference}
                            </div>
                          ))}
                        </div>
                      </details>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Other tabs - show lists */}
      {activeTab === 'receipts' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{language === 'ru' ? 'История приёмки' : 'Кабыл алуу тарыхы'}</h2>
          <div className="space-y-2">
            {purchaseService.getAll().slice(0, 50).map(purchase => (
              <div key={purchase.id} className="border-b pb-2">
                <div className="flex justify-between">
                  <span>{getProductName(purchase.productId)}</span>
                  <span className="font-semibold">{purchase.quantity} шт</span>
                </div>
                <div className="text-sm text-gray-500">
                  {purchase.supplier} - {purchase.purchasePrice} сом - {new Date(purchase.date).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'returns' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{language === 'ru' ? 'История возвратов' : 'Кайтаруулар тарыхы'}</h2>
          <div className="space-y-2">
            {returnService.getAll().slice(0, 50).map(ret => (
              <div key={ret.id} className="border-b pb-2">
                <div className="flex justify-between">
                  <span>{getProductName(ret.productId)}</span>
                  <span className="font-semibold">{ret.quantity} шт</span>
                </div>
                <div className="text-sm text-gray-500">
                  {ret.supplier} - {new Date(ret.date).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'writeoffs' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{language === 'ru' ? 'История списаний' : 'Жокко чыгаруулар тарыхы'}</h2>
          <div className="space-y-2">
            {writeOffService.getAll().slice(0, 50).map(wo => (
              <div key={wo.id} className="border-b pb-2">
                <div className="flex justify-between">
                  <span>{getProductName(wo.productId)}</span>
                  <span className="font-semibold">{wo.quantity} шт</span>
                </div>
                <div className="text-sm text-gray-500">
                  {wo.reason} - {new Date(wo.date).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{language === 'ru' ? 'История инвентаризации' : 'Инвентаризация тарыхы'}</h2>
          <div className="space-y-2">
            {inventoryService.getAll().slice(0, 50).map(inv => {
              const stock = getStockInfo(inv.productId)
              return (
                <div key={inv.id} className="border-b pb-2">
                  <div className="flex justify-between">
                    <span>{getProductName(inv.productId)}</span>
                    <span className="font-semibold">
                      {language === 'ru' ? 'Факт:' : 'Факт:'} {inv.actualQuantity} | {language === 'ru' ? 'Система:' : 'Система:'} {stock?.quantity || 0}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(inv.date).toLocaleString()}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {modalType === 'receipt' && (language === 'ru' ? 'Приёмка товара' : 'Товар кабыл алуу')}
              {modalType === 'return' && (language === 'ru' ? 'Возврат поставщику' : 'Жеткирүүчүгө кайтаруу')}
              {modalType === 'writeoff' && (language === 'ru' ? 'Списание товара' : 'Товарды жокко чыгаруу')}
              {modalType === 'inventory' && (language === 'ru' ? 'Инвентаризация' : 'Инвентаризация')}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('name', language)}</label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                >
                  <option value="">{language === 'ru' ? 'Выберите товар' : 'Товар тандаңыз'}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {language === 'ru' ? p.name : p.nameKg}
                    </option>
                  ))}
                </select>
              </div>

              {modalType !== 'inventory' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('quantity', language)}</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    />
                  </div>
                  {(modalType === 'receipt' || modalType === 'return') && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        {language === 'ru' ? 'Поставщик' : 'Жеткирүүчү'}
                      </label>
                      <input
                        type="text"
                        value={formData.supplier}
                        onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        required
                      />
                    </div>
                  )}
                  {modalType === 'receipt' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">{t('purchasePrice', language)}</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.purchasePrice}
                        onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        required
                      />
                    </div>
                  )}
                  {modalType === 'writeoff' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        {language === 'ru' ? 'Причина' : 'Себеби'}
                      </label>
                      <input
                        type="text"
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        required
                      />
                    </div>
                  )}
                </>
              )}

              {modalType === 'inventory' && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {language === 'ru' ? 'Фактический остаток' : 'Фактический калдык'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.actualQuantity}
                    onChange={(e) => setFormData({ ...formData, actualQuantity: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  {t('cancel', language)}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  {t('save', language)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

