import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Stat from '../components/Stat.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { revenueByMonth, bestSellers } from '../data/mock.js'
import { naira, nairaShort, fmtDate } from '../utils/format.js'
import { stockOf, daysUntil } from '../utils/inventory.js'

const tabs = ['Sales', 'Inventory value', 'Expiring stock', 'Customer balances']
const th = 'pb-2 font-medium'
const axis = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: '#5b6b7f' } }

function Sales({ products, orders }) {
  const thisYear = revenueByMonth.reduce((s, m) => s + m.thisYear, 0)
  const lastYear = revenueByMonth.reduce((s, m) => s + m.lastYear, 0)
  const sold = {}
  bestSellers.forEach((b) => { sold[b.name] = b.packs })
  orders.forEach((o) => o.items.forEach((i) => { sold[i.name] = (sold[i.name] || 0) + i.qty }))
  const top = Object.entries(sold)
    .map(([name, packs]) => ({ name, packs, revenue: packs * (products.find((p) => p.name === name)?.wholesale || 0) }))
    .sort((a, b) => b.packs - a.packs).slice(0, 6)

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue this year" value={`₦${thisYear}M`} note="Sample figures" />
        <Stat label="Revenue last year" value={`₦${lastYear}M`} note="Sample figures" />
        <Stat label="Growth" value={`+${Math.round((thisYear / lastYear - 1) * 100)}%`} note="Year on year" />
      </div>
      <Card title="Monthly sales (₦ millions)" className="mt-4">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByMonth} margin={{ left: -16 }}>
              <CartesianGrid stroke="#e3e9ef" vertical={false} />
              <XAxis dataKey="month" {...axis} /><YAxis {...axis} />
              <Tooltip formatter={(v) => `₦${v}M`} /><Legend />
              <Bar dataKey="lastYear" name="Last year" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="thisYear" name="This year" fill="#0b7f76" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card title="Best-selling medicines" className="mt-4">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted"><tr><th className={th}>Medicine</th><th className={th}>Packs sold</th><th className={th}>Revenue</th></tr></thead>
          <tbody>{top.map((t) => <tr key={t.name} className="border-t border-line"><td className="py-3 font-medium">{t.name}</td><td>{t.packs.toLocaleString()}</td><td>{naira(t.revenue)}</td></tr>)}</tbody>
        </table>
        </div>
        <p className="mt-3 text-xs text-muted">Sample 30-day baseline plus any orders created in this session.</p>
      </Card>
    </>
  )
}

function InventoryValue({ products, batches }) {
  const rows = products.map((p) => {
    const s = stockOf(batches, p.id)
    return { p, s, cost: s * p.cost, sale: s * p.wholesale }
  })
  const cost = rows.reduce((t, r) => t + r.cost, 0)
  const sale = rows.reduce((t, r) => t + r.sale, 0)
  const byCat = Object.entries(rows.reduce((m, r) => ({ ...m, [r.p.category]: (m[r.p.category] || 0) + r.cost }, {})))
    .map(([category, v]) => ({ category, value: Number((v / 1e6).toFixed(2)) }))

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Stock value at cost" value={nairaShort(cost)} />
        <Stat label="Value at wholesale prices" value={nairaShort(sale)} />
        <Stat label="Potential gross margin" value={nairaShort(sale - cost)} note={`${Math.round(((sale - cost) / sale) * 100)}% of wholesale value`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Valuation by medicine" className="lg:col-span-2">
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted"><tr><th className={th}>Medicine</th><th className={th}>Packs</th><th className={th}>At cost</th><th className={th}>At wholesale</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.p.id} className="border-t border-line"><td className="py-3 font-medium">{r.p.name}</td><td>{r.s.toLocaleString()}</td><td>{naira(r.cost)}</td><td>{naira(r.sale)}</td></tr>)}</tbody>
          </table>
          </div>
        </Card>
        <Card title="Cost value by category (₦M)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCat} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke="#e3e9ef" horizontal={false} />
                <XAxis type="number" {...axis} /><YAxis type="category" dataKey="category" width={90} {...axis} />
                <Tooltip formatter={(v) => `₦${v}M`} />
                <Bar dataKey="value" fill="#0e2a47" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </>
  )
}

function Expiring({ products, batches }) {
  const items = batches.filter((b) => b.qty > 0).map((b) => {
    const p = products.find((x) => x.id === b.productId)
    return { ...b, p, days: daysUntil(b.expiry), value: b.qty * p.cost }
  })
  const buckets = [
    ['Already expired', (d) => d <= 0], ['Within 30 days', (d) => d > 0 && d <= 30],
    ['31 to 90 days', (d) => d > 30 && d <= 90], ['91 to 180 days', (d) => d > 90 && d <= 180],
  ].map(([label, test]) => {
    const inB = items.filter((i) => test(i.days))
    return { label, count: inB.length, value: inB.reduce((s, i) => s + i.value, 0) }
  })
  const list = items.filter((i) => i.days <= 180).sort((a, b) => a.expiry.localeCompare(b.expiry))

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {buckets.map((b) => <Stat key={b.label} label={b.label} value={nairaShort(b.value)} note={`${b.count} batch${b.count === 1 ? '' : 'es'}, at cost`} />)}
      </div>
      <Card title="Batches expiring within 6 months" className="mt-4">
        {list.length === 0 ? <p className="py-6 text-center text-sm text-muted">No batches expire in the next 6 months.</p> : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted"><tr><th className={th}>Batch</th><th className={th}>Medicine</th><th className={th}>Packs</th><th className={th}>Expiry</th><th className={th}>Days left</th><th className={th}>Value at cost</th></tr></thead>
            <tbody>{list.map((i) => (
              <tr key={i.batch} className="border-t border-line"><td className="py-3 font-medium">{i.batch}</td><td>{i.p.name}</td><td>{i.qty}</td><td>{fmtDate(i.expiry)}</td><td className={i.days <= 90 ? 'font-semibold text-danger' : ''}>{i.days > 0 ? i.days : 'Expired'}</td><td>{naira(i.value)}</td></tr>
            ))}</tbody>
          </table>
          </div>
        )}
      </Card>
    </>
  )
}

function Balances({ customers, orders }) {
  const rows = customers.map((c) => {
    const os = orders.filter((o) => o.customerId === c.id && o.paid < o.amount)
    return { c, open: os.length, owed: os.reduce((s, o) => s + (o.amount - o.paid), 0) }
  }).filter((r) => r.owed > 0).sort((a, b) => b.owed - a.owed)
  const total = rows.reduce((s, r) => s + r.owed, 0)

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Total outstanding" value={nairaShort(total)} />
        <Stat label="Customers owing" value={rows.length} />
      </div>
      <Card title="Who owes what" className="mt-4">
        {rows.length === 0 ? <p className="py-6 text-center text-sm text-muted">No outstanding balances. Every order is paid.</p> : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted"><tr><th className={th}>Customer</th><th className={th}>Open invoices</th><th className={th}>Balance</th><th className={`${th} w-1/3`}>Share of total</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.c.id} className="border-t border-line">
                <td className="py-3"><div className="font-medium">{r.c.name}</div><div className="text-xs text-muted">{r.c.type}</div></td>
                <td>{r.open}</td><td className="font-semibold">{naira(r.owed)}</td>
                <td><div className="flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-mist"><div className="h-2 rounded-full bg-teal" style={{ width: `${(r.owed / total) * 100}%` }} /></div><span className="w-10 text-xs text-muted">{Math.round((r.owed / total) * 100)}%</span></div></td>
              </tr>
            ))}</tbody>
          </table>
          </div>
        )}
      </Card>
    </>
  )
}

export default function Reports() {
  const { customers, products, batches, orders } = useInventory()
  const [tab, setTab] = useState(tabs[0])
  return (
    <>
      <PageHeader title="Reports" subtitle="Sales, stock value, expiry exposure and customer balances. Sample data.">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Report">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === t ? 'bg-navy text-white' : 'bg-white text-muted hover:text-ink'}`}>{t}</button>
          ))}
        </div>
      </PageHeader>
      {tab === 'Sales' && <Sales products={products} orders={orders} />}
      {tab === 'Inventory value' && <InventoryValue products={products} batches={batches} />}
      {tab === 'Expiring stock' && <Expiring products={products} batches={batches} />}
      {tab === 'Customer balances' && <Balances customers={customers} orders={orders} />}
    </>
  )
}
