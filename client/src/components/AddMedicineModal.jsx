import { useState } from 'react'
import Modal, { Field, inputCls } from './Modal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'

const forms = ['Tablet', 'Capsule', 'Injection', 'Syrup', 'Powder', 'Cream']

export default function AddMedicineModal({ onClose }) {
  const { products, addProduct } = useInventory()
  const [f, setF] = useState({ name: '', form: 'Tablet', category: '', cost: '', wholesale: '', reorder: '', batch: '', qty: '', expiry: '' })
  const [error, setError] = useState('')
  const [showStock, setShowStock] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const cost = Number(f.cost), wholesale = Number(f.wholesale), reorder = Number(f.reorder)
    if (!f.name.trim() || !f.category.trim()) return setError('Enter the medicine name and category.')
    if (products.some((p) => p.name.toLowerCase() === f.name.trim().toLowerCase())) return setError('This medicine is already in the catalogue.')
    if (!(cost > 0) || !(wholesale > 0) || !(reorder >= 0)) return setError('Enter a cost price, a wholesale price and a reorder level.')
    if (wholesale < cost) return setError('The wholesale price is lower than the cost price.')
    const hasStock = showStock && (f.batch || f.qty || f.expiry)
    let firstBatch = null
    if (hasStock) {
      if (!f.batch.trim() || !(Number(f.qty) > 0) || !f.expiry) return setError('For opening stock, fill in the batch number, quantity and expiry date.')
      if (new Date(f.expiry) <= new Date()) return setError('The expiry date must be in the future.')
      firstBatch = { batch: f.batch.trim(), qty: Number(f.qty), expiry: f.expiry }
    }
    const res = addProduct({ name: f.name.trim(), form: f.form, category: f.category.trim(), cost, wholesale, reorder }, firstBatch)
    if (!res.ok) return setError(res.error)
    onClose()
  }

  return (
    <Modal title="Add medicine" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Name and strength"><input className={inputCls} value={f.name} onChange={set('name')} placeholder="e.g. Ibuprofen 400mg" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Form"><select className={inputCls} value={f.form} onChange={set('form')}>{forms.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Category"><input className={inputCls} value={f.category} onChange={set('category')} placeholder="e.g. Analgesic" /></Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Cost price (₦)"><input type="number" min="0" className={inputCls} value={f.cost} onChange={set('cost')} /></Field>
          <Field label="Wholesale (₦)"><input type="number" min="0" className={inputCls} value={f.wholesale} onChange={set('wholesale')} /></Field>
          <Field label="Reorder level"><input type="number" min="0" className={inputCls} value={f.reorder} onChange={set('reorder')} /></Field>
        </div>
        {!showStock ? (
          <button type="button" onClick={() => setShowStock(true)} className="text-sm font-semibold text-teal">+ Add opening stock</button>
        ) : (
        <div className="rounded-lg bg-mist p-3">
          <div className="mb-2 text-sm font-semibold">Opening stock (optional)</div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Batch no."><input className={inputCls} value={f.batch} onChange={set('batch')} /></Field>
            <Field label="Quantity"><input type="number" min="0" className={inputCls} value={f.qty} onChange={set('qty')} /></Field>
            <Field label="Expiry"><input type="date" className={inputCls} value={f.expiry} onChange={set('expiry')} /></Field>
          </div>
        </div>
        )}
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">Cancel</button>
          <button type="submit" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">Save medicine</button>
        </div>
      </form>
    </Modal>
  )
}
