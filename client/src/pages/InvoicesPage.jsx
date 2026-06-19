import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Send, Check } from 'lucide-react';
import useInvoiceStore from '../stores/invoiceStore';
import useClientStore from '../stores/clientStore';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { formatCurrency, formatDate } from '../utils/format';

export default function InvoicesPage() {
  const { invoices, loading, fetchInvoices, createInvoice, sendInvoice, markPaid } = useInvoiceStore();
  const { clients, fetchClients } = useClientStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ client: '', title: '', dueDate: '', lineItems: [{ description: 'Services', quantity: 1, rate: 0 }] });

  useEffect(() => { fetchInvoices(); fetchClients({ limit: 100 }); }, [fetchInvoices, fetchClients]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await createInvoice(form);
    if (result.success) setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="page-subtitle">Manage billing and payments</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} /> New Invoice</Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="glass-card skeleton h-16" />)}</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8 text-left">
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Invoice</th>
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Client</th>
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Amount</th>
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Due</th>
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Status</th>
                <th className="px-4 py-3 text-xs text-text-muted uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3"><Link to={`/invoices/${inv._id}`} className="text-sm font-medium text-primary-400 hover:text-primary-300">{inv.invoiceNumber}</Link></td>
                  <td className="px-4 py-3 text-sm text-text-secondary">{inv.client?.name}</td>
                  <td className="px-4 py-3 text-sm font-medium">{formatCurrency(inv.total)}</td>
                  <td className="px-4 py-3 text-sm text-text-muted">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3"><Badge status={inv.status}>{inv.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {inv.status === 'draft' && <button onClick={() => sendInvoice(inv._id)} className="p-1.5 rounded hover:bg-white/10 text-text-muted" title="Send"><Send size={14} /></button>}
                      {inv.status !== 'paid' && <button onClick={() => markPaid(inv._id)} className="p-1.5 rounded hover:bg-white/10 text-accent-green" title="Mark Paid"><Check size={14} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Invoice" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-sm text-text-secondary">Client</label>
            <select className="input-field mt-1" required value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <Input label="Description" value={form.lineItems[0].description} onChange={(e) => setForm({ ...form, lineItems: [{ ...form.lineItems[0], description: e.target.value }] })} />
          <Input label="Amount" type="number" value={form.lineItems[0].rate} onChange={(e) => setForm({ ...form, lineItems: [{ ...form.lineItems[0], rate: Number(e.target.value) }] })} />
          <Button type="submit" className="w-full">Create Invoice</Button>
        </form>
      </Modal>
    </div>
  );
}
