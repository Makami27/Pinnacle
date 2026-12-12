import { Fragment, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { daysUntil, batchStatus, salesFromBatch } from '../utils/inventory.js'

const filters = ['In stock', 'Expiring soon', 'Expired', 'Sold out', 'All']

export default function BatchesView({ query }) {
  const { products, batches, orders } = useInventory()
  const [filter, setFilter] = useState('In stock')
  const [open, setOpen] = useState(null)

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

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">Sorted by earliest expiry, the order the system sells them (FEFO).</p>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter batches">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === f ? 'bg-navy text-white' : 'bg-mist text-muted hover:text-ink'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="text-left text-xs text-muted">
          <tr><th className="w-8" /><th className="pb-2 font-medium">Batch</th><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">Packs left</th><th className="pb-2 font-medium">Received</th><th className="pb-2 font-medium">Expiry</th><th className="pb-2 font-medium">Days left</th><th className="pb-2 font-medium">Status</th></tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const isOpen = open === b.batch
            const sales = isOpen ? salesFromBatch(orders, b.batch) : []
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
      </div>
    </>
  )
}
