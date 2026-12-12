import { useState } from 'react'
import Modal, { Field, inputCls } from './Modal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'

export default function ReceiveStockModal({ onClose }) {
  const { products, receiveStock } = useInventory()
  const [f, setF] = useState({ productId: products[0].id, batch: '', qty: '', expiry: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function submit(e) {
    e.preventDefault()
    if (!f.batch.trim() || !(Number(f.qty) > 0) || !f.expiry) return setError('Fill in the batch number, quantity and expiry date.')
    if (new Date(f.expiry) <= new Date()) return setError('The expiry date must be in the future.')
    const res = receiveStock(Number(f.productId), f.batch.trim(), Number(f.qty), f.expiry)
    if (!res.ok) return setError(res.error)
    onClose()
  }

  return (
    <Modal title="Receive stock" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Medicine"><select className={inputCls} value={f.productId} onChange={set('productId')}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Batch no."><input className={inputCls} value={f.batch} onChange={set('batch')} /></Field>
          <Field label="Packs received"><input type="number" min="0" className={inputCls} value={f.qty} onChange={set('qty')} /></Field>
          <Field label="Expiry"><input type="date" className={inputCls} value={f.expiry} onChange={set('expiry')} /></Field>
        </div>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">Cancel</button>
          <button type="submit" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">Add to stock</button>
        </div>
      </form>
    </Modal>
  )
}
