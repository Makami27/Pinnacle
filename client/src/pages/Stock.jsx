import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Plus, PackagePlus, ChevronDown, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import BatchesView from '../components/BatchesView.jsx'
import AddMedicineModal from '../components/AddMedicineModal.jsx'
import ReceiveStockModal from '../components/ReceiveStockModal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { stockOf, statusOf, nearestBatch, daysUntil, batchStatus, salesFromBatch } from '../utils/inventory.js'
import { naira, fmtDate } from '../utils/format.js'

const filters = ['All', 'Low stock', 'Expiring']

function MedicinesView({ query }) {
  const { products, batches, orders } = useInventory()
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)

  const rows = products
    .map((p) => ({ p, stock: stockOf(batches, p.id), next: nearestBatch(batches, p.id), status: statusOf(batches, p) }))
    .filter(({ p }) => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(query.toLowerCase()))
    .filter(({ status, next }) =>
      filter === 'All' ||
      (filter === 'Low stock' && ['Low stock', 'Critical'].includes(status)) ||
      (filter === 'Expiring' && next && daysUntil(next.expiry) <= 90))

  return (
    <>
      <div className="mb-4 flex justify-end gap-1" role="group" aria-label="Filter medicines">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${filter === f ? 'bg-navy text-white' : 'bg-mist text-muted hover:text-ink'}`}>{f}</button>
        ))}
      </div>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="text-left text-xs text-muted">
          <tr><th className="w-8" /><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">In stock</th><th className="pb-2 font-medium">Next expiry</th><th className="pb-2 font-medium">Wholesale price</th><th className="pb-2 font-medium">Status</th></tr>
        </thead>
        <tbody>
          {rows.map(({ p, stock, next, status }) => {
            const isOpen = open === p.id
            const mine = batches.filter((b) => b.productId === p.id).sort((a, b) => a.expiry.localeCompare(b.expiry))
            return (
              <Fragment key={p.id}>
                <tr className="border-t border-line">
                  <td className="py-3"><button onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen} aria-label={`Details for ${p.name}`} className="text-muted">{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button></td>
                  <td><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.sku} · {p.category} · {p.form}</div></td>
                  <td className="font-semibold">{stock.toLocaleString()}</td>
                  <td>{next ? fmtDate(next.expiry) : '-'}</td>
                  <td>{naira(p.wholesale)}</td>
                  <td><StatusBadge status={status} /></td>
                </tr>
                {isOpen && (
                  <tr className="bg-mist">
                    <td />
                    <td colSpan={5} className="p-4">
                      <div className="mb-4 grid gap-3 text-sm sm:grid-cols-4">
                        <div><div className="text-xs text-muted">Cost price</div>{naira(p.cost)}</div>
                        <div><div className="text-xs text-muted">Wholesale price</div>{naira(p.wholesale)}</div>
                        <div><div className="text-xs text-muted">Margin</div>{Math.round(((p.wholesale - p.cost) / p.wholesale) * 100)}%</div>
                        <div><div className="text-xs text-muted">Reorder level</div>{p.reorder}</div>
                      </div>
                      <div className="mb-1 text-xs font-semibold text-muted">Batches, earliest expiry first</div>
                      {mine.length === 0 ? <p className="text-sm text-muted">No stock received yet. Use Receive stock to add the first batch.</p> : (
                        <table className="w-full text-sm">
                          <thead className="text-left text-xs text-muted"><tr><th className="pb-1 font-medium">Batch</th><th className="pb-1 font-medium">Packs left</th><th className="pb-1 font-medium">Received</th><th className="pb-1 font-medium">Expiry</th><th className="pb-1 font-medium">Status</th></tr></thead>
                          <tbody>
                            {mine.map((b) => {
                              const sales = salesFromBatch(orders, b.batch)
                              return (
                                <Fragment key={b.batch}>
                                  <tr><td className="py-1.5 font-medium">{b.batch}</td><td>{b.qty.toLocaleString()}</td><td className="text-muted">{b.received}</td><td>{fmtDate(b.expiry)}</td><td><StatusBadge status={batchStatus(b)} /></td></tr>
                                  {sales.length > 0 && <tr><td colSpan={5} className="pb-2 text-xs text-muted">Sold: {sales.map((s) => `${s.qty} to ${s.customer} (${s.invoice})`).join(', ')}</td></tr>}
                                </Fragment>
                              )
                            })}
                          </tbody>
                        </table>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
          {rows.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-muted">No medicines match. Clear the search or filter, or add a new medicine.</td></tr>}
        </tbody>
      </table>
      </div>
    </>
  )
}

export default function Stock() {
  const [params] = useSearchParams()
  const [view, setView] = useState(params.get('view') === 'batches' ? 'batches' : 'medicines')
  const [query, setQuery] = useState(params.get('q') || '')
  const [modal, setModal] = useState(null)

  return (
    <>
      {modal === 'receive' && <ReceiveStockModal onClose={() => setModal(null)} />}
      {modal === 'add' && <AddMedicineModal onClose={() => setModal(null)} />}
      <PageHeader title="Stock" subtitle="Every medicine, its batches and its expiry dates.">
        <button onClick={() => setModal('receive')} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold"><PackagePlus size={16} aria-hidden="true" /> Receive stock</button>
        <button onClick={() => setModal('add')} className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} aria-hidden="true" /> Add medicine</button>
      </PageHeader>
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search stock</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={view === 'medicines' ? 'Search by name, SKU or category' : 'Search by batch number or medicine'} className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm" />
          </label>
          <div className="flex rounded-lg bg-mist p-1" role="group" aria-label="View">
            {[['medicines', 'Medicines'], ['batches', 'Batches']].map(([k, label]) => (
              <button key={k} onClick={() => setView(k)} aria-pressed={view === k}
                className={`rounded-md px-4 py-1.5 text-sm font-semibold ${view === k ? 'bg-white shadow-sm' : 'text-muted'}`}>{label}</button>
            ))}
          </div>
        </div>
        {view === 'medicines' ? <MedicinesView query={query} /> : <BatchesView query={query} />}
      </Card>
    </>
  )
}
