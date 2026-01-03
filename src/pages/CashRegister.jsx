import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { productService } from '../services/productService'
import { saleService } from '../services/saleService'
import { useAuth } from '../hooks/useAuth'
import { Plus, Minus, Trash2, X, ShoppingCart, CreditCard, Banknote } from 'lucide-react'

export default function CashRegister() {
  const { language } = useLanguage()
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = () => {
    setProducts(productService.getActive())
  }

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.productId === product.id)
    
    if (product.type === 'weight') {
      // For weight products, show prompt for weight
      const weight = prompt(language === 'ru' ? 'Введите вес (кг):' : 'Салмакты киргизиңиз (кг):')
      if (weight && parseFloat(weight) > 0) {
        if (existingItem) {
          setCart(cart.map(item =>
            item.productId === product.id
              ? { ...item, weight: (item.weight || 0) + parseFloat(weight) }
              : item
          ))
        } else {
          setCart([...cart, {
            productId: product.id,
            product,
            weight: parseFloat(weight),
            quantity: 0
          }])
        }
      }
    } else {
      // For piece products
      if (existingItem) {
        setCart(cart.map(item =>
          item.productId === product.id
            ? { ...item, quantity: (item.quantity || 0) + 1 }
            : item
        ))
      } else {
        setCart([...cart, {
          productId: product.id,
          product,
          quantity: 1,
          weight: 0
        }])
      }
    }
  }

  const updateCartItem = (productId, field, value) => {
    setCart(cart.map(item =>
      item.productId === productId
        ? { ...item, [field]: parseFloat(value) || 0 }
        : item
    ))
  }

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.productId !== productId))
  }

  const clearCart = () => {
    if (confirm(language === 'ru' ? 'Очистить корзину?' : 'Себетти тазалоо?')) {
      setCart([])
    }
  }

  const calculateItemTotal = (item) => {
    if (item.product.type === 'weight') {
      return (item.product.pricePerKg || item.product.salePrice) * (item.weight || 0)
    } else {
      return item.product.salePrice * (item.quantity || 0)
    }
  }

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + calculateItemTotal(item), 0)
  }

  const handlePayment = () => {
    if (cart.length === 0) {
      alert(language === 'ru' ? 'Корзина пуста' : 'Себет бош')
      return
    }
    setShowPaymentModal(true)
  }

  const processPayment = () => {
    const total = calculateTotal()
    const items = cart.map(item => ({
      productId: item.productId,
      quantity: item.quantity || 0,
      weight: item.weight || 0,
      price: calculateItemTotal(item)
    }))

    saleService.create({
      items,
      totalAmount: total,
      paymentMethod,
      cashier: user?.name || 'Кассир'
    })

    setCart([])
    setShowPaymentModal(false)
    alert(language === 'ru' ? 'Продажа завершена!' : 'Сатуу аяктады!')
  }

  const filteredProducts = products.filter(p => {
    const search = searchTerm.toLowerCase()
    return (
      p.name?.toLowerCase().includes(search) ||
      p.nameKg?.toLowerCase().includes(search)
    )
  })

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Products Section */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-3xl font-bold mb-4">{t('cashRegister', language)}</h1>
          
          {/* Search */}
          <div className="mb-4">
            <input
              type="text"
              placeholder={t('search', language)}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
            {filteredProducts.map(product => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="p-4 border border-gray-200 rounded-lg hover:bg-primary-50 hover:border-primary-300 text-left transition-colors"
              >
                <div className="font-semibold mb-1">
                  {language === 'ru' ? product.name : product.nameKg}
                </div>
                <div className="text-lg font-bold text-primary-600">
                  {product.type === 'weight'
                    ? `${product.pricePerKg || product.salePrice} сом/кг`
                    : `${product.salePrice} сом`
                  }
                </div>
                {product.isPromotional && (
                  <div className="text-xs text-red-600 mt-1">
                    {language === 'ru' ? 'Акция' : 'Акция'}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Section */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow p-6 sticky top-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {language === 'ru' ? 'Чек' : 'Чек'}
            </h2>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-700"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div className="space-y-3 mb-4 max-h-[50vh] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                {language === 'ru' ? 'Корзина пуста' : 'Себет бош'}
              </div>
            ) : (
              cart.map(item => (
                <div key={item.productId} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="font-semibold">
                        {language === 'ru' ? item.product.name : item.product.nameKg}
                      </div>
                      <div className="text-sm text-gray-500">
                        {item.product.type === 'weight'
                          ? `${item.product.pricePerKg || item.product.salePrice} сом/кг`
                          : `${item.product.salePrice} сом`
                        }
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-red-600 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {item.product.type === 'weight' ? (
                      <>
                        <button
                          onClick={() => updateCartItem(item.productId, 'weight', (item.weight || 0) - 0.1)}
                          className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          step="0.1"
                          value={item.weight || 0}
                          onChange={(e) => updateCartItem(item.productId, 'weight', e.target.value)}
                          className="w-20 px-2 py-1 border rounded text-center"
                        />
                        <span className="text-sm">кг</span>
                        <button
                          onClick={() => updateCartItem(item.productId, 'weight', (item.weight || 0) + 0.1)}
                          className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => updateCartItem(item.productId, 'quantity', (item.quantity || 0) - 1)}
                          className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity || 0}
                          onChange={(e) => updateCartItem(item.productId, 'quantity', e.target.value)}
                          className="w-20 px-2 py-1 border rounded text-center"
                        />
                        <button
                          onClick={() => updateCartItem(item.productId, 'quantity', (item.quantity || 0) + 1)}
                          className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <div className="ml-auto font-bold">
                      {calculateItemTotal(item).toFixed(2)} сом
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Total */}
          {cart.length > 0 && (
            <>
              <div className="border-t pt-4 mb-4">
                <div className="flex justify-between text-2xl font-bold">
                  <span>{t('total', language)}:</span>
                  <span className="text-primary-600">{calculateTotal().toFixed(2)} сом</span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mb-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex-1 px-4 py-2 rounded-lg border-2 flex items-center justify-center gap-2 ${
                      paymentMethod === 'cash'
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Banknote className="w-5 h-5" />
                    {t('cash', language)}
                  </button>
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`flex-1 px-4 py-2 rounded-lg border-2 flex items-center justify-center gap-2 ${
                      paymentMethod === 'card'
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    {t('card', language)}
                  </button>
                </div>
              </div>

              <button
                onClick={handlePayment}
                className="w-full bg-primary-600 text-white py-4 rounded-lg hover:bg-primary-700 text-lg font-bold"
              >
                {language === 'ru' ? 'Оплатить' : 'Төлөө'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {language === 'ru' ? 'Подтверждение оплаты' : 'Төлөмдү ырасталоо'}
            </h2>
            <div className="mb-4">
              <div className="text-3xl font-bold text-center mb-4">
                {calculateTotal().toFixed(2)} сом
              </div>
              <div className="text-center text-gray-600 mb-4">
                {paymentMethod === 'cash' ? t('cash', language) : t('card', language)}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                {t('cancel', language)}
              </button>
              <button
                onClick={processPayment}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                {language === 'ru' ? 'Подтвердить' : 'Ырастоо'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

