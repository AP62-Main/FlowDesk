import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ProjectsPageContent } from '../components/projects/KanbanBoard';
import useProjectStore from '../stores/projectStore';
import useClientStore from '../stores/clientStore';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useEffect } from 'react';
import TimeTracker from '../components/widgets/TimeTracker';
import PomodoroTimer from '../components/widgets/PomodoroTimer';

export default function ProjectsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', client: '', budget: '', deadline: '' });
  const { createProject } = useProjectStore();
  const { clients, fetchClients } = useClientStore();

  useEffect(() => { fetchClients({ limit: 100 }); }, [fetchClients]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await createProject({
      ...form,
      budget: Number(form.budget) || 0,
      deadline: form.deadline || undefined,
    });
    if (result.success) {
      setModalOpen(false);
      setForm({ title: '', client: '', budget: '', deadline: '' });
    }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Kanban board — drag to update status</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} /> New Project</Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3"><ProjectsPageContent /></div>
        <div className="space-y-4">
          <TimeTracker />
          <PomodoroTimer />
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Project">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div>
            <label className="text-sm text-text-secondary">Client</label>
            <select className="input-field mt-1" required value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <Button type="submit" className="w-full">Create Project</Button>
        </form>
      </Modal>
    </div>
  );
}
