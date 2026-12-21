const TONE_CLASSES = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-violet-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-1 ring-slate-600/15'
};

export default function StatusBadge({ label, tone = 'slate', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone] || TONE_CLASSES.slate} ${className}`}>
      {label}
    </span>
  );
}
