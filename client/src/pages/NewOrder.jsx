import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2, CheckCircle2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { allocateFEFO, stockOf } from '../utils/inventory.js'
import { naira } from '../utils/format.js'

export default function NewOrder() {
  const { customers, products, batches, confirmSale } = useInventory()
  const [customerId, setCustomerId] = useState(customers[0].id)
  const [lines, setLines] = useState([])
  const [query, setQuery] = useState('')
  const [done, setDone] = useState(null)

  const customer = customers.find((c) => c.id === Number(customerId))
  const matches = query ? products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()) && !lines.some((l) => l.productId === p.id)) : []

  const priced = lines.map((l) => {
    const p = products.find((x) => x.id === l.productId)
    return { ...l, p, alloc: allocateFEFO(batches, l.productId, l.qty), total: l.qty * p.wholesale }
  })
  const subtotal = priced.reduce((s, l) => s + l.total, 0)
  const discount = (subtotal * customer.discount) / 100
  const total = subtotal - discount
  const canConfirm = priced.length > 0 && priced.every((l) => l.qty > 0 && l.alloc.ok)

  const addLine = (p) => { setLines([...lines, { productId: p.id, qty: 1 }]); setQuery('') }
  const setQty = (id, qty) => setLines(lines.map((l) => (l.productId === id ? { ...l, qty: Math.max(0, Number(qty) || 0) } : l)))
  const removeLine = (id) => setLines(lines.filter((l) => l.productId !== id))

  function confirm() {
    const result = confirmSale(customer, lines)
    if (result.ok) { setDone(result); setLines([]) }
  }

  if (done) {
    return (
      <Card className="mx-auto mt-10 max-w-lg text-center">
        <CheckCircle2 size={44} className="mx-auto text-teal" aria-hidden="true" />
        <h1 className="mt-3 font-display text-2xl font-semibold">Sale confirmed</h1>
        <p className="mt-1 text-sm text-muted">{done.id} for {customer.name} · {naira(done.amount)} · Unpaid</p>
        <ul className="mt-4 space-y-1 text-left text-sm">
          {done.allocations.map((a) => (
            <li key={a.productId}><b>{products.find((p) => p.id === a.productId).name}</b>: {a.parts.map((x) => `${x.qty} from ${x.batch}`).join(', ')}</li>
          ))}
        </ul>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/orders" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">View in orders</Link>
          <button onClick={() => setDone(null)} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">Create another</button>
        </div>
      </Card>
    )
  }

  return (
    <>
      <Link to="/orders" className="mb-3 inline-block text-sm font-semibold text-teal">Back to orders</Link>
      <PageHeader title="Create wholesale order" subtitle="Stock is allocated from the earliest-expiring batch first (FEFO)." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">Customer
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 font-normal">
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <div className="text-sm"><div className="font-medium">Pricing</div><div className="mt-1 rounded-lg bg-teal-soft px-3 py-2 text-teal">{customer.type} · {customer.discount}% wholesale discount</div></div>
          </div>

          <div className="relative">
            <label className="block">
              <span className="sr-only">Add medicine</span>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to add a medicine" className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm" />
            </label>
            {matches.length > 0 && (
              <ul className="absolute z-10 mt-1 w-full rounded-lg border border-line bg-white shadow-lg">
                {matches.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => addLine(p)} className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-mist">
                      <span>{p.name}</span><span className="text-xs text-muted">{stockOf(batches, p.id)} in stock · {naira(p.wholesale)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {priced.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">No medicines yet. Search above to add the first one.</p>
          ) : (
            <div className="overflow-x-auto">
            <table className="mt-4 w-full text-sm">
              <thead className="text-left text-xs text-muted"><tr><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">Price</th><th className="pb-2 font-medium">Packs</th><th className="pb-2 text-right font-medium">Total</th><th /></tr></thead>
              <tbody>
                {priced.map((l) => (
                  <tr key={l.productId} className="border-t border-line align-top">
                    <td className="py-3">
                      <div className="font-medium">{l.p.name}</div>
                      {l.alloc.ok
                        ? <div className="text-xs text-muted">FEFO: {l.alloc.parts.map((x) => `${x.qty} from ${x.batch}`).join(' + ')}</div>
                        : <div className="text-xs font-semibold text-danger">Short by {l.alloc.short}. Only {stockOf(batches, l.productId)} in stock.</div>}
                    </td>
                    <td className="py-3">{naira(l.p.wholesale)}</td>
                    <td className="py-3"><input type="number" min="0" aria-label={`Packs of ${l.p.name}`} value={l.qty} onChange={(e) => setQty(l.productId, e.target.value)} className="w-20 rounded-lg border border-line px-2 py-1.5" /></td>
                    <td className="py-3 text-right font-semibold">{naira(l.total)}</td>
                    <td className="py-3 pl-2"><button onClick={() => removeLine(l.productId)} aria-label={`Remove ${l.p.name}`} className="text-muted hover:text-danger"><Trash2 size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </Card>

        <Card title="Order summary" className="h-fit">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{naira(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount ({customer.discount}%)</dt><dd>-{naira(discount)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd>{naira(total)}</dd></div>
          </dl>
          <button onClick={confirm} disabled={!canConfirm} className="mt-5 w-full rounded-lg bg-teal px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Confirm sale and create invoice</button>
          {!canConfirm && <p className="mt-2 text-xs text-muted">Add at least one medicine with enough stock to confirm.</p>}
        </Card>
      </div>
    </>
  )
}
