import { useState, useEffect } from 'react';
import { Play, Square, Clock } from 'lucide-react';
import * as timeEntriesApi from '../../api/timeEntries.api';
import useProjectStore from '../../stores/projectStore';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

export default function TimeTracker() {
  const [active, setActive] = useState(null);
  const [projectId, setProjectId] = useState('');
  const { projects, fetchProjects } = useProjectStore();

  useEffect(() => { fetchProjects({ limit: 50 }); }, [fetchProjects]);

  useEffect(() => {
    timeEntriesApi.getActiveTimer().then((res) => setActive(res.data.entry)).catch(() => {});
  }, []);

  const start = async () => {
    if (!projectId) return toast.error('Select a project');
    const res = await timeEntriesApi.startTimer({ projectId });
    setActive(res.data.entry);
    toast.success('Timer started');
  };

  const stop = async () => {
    if (!active) return;
    await timeEntriesApi.stopTimer(active._id);
    setActive(null);
    toast.success('Timer stopped');
  };

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Clock size={16} className="text-accent" />
        <h3 className="text-sm font-semibold">Time Tracker</h3>
      </div>
      {active ? (
        <div className="space-y-3">
          <p className="text-xs text-text-muted">{active.project?.title || 'Active timer'}</p>
          <Button size="sm" variant="danger" className="w-full" onClick={stop}><Square size={14} /> Stop</Button>
        </div>
      ) : (
        <div className="space-y-3">
          <select className="input-field text-sm py-2" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Select project</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
          <Button size="sm" className="w-full" onClick={start}><Play size={14} /> Start</Button>
        </div>
      )}
    </div>
  );
}
