import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { categoryService } from '../services/categoryService'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function Categories() {
  const { language } = useLanguage()
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    nameKg: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setCategories(categoryService.getAll())
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingCategory) {
      categoryService.update(editingCategory.id, formData)
    } else {
      categoryService.create(formData)
    }
    
    loadData()
    setShowModal(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({ name: '', nameKg: '' })
    setEditingCategory(null)
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name || '',
      nameKg: category.nameKg || ''
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (confirm(language === 'ru' ? 'Удалить категорию?' : 'Категорияны өчүрүү?')) {
      categoryService.delete(id)
      loadData()
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('categories', language)}</h1>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(category => (
          <div key={category.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-semibold">{language === 'ru' ? category.name : category.nameKg}</h3>
                {category.nameKg && language === 'ru' && (
                  <p className="text-sm text-gray-500">{category.nameKg}</p>
                )}
                {category.name && language === 'kg' && (
                  <p className="text-sm text-gray-500">{category.name}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(category)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {editingCategory ? t('edit', language) : t('add', language)} {t('categories', language)}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('name', language)} (RU)</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('name', language)} (KG)</label>
                <input
                  type="text"
                  value={formData.nameKg}
                  onChange={(e) => setFormData({ ...formData, nameKg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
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

