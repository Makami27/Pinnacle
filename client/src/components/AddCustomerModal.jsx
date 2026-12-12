import { useState } from 'react'
import Modal, { Field, inputCls } from './Modal.jsx'
import { useInventory } from '../data/InventoryContext.jsx'

const types = ['Pharmacy', 'Hospital', 'Distributor']

export default function AddCustomerModal({ onClose }) {
  const { addCustomer } = useInventory()
  const [f, setF] = useState({ name: '', type: 'Pharmacy', contact: '', phone: '', address: '', discount: '0' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const discount = Number(f.discount)
    if (!f.name.trim()) return setError('Enter the business name.')
    if (f.phone && !/^\+?[\d\s-]{7,16}$/.test(f.phone.trim())) return setError('Enter a valid phone number, or leave it blank.')
    if (!(discount >= 0 && discount <= 100)) return setError('The discount must be between 0 and 100.')
    const res = addCustomer({ name: f.name.trim(), type: f.type, contact: f.contact.trim(), phone: f.phone.trim(), address: f.address.trim(), discount })
    if (!res.ok) return setError(res.error)
    onClose()
  }

  return (
    <Modal title="Add customer" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Business name"><input className={inputCls} value={f.name} onChange={set('name')} placeholder="e.g. Mercy Pharmacy, Yaba" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type"><select className={inputCls} value={f.type} onChange={set('type')}>{types.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Wholesale discount (%)"><input type="number" min="0" max="100" className={inputCls} value={f.discount} onChange={set('discount')} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact person (optional)"><input className={inputCls} value={f.contact} onChange={set('contact')} /></Field>
          <Field label="Phone (optional)"><input className={inputCls} value={f.phone} onChange={set('phone')} inputMode="tel" /></Field>
        </div>
        <Field label="Address (optional)"><input className={inputCls} value={f.address} onChange={set('address')} /></Field>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">Cancel</button>
          <button type="submit" className="rounded-lg bg-teal px-4 py-2.5 text-sm font-semibold text-white">Save customer</button>
        </div>
      </form>
    </Modal>
  )
}
