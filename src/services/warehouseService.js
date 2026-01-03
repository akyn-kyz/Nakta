import storage from '../storage/db'
import { notificationService } from './notificationService'

class WarehouseService {
  getStock(productId) {
    const warehouse = storage.getWarehouse()
    return warehouse.find(w => w.productId === productId)
  }

  getAllStock() {
    return storage.getWarehouse()
  }

  updateStock(productId, quantity, reason = 'manual', details = {}) {
    const warehouse = storage.getWarehouse()
    let stock = warehouse.find(w => w.productId === productId)
    
    if (!stock) {
      stock = {
        productId,
        quantity: 0,
        minQuantity: 10,
        history: []
      }
      warehouse.push(stock)
    }

    const oldQuantity = stock.quantity
    stock.quantity = Math.max(0, quantity)
    
    // Add to history
    stock.history.unshift({
      date: new Date().toISOString(),
      oldQuantity,
      newQuantity: stock.quantity,
      difference: stock.quantity - oldQuantity,
      reason,
      ...details
    })

    // Keep last 100 records
    if (stock.history.length > 100) {
      stock.history = stock.history.slice(0, 100)
    }

    storage.saveWarehouse(warehouse)

    // Check for low stock
    if (stock.quantity <= stock.minQuantity) {
      notificationService.create({
        type: 'low_stock',
        productId,
        message: `Низкий остаток товара`,
        read: false
      })
    }

    return stock
  }

  addStock(productId, amount, reason = 'receipt', details = {}) {
    const stock = this.getStock(productId)
    const currentQuantity = stock ? stock.quantity : 0
    return this.updateStock(productId, currentQuantity + amount, reason, details)
  }

  removeStock(productId, amount, reason = 'sale', details = {}) {
    const stock = this.getStock(productId)
    if (!stock) return null
    
    const newQuantity = Math.max(0, stock.quantity - amount)
    return this.updateStock(productId, newQuantity, reason, details)
  }

  setMinQuantity(productId, minQuantity) {
    const warehouse = storage.getWarehouse()
    const stock = warehouse.find(w => w.productId === productId)
    if (!stock) return null
    
    stock.minQuantity = minQuantity
    storage.saveWarehouse(warehouse)
    return stock
  }

  getLowStock() {
    const warehouse = this.getAllStock()
    return warehouse.filter(w => w.quantity <= w.minQuantity)
  }
}

export const warehouseService = new WarehouseService()
export default warehouseService

