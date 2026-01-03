import storage from '../storage/db'

class CategoryService {
  getAll() {
    return storage.getCategories()
  }

  getById(id) {
    const categories = this.getAll()
    return categories.find(c => c.id === id)
  }

  create(category) {
    const categories = this.getAll()
    const newCategory = {
      id: Date.now().toString(),
      ...category,
      createdAt: new Date().toISOString()
    }
    categories.push(newCategory)
    storage.saveCategories(categories)
    return newCategory
  }

  update(id, updates) {
    const categories = this.getAll()
    const index = categories.findIndex(c => c.id === id)
    if (index === -1) return null
    
    categories[index] = { ...categories[index], ...updates }
    storage.saveCategories(categories)
    return categories[index]
  }

  delete(id) {
    const categories = this.getAll()
    const filtered = categories.filter(c => c.id !== id)
    storage.saveCategories(filtered)
    return true
  }
}

export const categoryService = new CategoryService()
export default categoryService

