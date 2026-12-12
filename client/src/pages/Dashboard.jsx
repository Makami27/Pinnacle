import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { AlertTriangle, CalendarClock } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { revenueByMonth, salesByCustomerType } from '../data/mock.js'
import { naira, nairaShort, fmtDate } from '../utils/format.js'
import { stockOf, statusOf, daysUntil } from '../utils/inventory.js'

const pieColors = ['#0e2a47', '#0b7f76', '#e8a33d']

function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-muted">{note}</div>
    </div>
  )
}

export default function Dashboard() {
  const { products, batches, orders } = useInventory()
  const stockValue = batches.reduce((s, b) => s + b.qty * products.find((p) => p.id === b.productId).cost, 0)
  const outstanding = orders.filter((o) => o.paid < o.amount)
  const outstandingTotal = outstanding.reduce((s, o) => s + (o.amount - o.paid), 0)
  const lowStock = products.filter((p) => ['Low stock', 'Critical'].includes(statusOf(batches, p)))
  const expiring = batches.filter((b) => b.qty > 0 && daysUntil(b.expiry) <= 90).sort((a, b) => a.expiry.localeCompare(b.expiry))

  return (
    <>
      <PageHeader title="Good afternoon, Admin" subtitle="Sales, stock value and receivables across the Okota branch. Sample data.">
        <Link to="/orders/new" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">New order</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue this month" value="₦48.6M" note="+12.4% on last month" />
        <Stat label="Wholesale orders" value={312 + orders.length - 5} note="+8.1% on last month" />
        <Stat label="Stock value (at cost)" value={nairaShort(stockValue)} note={`${batches.reduce((s, b) => s + b.qty, 0).toLocaleString()} packs on hand`} />
        <Stat label="Outstanding payments" value={nairaShort(outstandingTotal)} note={`${outstanding.length} unpaid or part-paid invoices`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Revenue trend (₦ millions)" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueByMonth} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0b7f76" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#0b7f76" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e3e9ef" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5b6b7f' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5b6b7f' }} />
                <Tooltip formatter={(v) => `₦${v}M`} />
                <Area dataKey="lastYear" name="Last year" stroke="#94a3b8" strokeDasharray="5 4" fill="none" strokeWidth={2} />
                <Area dataKey="thisYear" name="This year" stroke="#0b7f76" fill="url(#rev)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Sales by customer type">
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={salesByCustomerType} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={2}>
                  {salesByCustomerType.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1.5 text-sm">
            {salesByCustomerType.map((s, i) => (
              <li key={s.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: pieColors[i] }} />
                  {s.name}
                </span>
                <span className="font-semibold">{s.value}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Recent wholesale orders" className="lg:col-span-2" action={<Link to="/orders" className="text-sm font-semibold text-teal">View all orders</Link>}>
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr><th className="pb-2 font-medium">Invoice</th><th className="pb-2 font-medium">Customer</th><th className="pb-2 font-medium">Amount</th><th className="pb-2 font-medium">Payment</th></tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className="py-3 font-medium">{o.id}</td>
                  <td>{o.customer}<div className="text-xs text-muted">{o.date}</div></td>
                  <td>{naira(o.amount)}</td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>

        <Card title="Inventory alerts" action={<Link to="/stock" className="text-sm font-semibold text-teal">View stock</Link>}>
          <ul className="space-y-3 text-sm">
            {lowStock.map((p) => (
              <li key={p.id}><Link to={`/stock?q=${encodeURIComponent(p.name)}`} className="flex items-start gap-3 hover:underline">
                <AlertTriangle size={16} className="mt-0.5 text-amber" aria-hidden="true" />
                <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{stockOf(batches, p.id)} left, reorder at {p.reorder}</div></div></Link>
              </li>
            ))}
            {expiring.map((b) => (
              <li key={b.batch}><Link to={`/stock?view=batches&q=${b.batch}`} className="flex items-start gap-3 hover:underline">
                <CalendarClock size={16} className="mt-0.5 text-danger" aria-hidden="true" />
                <div><div className="font-medium">{b.batch}</div><div className="text-xs text-muted">Expires {fmtDate(b.expiry)} · {daysUntil(b.expiry)} days</div></div></Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}
