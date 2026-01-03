import storage from '../storage/db'
import { warehouseService } from './warehouseService'
import { financeService } from './financeService'
import { purchaseService } from './purchaseService'

class ReturnService {
  getAll() {
    return storage.getReturns()
  }

  create(returnData) {
    const returns = this.getAll()
    const newReturn = {
      id: Date.now().toString(),
      ...returnData,
      date: returnData.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    returns.push(newReturn)
    storage.saveReturns(returns)

    // Update warehouse
    if (returnData.productId && returnData.quantity) {
      warehouseService.removeStock(
        returnData.productId,
        returnData.quantity,
        'return',
        {
          returnId: newReturn.id,
          supplier: returnData.supplier
        }
      )
    }

    // Calculate loss
    const purchase = purchaseService.getByProduct(returnData.productId)[0]
    if (purchase) {
      const loss = (purchase.purchasePrice || 0) * (returnData.quantity || 0)
      financeService.addLoss(loss)
    }

    return newReturn
  }
}

export const returnService = new ReturnService()
export default returnService

