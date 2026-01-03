import storage from '../storage/db'

class ProductService {
  getAll() {
    return storage.getProducts()
  }

  getById(id) {
    const products = this.getAll()
    return products.find(p => p.id === id)
  }

  create(product) {
    const products = this.getAll()
    const newProduct = {
      id: Date.now().toString(),
      ...product,
      createdAt: new Date().toISOString()
    }
    products.push(newProduct)
    storage.saveProducts(products)
    
    // Initialize warehouse entry
    const warehouse = storage.getWarehouse()
    warehouse.push({
      productId: newProduct.id,
      quantity: 0,
      minQuantity: product.minQuantity || 10,
      history: []
    })
    storage.saveWarehouse(warehouse)
    
    return newProduct
  }

  update(id, updates) {
    const products = this.getAll()
    const index = products.findIndex(p => p.id === id)
    if (index === -1) return null
    
    products[index] = { ...products[index], ...updates }
    storage.saveProducts(products)
    return products[index]
  }

  delete(id) {
    const products = this.getAll()
    const filtered = products.filter(p => p.id !== id)
    storage.saveProducts(filtered)
    
    // Remove from warehouse
    const warehouse = storage.getWarehouse()
    const filteredWarehouse = warehouse.filter(w => w.productId !== id)
    storage.saveWarehouse(filteredWarehouse)
    
    return true
  }

  getByCategory(categoryId) {
    return this.getAll().filter(p => p.categoryId === categoryId)
  }

  getActive() {
    return this.getAll().filter(p => !p.isCancelled)
  }
}

export const productService = new ProductService()
export default productService

