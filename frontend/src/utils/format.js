export const money = (value = 0) => new Intl.NumberFormat('vi-VN', {
  style: 'currency', currency: 'VND', maximumFractionDigits: 0,
}).format(value)

export const shortMoney = (value = 0) => value >= 1_000_000
  ? `${(value / 1_000_000).toFixed(value % 1_000_000 ? 1 : 0)}tr`
  : new Intl.NumberFormat('vi-VN').format(value)

export const dateTime = (value) => value
  ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
  : '—'

export const stockState = (quantity) => quantity === 0
  ? { label: 'Hết hàng', tone: 'red' }
  : quantity <= 10 ? { label: 'Sắp hết', tone: 'amber' } : { label: 'Còn hàng', tone: 'green' }
