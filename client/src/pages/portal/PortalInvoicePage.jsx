import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import Badge from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils/format';

export default function PortalInvoicePage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    api.get(`/invoices/${id}`).then((res) => setInvoice(res.data.invoice));
  }, [id]);

  if (!invoice) return <div className="min-h-screen bg-base p-12"><div className="glass-card skeleton h-64 max-w-3xl mx-auto" /></div>;

  return (
    <div className="min-h-screen bg-base bg-gradient-mesh p-6 lg:p-12 max-w-3xl mx-auto space-y-6">
      <Link to="/portal" className="text-sm text-text-muted hover:text-text-primary">← Back to Portal</Link>
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold">{invoice.invoiceNumber}</h1>
          <Badge status={invoice.status}>{invoice.status}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div><span className="text-text-muted">Due:</span> {formatDate(invoice.dueDate)}</div>
          <div><span className="text-text-muted">Total:</span> <span className="font-bold text-accent-green">{formatCurrency(invoice.total)}</span></div>
        </div>
        {invoice.lineItems?.map((item, i) => (
          <div key={i} className="flex justify-between py-2 border-b border-white/5 text-sm">
            <span>{item.description}</span>
            <span>{formatCurrency(item.amount || item.quantity * item.rate)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
