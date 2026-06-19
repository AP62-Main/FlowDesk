import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send, Download, Check } from 'lucide-react';
import useInvoiceStore from '../stores/invoiceStore';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import InvoicePDF from '../components/invoices/InvoicePDF';
import { formatCurrency, formatDate } from '../utils/format';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const { activeInvoice, loading, fetchInvoice, sendInvoice, markPaid } = useInvoiceStore();

  useEffect(() => {
    fetchInvoice(id);
    return () => useInvoiceStore.getState().clearActive?.();
  }, [id, fetchInvoice]);

  if (loading || !activeInvoice) return <div className="glass-card skeleton h-96" />;

  const pdfUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/invoices/${id}/pdf`;

  return (
    <div className="space-y-6 animate-in">
      <Link to="/invoices" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm">
        <ArrowLeft size={16} /> Back to Invoices
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">{activeInvoice.invoiceNumber}</h1>
          <p className="text-text-muted">{activeInvoice.client?.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge status={activeInvoice.status}>{activeInvoice.status}</Badge>
          {activeInvoice.status === 'draft' && <Button size="sm" onClick={() => sendInvoice(id)}><Send size={14} /> Send</Button>}
          {activeInvoice.status !== 'paid' && <Button size="sm" variant="secondary" onClick={() => markPaid(id)}><Check size={14} /> Mark Paid</Button>}
          <a href={pdfUrl} target="_blank" rel="noreferrer"><Button size="sm" variant="ghost"><Download size={14} /> PDF</Button></a>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-xs text-text-muted">Issued</p><p className="font-medium">{formatDate(activeInvoice.issuedDate)}</p></div>
            <div><p className="text-xs text-text-muted">Due</p><p className="font-medium">{formatDate(activeInvoice.dueDate)}</p></div>
            <div><p className="text-xs text-text-muted">Subtotal</p><p className="font-medium">{formatCurrency(activeInvoice.subtotal)}</p></div>
            <div><p className="text-xs text-text-muted">Total</p><p className="text-xl font-bold text-accent-green">{formatCurrency(activeInvoice.total)}</p></div>
          </div>
          {activeInvoice.lineItems?.map((item, i) => (
            <div key={i} className="flex justify-between py-2 border-b border-white/5 text-sm">
              <span>{item.description}</span>
              <span>{formatCurrency(item.amount || item.quantity * item.rate)}</span>
            </div>
          ))}
        </div>
        <InvoicePDF invoice={activeInvoice} />
      </div>
    </div>
  );
}
