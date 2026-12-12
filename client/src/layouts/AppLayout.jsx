import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, ClipboardList, Boxes, Users, BarChart3, MapPin, Menu, X } from 'lucide-react'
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

// Shared by the desktop sidebar and the mobile drawer so the two never drift apart.
function SidebarContent({ pending, onShowBranches }) {
  return (
    <>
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
      <button onClick={onShowBranches} className="mt-auto flex items-center gap-3 rounded-lg bg-navy-2 px-3 py-3 text-left hover:bg-navy-2/80">
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-teal text-sm font-bold">AD</div>
        <div className="text-sm">
          <div className="font-semibold">Admin</div>
          <div className="text-xs text-slate-300">Okota, Lagos · Branches</div>
        </div>
      </button>
    </>
  )
}

export default function AppLayout() {
  const { orders } = useInventory()
  const { pathname } = useLocation()
  const [showBranches, setShowBranches] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const pending = orders.filter((o) => o.fulfilment === 'Pending').length

  // Close the menu and hand focus back to the button that opened it.
  const dismissMenu = useCallback(() => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }, [])

  // Any navigation closes the drawer.
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // While the drawer is open: Escape closes it, the page behind it does not scroll,
  // and it closes itself if the window grows to desktop width.
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') dismissMenu() }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onResize = (e) => { if (e.matches) setMenuOpen(false) }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    closeButtonRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen, dismissMenu])

  const openBranches = () => {
    setMenuOpen(false)
    setShowBranches(true)
  }

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-navy px-4 py-6 text-white lg:flex">
        <SidebarContent pending={pending} onShowBranches={openBranches} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy px-4 py-2 text-white lg:hidden">
        <div className="font-display text-xl font-semibold">Pinnacle</div>
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          className="relative -mr-2 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-navy-2"
        >
          <Menu size={22} aria-hidden="true" />
          {pending > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 text-[10px] font-bold leading-none text-ink">
              {pending}
            </span>
          )}
        </button>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" tabIndex={-1} onClick={dismissMenu} className="absolute inset-0 bg-ink/50" />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            className="animate-drawer-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-navy px-4 py-6 text-white"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={dismissMenu}
              aria-label="Close menu"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-2 hover:text-white"
            >
              <X size={20} aria-hidden="true" />
            </button>
            <SidebarContent pending={pending} onShowBranches={openBranches} />
          </aside>
        </div>
      )}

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

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}
