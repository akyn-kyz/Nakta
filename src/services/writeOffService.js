import storage from '../storage/db'
import { warehouseService } from './warehouseService'
import { financeService } from './financeService'
import { purchaseService } from './purchaseService'

class WriteOffService {
  getAll() {
    return storage.getWriteOffs()
  }

  create(writeOff) {
    const writeOffs = this.getAll()
    const newWriteOff = {
      id: Date.now().toString(),
      ...writeOff,
      date: writeOff.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    writeOffs.push(newWriteOff)
    storage.saveWriteOffs(writeOffs)

    // Update warehouse
    if (writeOff.productId && writeOff.quantity) {
      warehouseService.removeStock(
        writeOff.productId,
        writeOff.quantity,
        'writeoff',
        {
          writeOffId: newWriteOff.id,
          reason: writeOff.reason
        }
      )
    }

    // Calculate loss
    const purchase = purchaseService.getByProduct(writeOff.productId)[0]
    if (purchase) {
      const loss = (purchase.purchasePrice || 0) * (writeOff.quantity || 0)
      financeService.addLoss(loss)
    }

    return newWriteOff
  }
}

export const writeOffService = new WriteOffService()
export default writeOffService

