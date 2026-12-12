import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, ClipboardList, Boxes, Users, BarChart3, MapPin } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'
import { branches } from '../data/mock.js'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/stock', label: 'Stock', icon: Boxes },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

export default function AppLayout() {
  const { orders } = useInventory()
  const [showBranches, setShowBranches] = useState(false)
  const pending = orders.filter((o) => o.fulfilment === 'Pending').length

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy px-4 py-6 text-white lg:flex">
        <div className="px-2">
          <div className="font-display text-2xl font-semibold">Pinnacle</div>
          <div className="mt-0.5 text-xs text-teal-200/80">Pharmaceutical wholesale</div>
        </div>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-teal text-white' : 'text-slate-300 hover:bg-navy-2 hover:text-white'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
              {to === '/orders' && pending > 0 && <span className="ml-auto rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-ink">{pending}</span>}
            </NavLink>
          ))}
        </nav>
        <button onClick={() => setShowBranches(true)} className="mt-auto flex items-center gap-3 rounded-lg bg-navy-2 px-3 py-3 text-left hover:bg-navy-2/80">
          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-teal text-sm font-bold">AD</div>
          <div className="text-sm">
            <div className="font-semibold">Admin</div>
            <div className="text-xs text-slate-300">Okota, Lagos · Branches</div>
          </div>
        </button>
      </aside>
      {showBranches && (
        <Modal title="Branches" onClose={() => setShowBranches(false)}>
          <p className="mb-3 text-sm text-muted">Pinnacle currently operates one branch. The others are placeholders.</p>
          <ul className="space-y-2">
            {branches.map((b) => (
              <li key={b.id} className={`flex items-center justify-between rounded-lg border px-4 py-3 ${b.status === 'Active' ? 'border-teal' : 'border-dashed border-line'}`}>
                <div>
                  <div className="font-semibold">{b.name}</div>
                  <div className="flex items-center gap-1 text-xs text-muted"><MapPin size={12} aria-hidden="true" />{b.area} · {b.role}</div>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${b.status === 'Active' ? 'bg-teal-soft text-teal' : 'bg-mist text-muted'}`}>{b.status}</span>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      <main className="mx-auto max-w-7xl p-6 lg:p-8">
        <div className="mb-4 font-display text-xl font-semibold lg:hidden">Pinnacle</div>
        <Outlet />
      </main>
    </div>
  )
}
