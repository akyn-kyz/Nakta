import storage from '../storage/db'

class NotificationService {
  getAll() {
    return storage.getNotifications()
  }

  getUnread() {
    return this.getAll().filter(n => !n.read)
  }

  create(notification) {
    const notifications = this.getAll()
    const newNotification = {
      id: Date.now().toString(),
      ...notification,
      date: notification.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    notifications.unshift(newNotification)
    
    // Keep last 500 notifications
    if (notifications.length > 500) {
      notifications.splice(500)
    }
    
    storage.saveNotifications(notifications)
    return newNotification
  }

  markAsRead(id) {
    const notifications = this.getAll()
    const notification = notifications.find(n => n.id === id)
    if (notification) {
      notification.read = true
      storage.saveNotifications(notifications)
    }
    return notification
  }

  markAllAsRead() {
    const notifications = this.getAll()
    notifications.forEach(n => n.read = true)
    storage.saveNotifications(notifications)
  }

  delete(id) {
    const notifications = this.getAll()
    const filtered = notifications.filter(n => n.id !== id)
    storage.saveNotifications(filtered)
    return true
  }
}

export const notificationService = new NotificationService()
export default notificationService

