// Internationalization (Russian / Kyrgyz)

const translations = {
  ru: {
    // Common
    save: 'Сохранить',
    cancel: 'Отмена',
    delete: 'Удалить',
    edit: 'Редактировать',
    add: 'Добавить',
    search: 'Поиск',
    filter: 'Фильтр',
    total: 'Итого',
    price: 'Цена',
    quantity: 'Количество',
    weight: 'Вес',
    name: 'Название',
    category: 'Категория',
    actions: 'Действия',
    
    // Navigation
    dashboard: 'Главная',
    products: 'Товары',
    categories: 'Категории',
    warehouse: 'Склад',
    cashRegister: 'Касса',
    sales: 'Продажи',
    finances: 'Финансы',
    analytics: 'Аналитика',
    admin: 'Админ',
    
    // Products
    productName: 'Название товара',
    productType: 'Тип товара',
    piece: 'Штучный',
    weight: 'Весовой',
    purchasePrice: 'Цена закупки',
    salePrice: 'Цена продажи',
    pricePerKg: 'Цена за кг',
    promotional: 'Акционный',
    cancelled: 'Отменён',
    
    // Warehouse
    currentStock: 'Текущий остаток',
    minStock: 'Минимальный остаток',
    stockHistory: 'История движения',
    lowStock: 'Низкий остаток',
    
    // Receipt
    receipt: 'Чек',
    receiptNumber: 'Номер чека',
    date: 'Дата',
    cashier: 'Кассир',
    cash: 'Наличные',
    card: 'Карта',
    totalAmount: 'Сумма',
    
    // Finances
    revenue: 'Выручка',
    purchases: 'Закупки',
    profit: 'Прибыль',
    losses: 'Убытки',
    margin: 'Маржа',
    netProfit: 'Чистая прибыль',
    
    // Store info
    storeName: 'NAKTA Supermarket',
    phone: 'Телефон',
    address: 'Адрес',
    logout: 'Выход',
  },
  kg: {
    // Common
    save: 'Сактоо',
    cancel: 'Жокко чыгаруу',
    delete: 'Өчүрүү',
    edit: 'Түзөтүү',
    add: 'Кошуу',
    search: 'Издөө',
    filter: 'Чыпкалоо',
    total: 'Баары',
    price: 'Баасы',
    quantity: 'Саны',
    weight: 'Салмагы',
    name: 'Аты',
    category: 'Категория',
    actions: 'Аракеттер',
    
    // Navigation
    dashboard: 'Башкы',
    products: 'Товарлар',
    categories: 'Категориялар',
    warehouse: 'Склад',
    cashRegister: 'Касса',
    sales: 'Сатуулар',
    finances: 'Каржы',
    analytics: 'Аналитика',
    admin: 'Админ',
    
    // Products
    productName: 'Товардын аты',
    productType: 'Товардын түрү',
    piece: 'Дана',
    weight: 'Салмак',
    purchasePrice: 'Сатып алуу баасы',
    salePrice: 'Сатуу баасы',
    pricePerKg: 'Кг баасы',
    promotional: 'Акциялык',
    cancelled: 'Жокко чыгарылган',
    
    // Warehouse
    currentStock: 'Учурдагы калдык',
    minStock: 'Минималдуу калдык',
    stockHistory: 'Кыймыл тарыхы',
    lowStock: 'Төмөн калдык',
    
    // Receipt
    receipt: 'Чек',
    receiptNumber: 'Чек номуру',
    date: 'Дата',
    cashier: 'Кассир',
    cash: 'Накта',
    card: 'Карта',
    totalAmount: 'Сумма',
    
    // Finances
    revenue: 'Киреше',
    purchases: 'Сатып алуулар',
    profit: 'Пайда',
    losses: 'Зыян',
    margin: 'Маржа',
    netProfit: 'Таза пайда',
    
    // Store info
    storeName: 'NAKTA Supermarket',
    phone: 'Телефон',
    address: 'Дареги',
    logout: 'Чыгуу',
  }
}

export const getTranslation = (key, lang = 'ru') => {
  const keys = key.split('.')
  let value = translations[lang]
  
  for (const k of keys) {
    value = value?.[k]
    if (!value) break
  }
  
  return value || key
}

export const t = getTranslation

