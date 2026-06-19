import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, Check } from 'lucide-react';
import * as filesApi from '../../api/files.api';
import toast from 'react-hot-toast';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function FileUploader({ projectId, onUploaded }) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!projectId) {
      toast.error('Select a project first');
      return;
    }
    setUploading(true);
    try {
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('projectId', projectId);
        await filesApi.uploadFile(formData);
      }
      toast.success('Files uploaded');
      onUploaded?.();
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  }, [projectId, onUploaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, disabled: uploading });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? 'border-primary bg-primary/10' : 'border-white/10 hover:border-white/20'
      }`}
    >
      <input {...getInputProps()} />
      <Upload size={32} className="mx-auto text-text-muted mb-3" />
      <p className="text-sm text-text-secondary">
        {uploading ? 'Uploading...' : isDragActive ? 'Drop files here' : 'Drag & drop files or click to browse'}
      </p>
    </div>
  );
}

export function FilesList() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    filesApi.getFiles().then((res) => setFiles(res.data.files || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="glass-card skeleton h-48" />;

  return (
    <div className="space-y-3">
      {files.map((file) => (
        <div key={file._id} className="glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <File size={20} className="text-primary-400" />
            <div>
              <p className="text-sm font-medium">{file.name}</p>
              <p className="text-xs text-text-muted">{file.project?.title || 'No project'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {file.isDelivered && <Badge status="completed"><Check size={10} /> Delivered</Badge>}
            <a href={file.url} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost">Download</Button>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
