import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Badge from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils/format';

export default function PortalDashboardPage() {
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/projects/portal/all'),
      api.get('/invoices/portal/all'),
    ]).then(([p, i]) => {
      setProjects(p.data.projects || []);
      setInvoices(i.data.invoices || []);
    });
  }, []);

  return (
    <div className="min-h-screen bg-base bg-gradient-mesh p-6 lg:p-12 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold gradient-text">Client Portal</h1>
        <p className="text-text-secondary mt-1">View your projects and invoices</p>
      </div>

      <section className="space-y-4">
        <h2 className="section-title">Your Projects</h2>
        {projects.length ? projects.map((p) => (
          <Link key={p._id} to={`/portal/projects/${p._id}`} className="glass-card-hover p-5 block">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{p.title}</p>
                <p className="text-sm text-text-muted">Due {formatDate(p.deadline)}</p>
              </div>
              <Badge status={p.status}>{p.status}</Badge>
            </div>
            <div className="mt-3 h-1.5 bg-surface-100 rounded-full">
              <div className="h-full bg-gradient-primary rounded-full" style={{ width: `${p.progress}%` }} />
            </div>
          </Link>
        )) : <p className="text-text-muted">No projects assigned</p>}
      </section>

      <section className="space-y-4">
        <h2 className="section-title">Invoices</h2>
        {invoices.length ? invoices.map((inv) => (
          <Link key={inv._id} to={`/portal/invoices/${inv._id}`} className="glass-card p-4 flex items-center justify-between block hover:border-white/20">
            <span className="font-medium">{inv.invoiceNumber}</span>
            <div className="flex items-center gap-3">
              <span>{formatCurrency(inv.total)}</span>
              <Badge status={inv.status}>{inv.status}</Badge>
            </div>
          </Link>
        )) : <p className="text-text-muted">No invoices</p>}
      </section>
    </div>
  );
}
