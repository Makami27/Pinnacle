export const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG')
export const nairaShort = (n) => (n >= 1e6 ? `₦${(n / 1e6).toFixed(1)}M` : naira(n))
export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
