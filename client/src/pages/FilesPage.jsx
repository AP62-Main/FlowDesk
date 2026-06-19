import { useState, useEffect } from 'react';
import FileUploader, { FilesList } from '../components/files/FileUploader';
import useProjectStore from '../stores/projectStore';

export default function FilesPage() {
  const [projectId, setProjectId] = useState('');
  const { projects, fetchProjects } = useProjectStore();

  useEffect(() => { fetchProjects({ limit: 100 }); }, [fetchProjects]);

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <h1 className="page-title">File Delivery Hub</h1>
        <p className="page-subtitle">Upload, version, and deliver project files</p>
      </div>

      <div className="glass-card p-5 space-y-4">
        <div>
          <label className="text-sm text-text-secondary">Project</label>
          <select className="input-field mt-1" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Select project to upload</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
        </div>
        <FileUploader projectId={projectId} onUploaded={() => {}} />
      </div>

      <FilesList />
    </div>
  );
}
