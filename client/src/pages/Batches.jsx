import { Fragment, useState } from 'react'
import { Search, PackagePlus, ChevronDown, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import ReceiveStockModal from '../components/ReceiveStockModal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { daysUntil } from '../utils/inventory.js'

const filters = ['In stock', 'Expiring soon', 'Expired', 'Sold out', 'All']

function batchStatus(b) {
  if (b.qty === 0) return 'Sold out'
  const d = daysUntil(b.expiry)
  if (d <= 0) return 'Expired'
  return d <= 90 ? 'Expiring' : 'Good'
}

export default function Batches() {
  const { products, batches, orders } = useInventory()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('In stock')
  const [open, setOpen] = useState(null)
  const [receiving, setReceiving] = useState(false)

  const rows = batches
    .map((b) => ({ ...b, product: products.find((p) => p.id === b.productId), status: batchStatus(b) }))
    .filter((b) => `${b.batch} ${b.product.name}`.toLowerCase().includes(query.toLowerCase()))
    .filter((b) =>
      filter === 'All' ||
      (filter === 'In stock' && b.qty > 0 && b.status !== 'Expired') ||
      (filter === 'Expiring soon' && b.status === 'Expiring') ||
      (filter === 'Expired' && b.status === 'Expired' && b.qty > 0) ||
      (filter === 'Sold out' && b.status === 'Sold out'))
    .sort((a, b) => a.expiry.localeCompare(b.expiry))

  const soldFrom = (batch) =>
    orders.flatMap((o) => o.items.flatMap((i) => i.parts.filter((p) => p.batch === batch).map((p) => ({ invoice: o.id, customer: o.customer, qty: p.qty }))))

  return (
    <>
      {receiving && <ReceiveStockModal onClose={() => setReceiving(false)} />}
      <PageHeader title="Batches" subtitle="Every batch received, in the order the system sells them: earliest expiry first.">
        <button onClick={() => setReceiving(true)} className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">
          <PackagePlus size={16} aria-hidden="true" /> Receive stock
        </button>
      </PageHeader>
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search batches</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by batch number or medicine" className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm" />
          </label>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter batches">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${filter === f ? 'bg-navy text-white' : 'bg-mist text-muted hover:text-ink'}`}>{f}</button>
            ))}
          </div>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="w-8" /><th className="pb-2 font-medium">Batch</th><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">Packs left</th><th className="pb-2 font-medium">Received</th><th className="pb-2 font-medium">Expiry</th><th className="pb-2 font-medium">Days left</th><th className="pb-2 font-medium">Status</th></tr>
          </thead>
          <tbody>
            {rows.map((b) => {
              const isOpen = open === b.batch
              const sales = isOpen ? soldFrom(b.batch) : []
              return (
                <Fragment key={b.batch}>
                  <tr className="border-t border-line">
                    <td className="py-3"><button onClick={() => setOpen(isOpen ? null : b.batch)} aria-expanded={isOpen} aria-label={`Sales from ${b.batch}`} className="text-muted">{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button></td>
                    <td className="font-medium">{b.batch}</td>
                    <td>{b.product.name}</td>
                    <td className="font-semibold">{b.qty.toLocaleString()}</td>
                    <td className="text-muted">{b.received}</td>
                    <td>{b.expiry}</td>
                    <td>{daysUntil(b.expiry) > 0 ? daysUntil(b.expiry) : '-'}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-mist">
                      <td />
                      <td colSpan={7} className="p-4 text-sm">
                        <div className="mb-1 text-xs font-semibold text-muted">Sold from this batch</div>
                        {sales.length === 0
                          ? <p className="text-muted">No recorded sales from this batch yet.</p>
                          : <ul className="space-y-1">{sales.map((s) => <li key={s.invoice}>{s.qty} packs to {s.customer} <span className="text-muted">({s.invoice})</span></li>)}</ul>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {rows.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-muted">No batches match. Try another filter or search.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  )
}
