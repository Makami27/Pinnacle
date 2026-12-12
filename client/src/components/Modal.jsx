import { X } from 'lucide-react'

export const inputCls = 'mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-normal'

export function Field({ label, children }) {
  return <label className="block text-sm font-medium">{label}{children}</label>
}

export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
