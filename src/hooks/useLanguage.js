import { useState, useEffect } from 'react'
import storage from '../storage/db'

export const useLanguage = () => {
  const [language, setLanguage] = useState('ru')

  useEffect(() => {
    const settings = storage.getSettings()
    setLanguage(settings.language || 'ru')
  }, [])

  const changeLanguage = (lang) => {
    setLanguage(lang)
    const settings = storage.getSettings()
    settings.language = lang
    storage.saveSettings(settings)
  }

  return { language, changeLanguage }
}

