import { useState } from 'react'
import { Search, Plus } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import AddMedicineModal from '../components/AddMedicineModal.jsx'
import { stockOf, nearestBatch } from '../utils/inventory.js'
import { naira, fmtDate } from '../utils/format.js'

export default function Products() {
  const { products, batches } = useInventory()
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')

  const rows = products
    .filter((p) => `${p.name} ${p.category} ${p.sku}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name)
      : sort === 'stock' ? stockOf(batches, a.id) - stockOf(batches, b.id)
      : b.wholesale - a.wholesale)

  return (
    <>
      <PageHeader title="Products" subtitle={`${products.length} medicines in the catalogue`}>
        <button onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">
          <Plus size={16} aria-hidden="true" /> Add medicine
        </button>
      </PageHeader>
      {adding && <AddMedicineModal onClose={() => setAdding(false)} />}
      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, category or SKU" className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm" />
          </label>
          <label className="text-sm text-muted">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-2 text-ink">
              <option value="name">Sort: Name</option>
              <option value="stock">Sort: Stock (lowest first)</option>
              <option value="price">Sort: Price (highest first)</option>
            </select>
          </label>
        </div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="pb-2 font-medium">Medicine</th><th className="pb-2 font-medium">In stock</th><th className="pb-2 font-medium">Batches</th><th className="pb-2 font-medium">Cost</th><th className="pb-2 font-medium">Wholesale</th><th className="pb-2 font-medium">Margin</th><th className="pb-2 font-medium">Next expiry</th></tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const next = nearestBatch(batches, p.id)
              return (
                <tr key={p.id} className="border-t border-line">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-teal-soft font-bold text-teal">{p.name[0]}</div>
                      <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.sku} · {p.category} · {p.form}</div></div>
                    </div>
                  </td>
                  <td className="font-semibold">{stockOf(batches, p.id).toLocaleString()}</td>
                  <td>{batches.filter((b) => b.productId === p.id && b.qty > 0).length}</td>
                  <td>{naira(p.cost)}</td>
                  <td className="font-semibold">{naira(p.wholesale)}</td>
                  <td className="text-emerald-800">{Math.round(((p.wholesale - p.cost) / p.wholesale) * 100)}%</td>
                  <td>{next ? fmtDate(next.expiry) : '-'}</td>
                </tr>
              )
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-muted">No products match your search.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  )
}
