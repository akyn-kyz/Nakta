// Mock Database using localStorage
// Готов к замене на реальный API

const STORAGE_KEYS = {
  CATEGORIES: 'nakta_categories',
  PRODUCTS: 'nakta_products',
  WAREHOUSE: 'nakta_warehouse',
  RECEIPTS: 'nakta_receipts',
  SALES: 'nakta_sales',
  PURCHASES: 'nakta_purchases',
  RETURNS: 'nakta_returns',
  WRITE_OFFS: 'nakta_writeoffs',
  INVENTORY: 'nakta_inventory',
  FINANCES: 'nakta_finances',
  NOTIFICATIONS: 'nakta_notifications',
  SETTINGS: 'nakta_settings',
  USERS: 'nakta_users',
}

class Storage {
  // Generic methods
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error(`Error reading ${key}:`, error)
      return defaultValue
    }
  }

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Error writing ${key}:`, error)
      return false
    }
  }

  remove(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Error removing ${key}:`, error)
      return false
    }
  }

  // Categories
  getCategories() {
    return this.get(STORAGE_KEYS.CATEGORIES, [])
  }

  saveCategories(categories) {
    return this.set(STORAGE_KEYS.CATEGORIES, categories)
  }

  // Products
  getProducts() {
    return this.get(STORAGE_KEYS.PRODUCTS, [])
  }

  saveProducts(products) {
    return this.set(STORAGE_KEYS.PRODUCTS, products)
  }

  // Warehouse
  getWarehouse() {
    return this.get(STORAGE_KEYS.WAREHOUSE, [])
  }

  saveWarehouse(warehouse) {
    return this.set(STORAGE_KEYS.WAREHOUSE, warehouse)
  }

  // Receipts
  getReceipts() {
    return this.get(STORAGE_KEYS.RECEIPTS, [])
  }

  saveReceipts(receipts) {
    return this.set(STORAGE_KEYS.RECEIPTS, receipts)
  }

  // Sales
  getSales() {
    return this.get(STORAGE_KEYS.SALES, [])
  }

  saveSales(sales) {
    return this.set(STORAGE_KEYS.SALES, sales)
  }

  // Purchases
  getPurchases() {
    return this.get(STORAGE_KEYS.PURCHASES, [])
  }

  savePurchases(purchases) {
    return this.set(STORAGE_KEYS.PURCHASES, purchases)
  }

  // Returns
  getReturns() {
    return this.get(STORAGE_KEYS.RETURNS, [])
  }

  saveReturns(returns) {
    return this.set(STORAGE_KEYS.RETURNS, returns)
  }

  // Write-offs
  getWriteOffs() {
    return this.get(STORAGE_KEYS.WRITE_OFFS, [])
  }

  saveWriteOffs(writeOffs) {
    return this.set(STORAGE_KEYS.WRITE_OFFS, writeOffs)
  }

  // Inventory
  getInventory() {
    return this.get(STORAGE_KEYS.INVENTORY, [])
  }

  saveInventory(inventory) {
    return this.set(STORAGE_KEYS.INVENTORY, inventory)
  }

  // Finances
  getFinances() {
    return this.get(STORAGE_KEYS.FINANCES, {
      revenue: 0,
      purchases: 0,
      profit: 0,
      losses: 0,
      margin: 0,
      netProfit: 0,
      history: []
    })
  }

  saveFinances(finances) {
    return this.set(STORAGE_KEYS.FINANCES, finances)
  }

  // Notifications
  getNotifications() {
    return this.get(STORAGE_KEYS.NOTIFICATIONS, [])
  }

  saveNotifications(notifications) {
    return this.set(STORAGE_KEYS.NOTIFICATIONS, notifications)
  }

  // Settings
  getSettings() {
    return this.get(STORAGE_KEYS.SETTINGS, {
      language: 'ru',
      currency: 'сом',
      phone: '0705669500',
      address: 'г. Ак-Ордо, ул. Турар Эстебесов 52'
    })
  }

  saveSettings(settings) {
    return this.set(STORAGE_KEYS.SETTINGS, settings)
  }

  // Users
  getUsers() {
    return this.get(STORAGE_KEYS.USERS, [
      {
        id: '1',
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        name: 'Администратор'
      }
    ])
  }

  saveUsers(users) {
    return this.set(STORAGE_KEYS.USERS, users)
  }

  // Initialize default data
  init() {
    const categories = this.getCategories()
    if (categories.length === 0) {
      this.saveCategories([
        { id: '1', name: 'Овощи и фрукты', nameKg: 'Жемиш-жемиштер', createdAt: new Date().toISOString() },
        { id: '2', name: 'Молочные продукты', nameKg: 'Сүт азыктары', createdAt: new Date().toISOString() },
        { id: '3', name: 'Мясо и рыба', nameKg: 'Эт жана балык', createdAt: new Date().toISOString() },
        { id: '4', name: 'Бакалея', nameKg: 'Бакалея', createdAt: new Date().toISOString() },
        { id: '5', name: 'Напитки', nameKg: 'Ичимдиктер', createdAt: new Date().toISOString() },
      ])
    }

    const products = this.getProducts()
    if (products.length === 0) {
      this.saveProducts([
        {
          id: '1',
          name: 'Яблоки',
          nameKg: 'Алма',
          categoryId: '1',
          type: 'weight', // weight or piece
          purchasePrice: 80,
          salePrice: 120,
          pricePerKg: 120,
          isPromotional: false,
          isCancelled: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Молоко 1л',
          nameKg: 'Сүт 1л',
          categoryId: '2',
          type: 'piece',
          purchasePrice: 60,
          salePrice: 85,
          pricePerKg: 0,
          isPromotional: false,
          isCancelled: false,
          createdAt: new Date().toISOString()
        }
      ])
    }

    const warehouse = this.getWarehouse()
    if (warehouse.length === 0) {
      this.saveWarehouse([
        { productId: '1', quantity: 0, minQuantity: 10, history: [] },
        { productId: '2', quantity: 0, minQuantity: 20, history: [] }
      ])
    }
  }
}

export const storage = new Storage()
export default storage

