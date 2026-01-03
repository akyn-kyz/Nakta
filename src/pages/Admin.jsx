import { useState, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { t } from '../utils/i18n'
import { notificationService } from '../services/notificationService'
import storage from '../storage/db'
import { Bell, X, Trash2, Settings } from 'lucide-react'

export default function Admin() {
  const { language } = useLanguage()
  const [notifications, setNotifications] = useState([])
  const [settings, setSettings] = useState(storage.getSettings())
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    loadNotifications()
    const interval = setInterval(loadNotifications, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadNotifications = () => {
    setNotifications(notificationService.getAll().slice(0, 100))
  }

  const markAsRead = (id) => {
    notificationService.markAsRead(id)
    loadNotifications()
  }

  const markAllAsRead = () => {
    notificationService.markAllAsRead()
    loadNotifications()
  }

  const deleteNotification = (id) => {
    notificationService.delete(id)
    loadNotifications()
  }

  const handleSettingsChange = (key, value) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    storage.saveSettings(newSettings)
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('admin', language)}</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <Settings className="w-5 h-5" />
          {language === 'ru' ? 'Настройки' : 'Жөндөөлөр'}
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {language === 'ru' ? 'Настройки магазина' : 'Дүкөн жөндөөлөрү'}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('phone', language)}</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => handleSettingsChange('phone', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('address', language)}</label>
              <textarea
                value={settings.address}
                onChange={(e) => handleSettingsChange('address', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                rows="2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {language === 'ru' ? 'Валюта' : 'Валюта'}
              </label>
              <input
                type="text"
                value={settings.currency}
                onChange={(e) => handleSettingsChange('currency', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold">
              {language === 'ru' ? 'Уведомления' : 'Эскертүүлөр'}
            </h2>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              {language === 'ru' ? 'Отметить все как прочитанные' : 'Баарын окулган деп белгилөө'}
            </button>
          )}
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {language === 'ru' ? 'Нет уведомлений' : 'Эскертүүлөр жок'}
            </div>
          ) : (
            notifications.map(notif => (
              <div
                key={notif.id}
                className={`p-4 border rounded-lg ${
                  !notif.read ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-medium mb-1">{notif.message}</div>
                    <div className="text-sm text-gray-500">
                      {new Date(notif.date).toLocaleString()}
                    </div>
                    {notif.type && (
                      <div className="text-xs text-gray-400 mt-1">
                        {language === 'ru' ? 'Тип:' : 'Түрү:'} {notif.type}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    {!notif.read && (
                      <button
                        onClick={() => markAsRead(notif.id)}
                        className="text-blue-600 hover:text-blue-700"
                        title={language === 'ru' ? 'Отметить как прочитанное' : 'Окулган деп белгилөө'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="text-red-600 hover:text-red-700"
                      title={language === 'ru' ? 'Удалить' : 'Өчүрүү'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

