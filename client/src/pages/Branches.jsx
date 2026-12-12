import { MapPin } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import { branches } from '../data/mock.js'

export default function Branches() {
  return (
    <>
      <PageHeader title="Branches" subtitle="Pinnacle currently operates one branch, in Okota. The others are placeholders." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {branches.map((b) => {
          const active = b.status === 'Active'
          return (
            <Card key={b.id} className={active ? 'border-teal' : 'border-dashed'}>
              <div className="flex items-start justify-between">
                <div className="font-display text-xl font-semibold">{b.name}</div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${active ? 'bg-teal-soft text-teal' : 'bg-mist text-muted'}`}>{b.status}</span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPin size={14} aria-hidden="true" />{b.area}</div>
              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Type</dt><dd>{b.role}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Manager</dt><dd>{b.manager}</dd></div>
              </dl>
            </Card>
          )
        })}
      </div>
    </>
  )
}
