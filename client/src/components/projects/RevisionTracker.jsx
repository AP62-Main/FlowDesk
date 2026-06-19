import { useState } from 'react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import * as revisionsApi from '../../api/revisions.api';
import { formatDate } from '../../utils/format';
import toast from 'react-hot-toast';

export default function RevisionTracker({ projectId, revisions = [] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', deadline: '' });
  const [items, setItems] = useState(revisions);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await revisionsApi.createRevision({ ...form, project: projectId });
      setItems([res.data.revision || res.data, ...items]);
      setModalOpen(false);
      toast.success('Revision created');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create revision');
    }
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Revisions</h2>
        <Button size="sm" onClick={() => setModalOpen(true)}>Request Revision</Button>
      </div>
      {items.length ? items.map((r) => (
        <div key={r._id} className="py-3 border-b border-white/5 last:border-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">#{r.revisionNumber} {r.title}</p>
            <Badge status={r.status}>{r.status}</Badge>
          </div>
          {r.description && <p className="text-xs text-text-muted mt-1">{r.description}</p>}
          {r.deadline && <p className="text-xs text-text-muted mt-1">Due: {formatDate(r.deadline)}</p>}
        </div>
      )) : <p className="text-text-muted text-sm">No revisions yet</p>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Revision">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <Button type="submit" className="w-full">Create</Button>
        </form>
      </Modal>
    </div>
  );
}
