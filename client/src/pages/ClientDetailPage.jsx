import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building, Plus } from 'lucide-react';
import useClientStore from '../stores/clientStore';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { formatCurrency, formatDate } from '../utils/format';

export default function ClientDetailPage() {
  const { id } = useParams();
  const { activeClient, loading, fetchClient, addLog, archiveClient, updateClient } = useClientStore();
  const [logModal, setLogModal] = useState(false);
  const [logForm, setLogForm] = useState({ type: 'email', summary: '' });

  useEffect(() => { fetchClient(id); return () => useClientStore.getState().clearActive(); }, [id, fetchClient]);

  if (loading || !activeClient) return <div className="glass-card skeleton h-96" />;

  const handleAddLog = async (e) => {
    e.preventDefault();
    const result = await addLog(id, logForm);
    if (result.success) { setLogModal(false); setLogForm({ type: 'email', summary: '' }); }
  };

  return (
    <div className="space-y-6 animate-in">
      <Link to="/clients" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm">
        <ArrowLeft size={16} /> Back to Clients
      </Link>

      <div className="glass-card p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary-400">
              {activeClient.name?.[0]}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">{activeClient.name}</h1>
              {activeClient.company && <p className="text-text-muted flex items-center gap-1"><Building size={14} />{activeClient.company}</p>}
              <Badge status={activeClient.status} className="mt-2">{activeClient.status}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => archiveClient(id)}>Archive</Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/8">
          {activeClient.email && <div className="flex items-center gap-2 text-sm"><Mail size={16} className="text-text-muted" />{activeClient.email}</div>}
          {activeClient.phone && <div className="flex items-center gap-2 text-sm"><Phone size={16} className="text-text-muted" />{activeClient.phone}</div>}
          <div className="text-sm">Paid: <span className="text-accent-green font-medium">{formatCurrency(activeClient.totalPaid)}</span></div>
        </div>

        {activeClient.notes && (
          <div className="mt-4 p-4 rounded-lg bg-surface-50">
            <p className="text-sm text-text-secondary">{activeClient.notes}</p>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Communication Logs</h2>
            <Button size="sm" variant="ghost" onClick={() => setLogModal(true)}><Plus size={14} /> Add</Button>
          </div>
          {activeClient.communicationLogs?.length ? activeClient.communicationLogs.map((log) => (
            <div key={log._id} className="py-3 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge status="default">{log.type}</Badge>
                <span className="text-xs text-text-muted">{formatDate(log.date)}</span>
              </div>
              <p className="text-sm text-text-primary">{log.summary}</p>
            </div>
          )) : <p className="text-text-muted text-sm">No communication logs yet</p>}
        </div>

        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Project History</h2>
          {activeClient.projectHistory?.length ? activeClient.projectHistory.map((p) => (
            <Link key={p._id} to={`/projects/${p._id}`} className="block py-3 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg">
              <p className="text-sm font-medium">{p.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge status={p.status}>{p.status}</Badge>
                <span className="text-xs text-text-muted">{formatCurrency(p.budget)}</span>
              </div>
            </Link>
          )) : <p className="text-text-muted text-sm">No projects yet</p>}
        </div>
      </div>

      <Modal open={logModal} onClose={() => setLogModal(false)} title="Add Communication Log">
        <form onSubmit={handleAddLog} className="space-y-4">
          <div>
            <label className="text-sm text-text-secondary">Type</label>
            <select className="input-field mt-1" value={logForm.type} onChange={(e) => setLogForm({ ...logForm, type: e.target.value })}>
              {['email', 'call', 'meeting', 'message', 'other'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <Input label="Summary" required value={logForm.summary} onChange={(e) => setLogForm({ ...logForm, summary: e.target.value })} />
          <Button type="submit" className="w-full">Add Log</Button>
        </form>
      </Modal>
    </div>
  );
}
