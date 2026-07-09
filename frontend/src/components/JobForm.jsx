import { useState } from 'react';
import { Play, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { createJob } from '../services/api';

const JOB_OPTIONS = [
  { value: 'PROCESS_VIDEO', label: 'Process Video', payload: { videoId: 'vid_001', durationSeconds: 5 } },
  { value: 'SEND_BATCH_EMAILS', label: 'Send Batch Emails', payload: { recipients: new Array(50).fill('user@example.com'), template: 'welcome' } },
  { value: 'GENERATE_REPORT', label: 'Generate Report', payload: { reportType: 'monthly-summary' } },
  { value: 'RESIZE_IMAGE', label: 'Resize Image', payload: { imageId: 'img_001', sizes: ['thumbnail', 'medium', 'large'] } },
];

export default function JobForm({ onJobCreated }) {
  const [selected, setSelected] = useState(JOB_OPTIONS[0].value);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const option = JOB_OPTIONS.find((o) => o.value === selected);
      const job = await createJob(option.value, option.payload);
      toast.success(`Enqueued ${option.label} (${job.id.slice(0, 8)})`);
      onJobCreated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to enqueue job');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-card border border-surface-border rounded-xl p-5 flex flex-col sm:flex-row gap-3 sm:items-end"
    >
      <div className="flex-1">
        <label className="block text-sm text-slate-400 mb-2">Task Type</label>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-accent"
        >
          {JOB_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium px-5 py-2 rounded-lg transition-colors"
      >
        {submitting ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
        Trigger Task
      </button>
    </form>
  );
}