import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useProjectStore from '../stores/projectStore';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import RevisionTracker from '../components/projects/RevisionTracker';
import { formatCurrency, formatDate } from '../utils/format';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { activeProject, loading, fetchProject, updateProgress } = useProjectStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetchProject(id);
    return () => useProjectStore.getState().clearActive();
  }, [id, fetchProject]);

  useEffect(() => {
    if (activeProject) setProgress(activeProject.progress || 0);
  }, [activeProject]);

  if (loading || !activeProject) return <div className="glass-card skeleton h-96" />;

  return (
    <div className="space-y-6 animate-in">
      <Link to="/projects" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm">
        <ArrowLeft size={16} /> Back to Projects
      </Link>

      <div className="glass-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">{activeProject.title}</h1>
            <p className="text-text-muted mt-1">{activeProject.client?.name}</p>
          </div>
          <Badge status={activeProject.status}>{activeProject.status}</Badge>
        </div>

        {activeProject.description && <p className="mt-4 text-text-secondary text-sm">{activeProject.description}</p>}

        <div className="grid md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/8">
          <div><p className="text-xs text-text-muted">Budget</p><p className="font-semibold">{formatCurrency(activeProject.budget)}</p></div>
          <div><p className="text-xs text-text-muted">Deadline</p><p className="font-semibold">{formatDate(activeProject.deadline)}</p></div>
          <div><p className="text-xs text-text-muted">Revisions</p><p className="font-semibold">{activeProject.revisionCount}/{activeProject.revisionLimit}</p></div>
          <div><p className="text-xs text-text-muted">Time Spent</p><p className="font-semibold">{((activeProject.totalTimeSpent || 0) / 60).toFixed(1)}h</p></div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-text-secondary">Progress</label>
            <span className="text-sm font-medium">{progress}%</span>
          </div>
          <input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} onMouseUp={() => updateProgress(id, progress)} className="w-full" />
        </div>
      </div>

      <RevisionTracker projectId={id} revisions={activeProject.revisions || []} />
    </div>
  );
}
