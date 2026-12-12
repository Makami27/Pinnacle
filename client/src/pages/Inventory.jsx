import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, PackagePlus, Pill } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import ReceiveStockModal from '../components/ReceiveStockModal.jsx'
import { stockOf, statusOf, nearestBatch, daysUntil } from '../utils/inventory.js'
import { fmtDate } from '../utils/format.js'

const filters = ['All', 'Low stock', 'Expiring']

export default function Inventory() {
  const { products, batches } = useInventory()
  const [receiving, setReceiving] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')

  const rows = products
    .map((p) => ({ p, stock: stockOf(batches, p.id), next: nearestBatch(batches, p.id), status: statusOf(batches, p) }))
    .filter(({ p }) => p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase()))
    .filter(({ status, next }) =>
      filter === 'All' ||
      (filter === 'Low stock' && ['Low stock', 'Critical'].includes(status)) ||
      (filter === 'Expiring' && next && daysUntil(next.expiry) <= 90))

  const expiringBatches = batches.filter((b) => b.qty > 0 && daysUntil(b.expiry) <= 90).length
  const lowCount = products.filter((p) => ['Low stock', 'Critical'].includes(statusOf(batches, p))).length

  return (
    <>
      {receiving && <ReceiveStockModal onClose={() => setReceiving(false)} />}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-navy to-teal p-7 text-white">
        <Pill size={150} className="absolute -right-6 -top-6 rotate-45 text-white/10" aria-hidden="true" />
        <h1 className="font-display text-3xl font-semibold">Inventory</h1>
        <p className="mt-1 max-w-xl text-sm text-teal-50">Track stock by batch, watch expiry dates and see what needs reordering at the Okota branch.</p>
        <button onClick={() => setReceiving(true)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-navy">
          <PackagePlus size={16} aria-hidden="true" /> Receive stock
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Stock by medicine" className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="relative flex-1">
              <span className="sr-only">Search medicines</span>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or SKU" className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm" />
            </label>
            <div className="flex gap-1" role="group" aria-label="Filter">
              {filters.map((f) => (
                <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${filter === f ? 'bg-navy text-white' : 'bg-mist text-muted hover:text-ink'}`}>{f}</button>
              ))}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">Stock</th><th className="pb-2 font-medium">Reorder</th><th className="pb-2 font-medium">Next expiry</th><th className="pb-2 font-medium">Status</th></tr>
            </thead>
            <tbody>
              {rows.map(({ p, stock, next, status }) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="py-3"><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.form} · {next?.batch}</div></td>
                  <td className="font-semibold">{stock.toLocaleString()}</td>
                  <td className="text-muted">{p.reorder}</td>
                  <td>{next ? fmtDate(next.expiry) : '-'}</td>
                  <td><StatusBadge status={status} /></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted">No medicines match. Clear the search or filter.</td></tr>}
            </tbody>
          </table>
        </Card>

        <div className="space-y-4">
          <Card title="Low-stock medicines">
            <div className="font-display text-3xl font-semibold text-amber">{lowCount}</div>
            <p className="mt-1 text-sm text-muted">below their reorder level</p>
            <button onClick={() => setFilter('Low stock')} className="mt-4 w-full rounded-lg bg-amber px-4 py-2.5 text-sm font-semibold text-ink">Show low stock</button>
          </Card>
          <Card title="Expiry alerts">
            <div className="font-display text-3xl font-semibold text-danger">{expiringBatches}</div>
            <p className="mt-1 text-sm text-muted">batches expire within 90 days</p>
            <button onClick={() => setFilter('Expiring')} className="mt-4 w-full rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white">Show expiring</button>
          </Card>
          <Card title="Sell stock">
            <p className="text-sm text-muted">Orders take the earliest-expiring batch first.</p>
            <Link to="/sales/new" className="mt-3 block rounded-lg bg-teal px-4 py-2.5 text-center text-sm font-semibold text-white">New wholesale order</Link>
          </Card>
        </div>
      </div>
    </>
  )
}
