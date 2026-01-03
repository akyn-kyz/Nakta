import storage from '../storage/db'
import { warehouseService } from './warehouseService'
import { financeService } from './financeService'

class PurchaseService {
  getAll() {
    return storage.getPurchases()
  }

  create(purchase) {
    const purchases = this.getAll()
    const newPurchase = {
      id: Date.now().toString(),
      ...purchase,
      date: purchase.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    purchases.push(newPurchase)
    storage.savePurchases(purchases)

    // Update warehouse
    if (purchase.productId && purchase.quantity) {
      warehouseService.addStock(
        purchase.productId,
        purchase.quantity,
        'receipt',
        {
          supplier: purchase.supplier,
          purchasePrice: purchase.purchasePrice,
          purchaseId: newPurchase.id
        }
      )
    }

    // Update finances
    const totalCost = (purchase.purchasePrice || 0) * (purchase.quantity || 0)
    financeService.addPurchase(totalCost)

    return newPurchase
  }

  getByProduct(productId) {
    return this.getAll().filter(p => p.productId === productId)
  }

  getBySupplier(supplier) {
    return this.getAll().filter(p => p.supplier === supplier)
  }
}

export const purchaseService = new PurchaseService()
export default purchaseService

