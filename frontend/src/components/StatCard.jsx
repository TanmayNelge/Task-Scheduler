import clsx from 'clsx';

const colorMap = {
  indigo: 'text-indigo-400 bg-indigo-500/10',
  emerald: 'text-emerald-400 bg-emerald-500/10',
  amber: 'text-amber-400 bg-amber-500/10',
  rose: 'text-rose-400 bg-rose-500/10',
  sky: 'text-sky-400 bg-sky-500/10',
};

export default function StatCard({ label, value, icon: Icon, color = 'indigo' }) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 flex items-center justify-between shadow-sm">
      <div>
        <p className="text-sm text-slate-400 mb-1">{label}</p>
        <p className="text-3xl font-semibold text-slate-50">{value ?? 0}</p>
      </div>
      <div className={clsx('p-3 rounded-lg', colorMap[color])}>
        <Icon size={22} />
      </div>
    </div>
  );
}