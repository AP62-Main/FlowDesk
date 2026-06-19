import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import useLeadStore from '../stores/leadStore';
import LeadPipeline from '../components/leads/LeadPipeline';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

export default function LeadsPage() {
  const { pipeline, loading, fetchPipeline, createLead } = useLeadStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', source: 'other', value: '' });

  useEffect(() => { fetchPipeline(); }, [fetchPipeline]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await createLead({ ...form, value: Number(form.value) || 0 });
    if (result.success) { setModalOpen(false); fetchPipeline(); }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Lead Pipeline</h1>
          <p className="page-subtitle">Track prospects from first contact to close</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} /> Add Lead</Button>
      </div>

      {loading ? <div className="glass-card skeleton h-96" /> : <LeadPipeline pipeline={pipeline} />}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Lead">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <div>
            <label className="text-sm text-text-secondary">Source</label>
            <select className="input-field mt-1" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
              {['instagram', 'upwork', 'fiverr', 'referral', 'website', 'linkedin', 'other'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <Input label="Estimated Value" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          <Button type="submit" className="w-full">Create Lead</Button>
        </form>
      </Modal>
    </div>
  );
}
