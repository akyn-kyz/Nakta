import storage from '../storage/db'
import { warehouseService } from './warehouseService'
import { financeService } from './financeService'
import { productService } from './productService'

class SaleService {
  getAll() {
    return storage.getSales()
  }

  create(sale) {
    const sales = this.getAll()
    const newSale = {
      id: Date.now().toString(),
      receiptNumber: `CH-${Date.now()}`,
      ...sale,
      date: sale.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    sales.push(newSale)
    storage.saveSales(sales)

    // Update warehouse
    sale.items.forEach(item => {
      if (item.productId && item.quantity) {
        warehouseService.removeStock(
          item.productId,
          item.quantity,
          'sale',
          {
            saleId: newSale.id,
            receiptNumber: newSale.receiptNumber
          }
        )
      }
    })

    // Update finances
    financeService.addRevenue(newSale.totalAmount)

    // Save receipt
    const receipts = storage.getReceipts()
    receipts.push({
      id: newSale.id,
      receiptNumber: newSale.receiptNumber,
      date: newSale.date,
      items: newSale.items,
      totalAmount: newSale.totalAmount,
      paymentMethod: newSale.paymentMethod,
      cashier: newSale.cashier || 'Кассир'
    })
    storage.saveReceipts(receipts)

    return newSale
  }

  calculateTotal(items) {
    let total = 0
    items.forEach(item => {
      const product = productService.getById(item.productId)
      if (!product) return

      if (product.type === 'weight') {
        total += (product.pricePerKg || product.salePrice) * (item.weight || 0)
      } else {
        total += product.salePrice * (item.quantity || 0)
      }
    })
    return total
  }

  getByDate(date) {
    return this.getAll().filter(s => {
      const saleDate = new Date(s.date).toDateString()
      return saleDate === new Date(date).toDateString()
    })
  }

  getByDateRange(startDate, endDate) {
    return this.getAll().filter(s => {
      const saleDate = new Date(s.date)
      return saleDate >= new Date(startDate) && saleDate <= new Date(endDate)
    })
  }
}

export const saleService = new SaleService()
export default saleService

