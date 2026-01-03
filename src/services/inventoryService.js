import storage from '../storage/db'
import { warehouseService } from './warehouseService'
import { notificationService } from './notificationService'

class InventoryService {
  getAll() {
    return storage.getInventory()
  }

  create(inventory) {
    const inventories = this.getAll()
    const newInventory = {
      id: Date.now().toString(),
      ...inventory,
      date: inventory.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    inventories.push(newInventory)
    storage.saveInventory(inventories)

    // Get current stock
    const stock = warehouseService.getStock(inventory.productId)
    const systemQuantity = stock ? stock.quantity : 0
    const actualQuantity = inventory.actualQuantity
    const difference = actualQuantity - systemQuantity

    // Update warehouse
    warehouseService.updateStock(
      inventory.productId,
      actualQuantity,
      'inventory',
      {
        inventoryId: newInventory.id,
        systemQuantity,
        actualQuantity,
        difference
      }
    )

    // Create notification if there's a significant difference
    if (Math.abs(difference) > 0) {
      notificationService.create({
        type: 'inventory_discrepancy',
        productId: inventory.productId,
        message: `Расхождение при инвентаризации: ${difference > 0 ? '+' : ''}${difference}`,
        read: false
      })
    }

    return newInventory
  }
}

export const inventoryService = new InventoryService()
export default inventoryService

