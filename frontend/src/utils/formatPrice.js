export function formatPrice(amount, currency = 'FCFA') {
  const formatted = new Intl.NumberFormat('fr-FR').format(amount)
  return `${formatted} ${currency}`
}

export function formatPriceShort(amount) {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(0)}K`
  }
  return amount.toString()
}
