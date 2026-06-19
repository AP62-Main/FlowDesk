import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import Badge from '../../components/ui/Badge';
import { formatDate } from '../../utils/format';

export default function PortalProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    api.get(`/projects/portal/${id}`).then((res) => setProject(res.data.project));
  }, [id]);

  if (!project) return <div className="min-h-screen bg-base p-12"><div className="glass-card skeleton h-64 max-w-3xl mx-auto" /></div>;

  return (
    <div className="min-h-screen bg-base bg-gradient-mesh p-6 lg:p-12 max-w-3xl mx-auto space-y-6">
      <Link to="/portal" className="text-sm text-text-muted hover:text-text-primary">← Back to Portal</Link>
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-display font-bold">{project.title}</h1>
          <Badge status={project.status}>{project.status}</Badge>
        </div>
        <p className="text-text-secondary text-sm">{project.description}</p>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-text-muted">Deadline:</span> {formatDate(project.deadline)}</div>
          <div><span className="text-text-muted">Progress:</span> {project.progress}%</div>
        </div>
      </div>
      {project.files?.length > 0 && (
        <div className="glass-card p-5">
          <h2 className="section-title mb-3">Delivered Files</h2>
          {project.files.map((f) => (
            <a key={f._id} href={f.url} target="_blank" rel="noreferrer" className="block py-2 text-primary-400 hover:text-primary-300 text-sm">
              {f.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
