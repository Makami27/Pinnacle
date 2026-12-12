// Core stock logic. This is what the Express + PostgreSQL service will do later.
export const daysUntil = (iso) => Math.ceil((new Date(iso) - Date.now()) / 864e5)

export const stockOf = (batches, productId) =>
  batches.filter((b) => b.productId === productId).reduce((sum, b) => sum + b.qty, 0)

const byExpiry = (a, b) => a.expiry.localeCompare(b.expiry)

export const nearestBatch = (batches, productId) =>
  batches.filter((b) => b.productId === productId && b.qty > 0).sort(byExpiry)[0]

export function statusOf(batches, product) {
  const stock = stockOf(batches, product.id)
  if (stock <= product.reorder * 0.4) return 'Critical'
  if (stock < product.reorder) return 'Low stock'
  const next = nearestBatch(batches, product.id)
  if (next && daysUntil(next.expiry) <= 90) return 'Expiring'
  return 'Healthy'
}

// FEFO: First Expiry, First Out. Takes from the earliest-expiring unexpired batch first.
export function allocateFEFO(batches, productId, qty) {
  let need = qty
  const parts = []
  const usable = batches
    .filter((b) => b.productId === productId && b.qty > 0 && daysUntil(b.expiry) > 0)
    .sort(byExpiry)
  for (const b of usable) {
    if (need <= 0) break
    const take = Math.min(b.qty, need)
    parts.push({ batch: b.batch, qty: take })
    need -= take
  }
  return { ok: need <= 0, short: Math.max(need, 0), parts }
}

export function batchStatus(b) {
  if (b.qty === 0) return 'Sold out'
  const d = daysUntil(b.expiry)
  if (d <= 0) return 'Expired'
  return d <= 90 ? 'Expiring' : 'Good'
}

// Which orders took stock from a batch (traceability).
export const salesFromBatch = (orders, batch) =>
  orders.flatMap((o) => o.items.flatMap((i) => i.parts.filter((p) => p.batch === batch).map((p) => ({ invoice: o.id, customer: o.customer, qty: p.qty }))))
