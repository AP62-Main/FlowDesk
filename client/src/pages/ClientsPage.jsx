import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Mail, Phone } from 'lucide-react';
import useClientStore from '../stores/clientStore';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { formatCurrency } from '../utils/format';

export default function ClientsPage() {
  const { clients, loading, fetchClients, createClient, filters, setFilter } = useClientStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '' });

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await createClient(form);
    if (result.success) { setModalOpen(false); setForm({ name: '', email: '', company: '', phone: '' }); }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">{clients.length} total clients</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} /> Add Client</Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            className="input-field pl-9"
            placeholder="Search clients..."
            value={filters.search}
            onChange={(e) => { setFilter('search', e.target.value); fetchClients({ search: e.target.value }); }}
          />
        </div>
        {['all', 'active', 'archived'].map((s) => (
          <button
            key={s}
            onClick={() => { setFilter('status', s); fetchClients({ status: s }); }}
            className={`px-3 py-2 rounded-lg text-sm capitalize transition-colors ${filters.status === s ? 'bg-primary/20 text-primary-400' : 'text-text-muted hover:bg-white/5'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="glass-card skeleton h-40" />)}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <Link key={client._id} to={`/clients/${client._id}`} className="glass-card-hover p-5 block">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary-400 font-semibold">
                  {client.name?.[0]?.toUpperCase()}
                </div>
                <Badge status={client.status}>{client.status}</Badge>
              </div>
              <h3 className="font-semibold text-text-primary">{client.name}</h3>
              {client.company && <p className="text-sm text-text-muted">{client.company}</p>}
              <div className="mt-4 flex items-center gap-4 text-xs text-text-muted">
                {client.email && <span className="flex items-center gap-1"><Mail size={12} />{client.email}</span>}
              </div>
              <div className="mt-3 pt-3 border-t border-white/8 flex justify-between text-sm">
                <span className="text-text-muted">Paid: <span className="text-accent-green">{formatCurrency(client.totalPaid)}</span></span>
                <span className="text-text-muted">Pending: <span className="text-accent-orange">{formatCurrency(client.pendingAmount)}</span></span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Client">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Button type="submit" className="w-full">Create Client</Button>
        </form>
      </Modal>
    </div>
  );
}
