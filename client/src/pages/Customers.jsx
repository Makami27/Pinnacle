import { Fragment, useState } from 'react'
import { Search, Plus, ChevronDown, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Stat from '../components/Stat.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import AddCustomerModal from '../components/AddCustomerModal.jsx'
import { naira, nairaShort } from '../utils/format.js'

const types = ['All', 'Pharmacy', 'Hospital', 'Distributor']

export default function Customers() {
  const { customers, orders } = useInventory()
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [open, setOpen] = useState(null)

  const all = customers.map((c) => {
    const os = orders.filter((o) => o.customerId === c.id)
    return { ...c, os, total: os.reduce((s, o) => s + o.amount, 0), outstanding: os.reduce((s, o) => s + (o.amount - o.paid), 0) }
  })
  const rows = all
    .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    .filter((c) => type === 'All' || c.type === type)

  return (
    <>
      <PageHeader title="Customers" subtitle="Pharmacies, hospitals and distributors, with their order history and balances.">
        <button onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} aria-hidden="true" /> Add customer</button>
      </PageHeader>
      {adding && <AddCustomerModal onClose={() => setAdding(false)} />}
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Customers" value={all.length} />
        <Stat label="Total purchased" value={nairaShort(all.reduce((s, c) => s + c.total, 0))} note="Across orders on record" />
        <Stat label="Outstanding" value={nairaShort(all.reduce((s, c) => s + c.outstanding, 0))} note="Unpaid balances" />
        <Stat label="Owing money" value={all.filter((c) => c.outstanding > 0).length} note="customers with a balance" />
      </div>
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search customers</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers" className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm" />
          </label>
          <div className="flex gap-1" role="group" aria-label="Filter by type">
            {types.map((t) => (
              <button key={t} onClick={() => setType(t)} aria-pressed={type === t}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${type === t ? 'bg-navy text-white' : 'bg-mist text-muted hover:text-ink'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="w-8" /><th className="pb-2 font-medium">Customer</th><th className="pb-2 font-medium">Discount</th><th className="pb-2 font-medium">Orders</th><th className="pb-2 font-medium">Total purchased</th><th className="pb-2 font-medium">Outstanding</th><th className="pb-2 font-medium">Last order</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const isOpen = open === c.id
              return (
                <Fragment key={c.id}>
                  <tr className="border-t border-line">
                    <td className="py-3"><button onClick={() => setOpen(isOpen ? null : c.id)} aria-expanded={isOpen} aria-label={`Order history for ${c.name}`} className="text-muted">{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button></td>
                    <td><div className="font-medium">{c.name}</div><div className="text-xs text-muted">{c.type}</div></td>
                    <td>{c.discount}%</td>
                    <td>{c.os.length}</td>
                    <td>{naira(c.total)}</td>
                    <td className={c.outstanding > 0 ? 'font-semibold text-danger' : 'text-muted'}>{naira(c.outstanding)}</td>
                    <td className="text-muted">{c.os[0]?.date ?? 'No orders yet'}</td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-mist">
                      <td />
                      <td colSpan={6} className="p-4">
                        <p className="mb-3 text-sm text-muted">{[c.contact, c.phone, c.address].filter(Boolean).join(' · ') || 'No contact details saved.'}</p>
                        {c.os.length === 0 ? <p className="text-sm text-muted">This customer has not placed an order yet.</p> : (
                          <table className="w-full text-sm">
                            <thead className="text-left text-xs text-muted"><tr><th className="pb-1 font-medium">Invoice</th><th className="pb-1 font-medium">Date</th><th className="pb-1 font-medium">Amount</th><th className="pb-1 font-medium">Payment</th><th className="pb-1 font-medium">Fulfilment</th></tr></thead>
                            <tbody>{c.os.map((o) => (
                              <tr key={o.id}><td className="py-1.5 font-medium">{o.id}</td><td className="text-muted">{o.date}</td><td>{naira(o.amount)}</td><td><StatusBadge status={o.status} /></td><td><StatusBadge status={o.fulfilment} /></td></tr>
                            ))}</tbody>
                          </table>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-muted">No customers match your search.</td></tr>}
          </tbody>
        </table>
        </div>
      </Card>
    </>
  )
}
