import { useCallback, useEffect, useState } from 'react';
import { ListChecks, Loader2, CheckCircle2, XCircle, Clock, LayoutDashboard } from 'lucide-react';
import StatCard from './components/StatCard';
import QueueChart from './components/QueueChart';
import JobForm from './components/JobForm';
import JobTable from './components/JobTable';
import { fetchMetrics, fetchJobs } from './services/api';
import { useJobSocket } from './hooks/useJobSocket';
import React from 'react';

export default function App() {
  const [metrics, setMetrics] = useState({});
  const [jobs, setJobs] = useState([]);
  const [activeState, setActiveState] = useState('waiting');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [m, j] = await Promise.all([fetchMetrics(), fetchJobs(activeState)]);
      setMetrics(m);
      setJobs(j);
    } finally {
      setLoading(false);
    }
  }, [activeState]);

  useJobSocket(refresh);

  useEffect(() => {
    refresh();
    // Light polling fallback in case socket events are missed (e.g. reconnects)
    const interval = setInterval(refresh, 8000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <>
    <div className="min-h-screen bg-surface p-6 lg:p-10">
      <header className="flex items-center gap-3 mb-8">
        <div className="bg-accent/10 text-accent p-2.5 rounded-lg">
          <LayoutDashboard size={24} />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Task Queue Control Room</h1>
          <p className="text-sm text-slate-400">Real-time monitoring for the distributed job scheduler</p>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-400">
          <Loader2 className="animate-spin mr-2" /> Loading dashboard...
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Waiting" value={metrics.waiting} icon={Clock} color="amber" />
            <StatCard label="Active" value={metrics.active} icon={Loader2} color="indigo" />
            <StatCard label="Completed" value={metrics.completed} icon={CheckCircle2} color="emerald" />
            <StatCard label="Failed" value={metrics.failed} icon={XCircle} color="rose" />
            <StatCard label="Delayed" value={metrics.delayed} icon={ListChecks} color="sky" />
          </div>

          <JobForm onJobCreated={refresh} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <QueueChart metrics={metrics} />
            </div>
            <div className="lg:col-span-2">
              <JobTable
                jobs={jobs}
                activeState={activeState}
                onChangeState={setActiveState}
                onRefresh={refresh}
              />
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}