import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { naira } from '../utils/format.js'

const filters = ['All', 'To pack', 'Awaiting payment']
const nextStep = { Pending: 'Mark as packed', Packed: 'Mark as delivered' }

export default function Orders() {
  const { orders, recordPayment, advanceOrder } = useInventory()
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)
  const [amount, setAmount] = useState('')

  const rows = orders.filter((o) =>
    filter === 'All' || (filter === 'To pack' && o.fulfilment !== 'Delivered') || (filter === 'Awaiting payment' && o.paid < o.amount))

  const pay = (o) => {
    const n = Number(amount)
    if (n > 0) { recordPayment(o.id, n); setAmount('') }
  }

  return (
    <>
      <PageHeader title="Orders" subtitle="Pack, deliver and collect payment for every wholesale order.">
        <div className="flex gap-1" role="group" aria-label="Filter orders">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${filter === f ? 'bg-navy text-white' : 'bg-white text-muted hover:text-ink'}`}>{f}</button>
          ))}
        </div>
        <Link to="/orders/new" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">New order</Link>
      </PageHeader>
      <Card>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="w-8" /><th className="pb-2 font-medium">Invoice</th><th className="pb-2 font-medium">Customer</th><th className="pb-2 font-medium">Amount</th><th className="pb-2 font-medium">Balance</th><th className="pb-2 font-medium">Payment</th><th className="pb-2 font-medium">Fulfilment</th></tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              const isOpen = open === o.id
              return (
                <Fragment key={o.id}>
                  <tr className="border-t border-line">
                    <td className="py-3">
                      <button onClick={() => { setOpen(isOpen ? null : o.id); setAmount('') }} aria-expanded={isOpen} aria-label={`Details for ${o.id}`} className="text-muted">
                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </td>
                    <td className="font-medium">{o.id}</td>
                    <td>{o.customer}<div className="text-xs text-muted">{o.date}</div></td>
                    <td>{naira(o.amount)}</td>
                    <td className={o.paid < o.amount ? 'font-semibold' : 'text-muted'}>{naira(o.amount - o.paid)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td><StatusBadge status={o.fulfilment} /></td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-mist">
                      <td />
                      <td colSpan={6} className="p-4">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div>
                            <div className="mb-2 text-xs font-semibold text-muted">Items and batches</div>
                            {o.items.length === 0
                              ? <p className="text-sm text-muted">Item details were not recorded for this older sample order.</p>
                              : <ul className="space-y-1 text-sm">{o.items.map((i) => <li key={i.productId}><b>{i.name}</b> x {i.qty}<div className="text-xs text-muted">{i.parts.map((p) => `${p.qty} from ${p.batch}`).join(' + ')}</div></li>)}</ul>}
                          </div>
                          <div className="space-y-3">
                            {o.fulfilment !== 'Delivered' && (
                              <button onClick={() => advanceOrder(o.id)} className="rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white">{nextStep[o.fulfilment]}</button>
                            )}
                            {o.paid < o.amount ? (
                              <div>
                                <div className="mb-1 text-xs font-semibold text-muted">Record a payment (balance {naira(o.amount - o.paid)})</div>
                                <div className="flex gap-2">
                                  <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payment amount" placeholder="Amount in ₦" className="w-40 rounded-lg border border-line bg-white px-3 py-2 text-sm" />
                                  <button onClick={() => pay(o)} className="rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white">Record payment</button>
                                  <button onClick={() => recordPayment(o.id, o.amount - o.paid)} className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold">Paid in full</button>
                                </div>
                              </div>
                            ) : <p className="text-sm text-emerald-800">Paid in full.</p>}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-muted">Nothing here. Every order in this view is done.</td></tr>}
          </tbody>
        </table>
        </div>
      </Card>
    </>
  )
}
