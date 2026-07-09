import { RefreshCw, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { retryJob, deleteJob } from '../services/api';

const stateBadge = {
  waiting: 'bg-amber-500/10 text-amber-400',
  active: 'bg-indigo-500/10 text-indigo-400',
  completed: 'bg-emerald-500/10 text-emerald-400',
  failed: 'bg-rose-500/10 text-rose-400',
  delayed: 'bg-sky-500/10 text-sky-400',
};

export default function JobTable({ jobs, activeState, onChangeState, onRefresh }) {
  const handleRetry = async (id) => {
    try {
      await retryJob(id);
      toast.success('Job re-queued');
      onRefresh?.();
    } catch {
      toast.error('Retry failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteJob(id);
      toast.success('Job removed');
      onRefresh?.();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-200 font-medium">Jobs</h3>
        <div className="flex gap-1">
          {['waiting', 'active', 'completed', 'failed'].map((s) => (
            <button
              key={s}
              onClick={() => onChangeState(s)}
              className={clsx(
                'text-xs px-3 py-1 rounded-full capitalize transition-colors',
                activeState === s ? 'bg-accent text-white' : 'bg-surface text-slate-400 hover:text-slate-200'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400 border-b border-surface-border">
              <th className="py-2 pr-4">Job ID</th>
              <th className="py-2 pr-4">Type</th>
              <th className="py-2 pr-4">State</th>
              <th className="py-2 pr-4">Progress</th>
              <th className="py-2 pr-4">Attempts</th>
              <th className="py-2 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500">
                  No jobs in "{activeState}"
                </td>
              </tr>
            )}
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-surface-border/50">
                <td className="py-2 pr-4 font-mono text-slate-400">{job.id.slice(0, 10)}</td>
                <td className="py-2 pr-4 text-slate-200">{job.name}</td>
                <td className="py-2 pr-4">
                  <span className={clsx('text-xs px-2 py-0.5 rounded-full capitalize', stateBadge[job.state])}>
                    {job.state}
                  </span>
                </td>
                <td className="py-2 pr-4 w-32">
                  <div className="w-full bg-surface rounded-full h-1.5">
                    <div
                      className="bg-accent h-1.5 rounded-full transition-all"
                      style={{ width: `${job.progress || 0}%` }}
                    />
                  </div>
                </td>
                <td className="py-2 pr-4 text-slate-400">{job.attemptsMade}</td>
                <td className="py-2 pr-4 text-right">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => handleRetry(job.id)} className="text-slate-400 hover:text-indigo-400">
                      <RefreshCw size={16} />
                    </button>
                    <button onClick={() => handleDelete(job.id)} className="text-slate-400 hover:text-rose-400">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}