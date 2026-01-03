import storage from '../storage/db'
import { saleService } from './saleService'
import { purchaseService } from './purchaseService'
import { returnService } from './returnService'
import { writeOffService } from './writeOffService'

class FinanceService {
  getFinances() {
    return storage.getFinances()
  }

  calculateFinances() {
    const sales = saleService.getAll()
    const purchases = purchaseService.getAll()
    const returns = returnService.getAll()
    const writeOffs = writeOffService.getAll()

    let revenue = 0
    let purchaseCost = 0
    let losses = 0

    // Calculate revenue from sales
    sales.forEach(sale => {
      revenue += sale.totalAmount || 0
    })

    // Calculate purchase costs
    purchases.forEach(purchase => {
      purchaseCost += (purchase.purchasePrice || 0) * (purchase.quantity || 0)
    })

    // Calculate losses from returns
    returns.forEach(ret => {
      const product = ret.productId
      const purchase = purchases.find(p => p.productId === product)
      if (purchase) {
        losses += (purchase.purchasePrice || 0) * (ret.quantity || 0)
      }
    })

    // Calculate losses from write-offs
    writeOffs.forEach(wo => {
      const product = wo.productId
      const purchase = purchases.find(p => p.productId === product)
      if (purchase) {
        losses += (purchase.purchasePrice || 0) * (wo.quantity || 0)
      }
    })

    const profit = revenue - purchaseCost
    const netProfit = profit - losses
    const margin = revenue > 0 ? ((profit / revenue) * 100) : 0

    const finances = {
      revenue,
      purchases: purchaseCost,
      profit,
      losses,
      margin: Math.round(margin * 100) / 100,
      netProfit,
      lastUpdated: new Date().toISOString()
    }

    storage.saveFinances(finances)
    return finances
  }

  addRevenue(amount) {
    const finances = this.getFinances()
    finances.revenue = (finances.revenue || 0) + amount
    this.calculateFinances()
  }

  addPurchase(amount) {
    const finances = this.getFinances()
    finances.purchases = (finances.purchases || 0) + amount
    this.calculateFinances()
  }

  addLoss(amount) {
    const finances = this.getFinances()
    finances.losses = (finances.losses || 0) + amount
    this.calculateFinances()
  }

  getDailyStats(date) {
    const sales = saleService.getByDate(date)
    const dailyRevenue = sales.reduce((sum, s) => sum + (s.totalAmount || 0), 0)
    
    return {
      date,
      revenue: dailyRevenue,
      salesCount: sales.length,
      averageCheck: sales.length > 0 ? dailyRevenue / sales.length : 0
    }
  }

  getMonthlyStats(year, month) {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    const sales = saleService.getByDateRange(startDate, endDate)
    
    const monthlyRevenue = sales.reduce((sum, s) => sum + (s.totalAmount || 0), 0)
    
    return {
      year,
      month,
      revenue: monthlyRevenue,
      salesCount: sales.length,
      averageCheck: sales.length > 0 ? monthlyRevenue / sales.length : 0
    }
  }
}

export const financeService = new FinanceService()
export default financeService

