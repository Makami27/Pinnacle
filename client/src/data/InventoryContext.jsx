import { createContext, useContext, useState } from 'react'
import { products as seedProducts, customers as seedCustomers, seedBatches, seedOrders } from './mock.js'
import { allocateFEFO } from '../utils/inventory.js'

const InventoryContext = createContext(null)
export const useInventory = () => useContext(InventoryContext)

const today = () => new Date().toISOString().slice(0, 10)
const payStatus = (paid, amount) => (paid >= amount ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid')

const startOrders = seedOrders.map((o) => ({
  ...o,
  customerId: seedCustomers.find((c) => c.name === o.customer).id,
  paid: o.status === 'Paid' ? o.amount : o.status === 'Partial' ? Math.round(o.amount * 0.4) : 0,
  fulfilment: 'Delivered',
  items: [],
}))

export function InventoryProvider({ children }) {
  const [products, setProducts] = useState(seedProducts)
  const [customers, setCustomers] = useState(seedCustomers)
  const [batches, setBatches] = useState(seedBatches)
  const [orders, setOrders] = useState(startOrders)

  function addCustomer(data) {
    if (customers.some((c) => c.name.toLowerCase() === data.name.toLowerCase())) return { ok: false, error: 'A customer with this name already exists.' }
    const id = Math.max(...customers.map((c) => c.id)) + 1
    setCustomers([...customers, { id, ...data }])
    return { ok: true, id }
  }

  function addProduct(data, firstBatch) {
    const id = Math.max(...products.map((p) => p.id)) + 1
    const sku = data.name.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() + '-' + id
    if (firstBatch && batches.some((b) => b.batch === firstBatch.batch)) return { ok: false, error: 'That batch number is already in use.' }
    setProducts([...products, { id, sku, ...data }])
    if (firstBatch) setBatches([...batches, { productId: id, ...firstBatch, received: today() }])
    return { ok: true }
  }

  function receiveStock(productId, batch, qty, expiry) {
    const existing = batches.find((b) => b.batch === batch)
    if (existing && existing.productId !== productId) return { ok: false, error: 'That batch number belongs to a different medicine.' }
    if (existing) setBatches(batches.map((b) => (b.batch === batch ? { ...b, qty: b.qty + qty } : b)))
    else setBatches([...batches, { productId, batch, expiry, qty, received: today() }])
    return { ok: true }
  }

  // One confirmed sale updates batches and order history together (a DB transaction later).
  function confirmSale(customer, lines) {
    const next = batches.map((b) => ({ ...b }))
    let subtotal = 0
    const allocations = []
    for (const line of lines) {
      const result = allocateFEFO(next, line.productId, line.qty)
      if (!result.ok) return { ok: false }
      result.parts.forEach((p) => { next.find((b) => b.batch === p.batch).qty -= p.qty })
      const product = products.find((p) => p.id === line.productId)
      subtotal += line.qty * product.wholesale
      allocations.push({ ...line, name: product.name, parts: result.parts })
    }
    const amount = subtotal * (1 - customer.discount / 100)
    const id = 'INV-' + (Math.max(...orders.map((o) => Number(o.id.slice(4)))) + 1)
    setBatches(next)
    setOrders([{ id, customerId: customer.id, customer: customer.name, amount, paid: 0, status: 'Unpaid', fulfilment: 'Pending', date: 'Just now', items: allocations }, ...orders])
    return { ok: true, id, amount, allocations }
  }

  const recordPayment = (id, amt) =>
    setOrders(orders.map((o) => {
      if (o.id !== id) return o
      const paid = Math.min(o.amount, o.paid + amt)
      return { ...o, paid, status: payStatus(paid, o.amount) }
    }))

  const advanceOrder = (id) =>
    setOrders(orders.map((o) => (o.id === id ? { ...o, fulfilment: o.fulfilment === 'Pending' ? 'Packed' : 'Delivered' } : o)))

  return (
    <InventoryContext.Provider value={{ customers, addCustomer, products, batches, orders, addProduct, receiveStock, confirmSale, recordPayment, advanceOrder }}>
      {children}
    </InventoryContext.Provider>
  )
}
