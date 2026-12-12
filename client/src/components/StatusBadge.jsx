const styles = {
  Healthy: 'bg-emerald-50 text-emerald-800',
  Paid: 'bg-emerald-50 text-emerald-800',
  'Low stock': 'bg-amber-50 text-amber-800',
  Expiring: 'bg-amber-50 text-amber-800',
  Partial: 'bg-amber-50 text-amber-800',
  Pending: 'bg-amber-50 text-amber-800',
  Packed: 'bg-sky-50 text-sky-800',
  Delivered: 'bg-emerald-50 text-emerald-800',
  Good: 'bg-emerald-50 text-emerald-800',
  Expired: 'bg-red-50 text-red-800',
  'Sold out': 'bg-slate-100 text-slate-700',
  Critical: 'bg-red-50 text-red-800',
  Unpaid: 'bg-red-50 text-red-800',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  )
}
