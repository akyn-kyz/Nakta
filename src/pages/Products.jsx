import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { productService } from '../services/productService'
import { categoryService } from '../services/categoryService'
import { Plus, Edit, Trash2, Search } from 'lucide-react'

export default function Products() {
  const { language } = useLanguage()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    nameKg: '',
    categoryId: '',
    type: 'piece',
    purchasePrice: '',
    salePrice: '',
    pricePerKg: '',
    isPromotional: false,
    isCancelled: false,
    minQuantity: 10
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setProducts(productService.getAll())
    setCategories(categoryService.getAll())
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingProduct) {
      productService.update(editingProduct.id, formData)
    } else {
      productService.create(formData)
    }
    
    loadData()
    setShowModal(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: '',
      nameKg: '',
      categoryId: '',
      type: 'piece',
      purchasePrice: '',
      salePrice: '',
      pricePerKg: '',
      isPromotional: false,
      isCancelled: false,
      minQuantity: 10
    })
    setEditingProduct(null)
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name || '',
      nameKg: product.nameKg || '',
      categoryId: product.categoryId || '',
      type: product.type || 'piece',
      purchasePrice: product.purchasePrice || '',
      salePrice: product.salePrice || '',
      pricePerKg: product.pricePerKg || '',
      isPromotional: product.isPromotional || false,
      isCancelled: product.isCancelled || false,
      minQuantity: 10
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (confirm(language === 'ru' ? 'Удалить товар?' : 'Товарды өчүрүү?')) {
      productService.delete(id)
      loadData()
    }
  }

  const filteredProducts = products.filter(p => {
    const search = searchTerm.toLowerCase()
    return (
      p.name?.toLowerCase().includes(search) ||
      p.nameKg?.toLowerCase().includes(search)
    )
  })

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    return category ? (language === 'ru' ? category.name : category.nameKg) : '-'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('products', language)}</h1>
        <button
          onClick={() => {
            resetForm()
            setShowModal(true)
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {t('add', language)}
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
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
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('name', language)}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('category', language)}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('productType', language)}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('purchasePrice', language)}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('salePrice', language)}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('actions', language)}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredProducts.map(product => (
              <tr key={product.id} className={product.isCancelled ? 'opacity-50' : ''}>
                <td className="px-6 py-4">
                  <div>{product.name}</div>
                  {product.nameKg && (
                    <div className="text-sm text-gray-500">{product.nameKg}</div>
                  )}
                </td>
                <td className="px-6 py-4">{getCategoryName(product.categoryId)}</td>
                <td className="px-6 py-4">
                  {product.type === 'weight' ? t('weight', language) : t('piece', language)}
                </td>
                <td className="px-6 py-4">{product.purchasePrice} сом</td>
                <td className="px-6 py-4">
                  {product.type === 'weight' 
                    ? `${product.pricePerKg || product.salePrice} сом/кг`
                    : `${product.salePrice} сом`
                  }
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingProduct ? t('edit', language) : t('add', language)} {t('products', language)}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('productName', language)} (RU)</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('productName', language)} (KG)</label>
                  <input
                    type="text"
                    value={formData.nameKg}
                    onChange={(e) => setFormData({ ...formData, nameKg: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('category', language)}</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                >
                  <option value="">{language === 'ru' ? 'Выберите категорию' : 'Категория тандаңыз'}</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {language === 'ru' ? cat.name : cat.nameKg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('productType', language)}</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="piece">{t('piece', language)}</option>
                  <option value="weight">{t('weight', language)}</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('purchasePrice', language)}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('salePrice', language)}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                {formData.type === 'weight' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('pricePerKg', language)}</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.pricePerKg}
                      onChange={(e) => setFormData({ ...formData, pricePerKg: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isPromotional}
                    onChange={(e) => setFormData({ ...formData, isPromotional: e.target.checked })}
                    className="mr-2"
                  />
                  {t('promotional', language)}
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isCancelled}
                    onChange={(e) => setFormData({ ...formData, isCancelled: e.target.checked })}
                    className="mr-2"
                  />
                  {t('cancelled', language)}
                </label>
              </div>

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

