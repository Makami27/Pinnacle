export default function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold">{value}</div>
      {note && <div className="mt-1 text-xs text-muted">{note}</div>}
    </div>
  )
}
