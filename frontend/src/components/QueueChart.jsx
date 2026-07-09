import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const COLORS = {
  waiting: '#f59e0b',
  active: '#6366f1',
  completed: '#10b981',
  failed: '#f43f5e',
  delayed: '#38bdf8',
};

export default function QueueChart({ metrics }) {
  const data = Object.entries(metrics || {})
    .filter(([key]) => key !== 'paused')
    .map(([key, value]) => ({ name: key, value, fill: COLORS[key] || '#94a3b8' }));

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5 h-80">
      <h3 className="text-slate-200 font-medium mb-4">Queue State Distribution</h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}