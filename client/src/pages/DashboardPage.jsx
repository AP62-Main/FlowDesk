import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, FolderKanban, FileText, DollarSign, AlertTriangle, RefreshCw, ArrowRight } from 'lucide-react';
import * as dashboardApi from '../api/dashboard.api';
import { formatCurrency, formatDate } from '../utils/format';
import Badge from '../components/ui/Badge';

const statCards = [
  { key: 'activeClients', label: 'Active Clients', icon: Users, color: 'text-primary-400', link: '/clients' },
  { key: 'ongoingProjects', label: 'Ongoing Projects', icon: FolderKanban, color: 'text-accent', link: '/projects' },
  { key: 'pendingInvoices', label: 'Pending Invoices', icon: FileText, color: 'text-accent-orange', link: '/invoices' },
  { key: 'revenueThisMonth', label: 'Revenue This Month', icon: DollarSign, color: 'text-accent-green', link: '/analytics', format: 'currency' },
  { key: 'overduePayments', label: 'Overdue Payments', icon: AlertTriangle, color: 'text-accent-red', link: '/invoices?status=overdue' },
  { key: 'pendingRevisions', label: 'Revision Requests', icon: RefreshCw, color: 'text-accent-pink', link: '/projects' },
];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardApi.getDashboardStats()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="stat-card skeleton h-32" />)}
      </div>
    );
  }

  const { stats, upcomingDeadlines, overdueInvoices, recentActivity } = data || {};

  return (
    <div className="space-y-8 animate-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your business at a glance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ key, label, icon: Icon, color, link, format }, i) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(link)}
            className="stat-card glass-card-hover text-left group"
          >
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
              <ArrowRight size={16} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-text-primary">
                {format === 'currency' ? formatCurrency(stats?.[key]) : stats?.[key] ?? 0}
              </p>
              <p className="text-sm text-text-secondary">{label}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Upcoming Deadlines</h2>
          {upcomingDeadlines?.length ? upcomingDeadlines.map((p) => (
            <button key={p._id} onClick={() => navigate(`/projects/${p._id}`)} className="w-full flex items-center justify-between py-3 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
              <div className="text-left">
                <p className="text-sm font-medium text-text-primary">{p.title}</p>
                <p className="text-xs text-text-muted">{p.client?.name}</p>
              </div>
              <Badge status="active">{formatDate(p.deadline)}</Badge>
            </button>
          )) : <p className="text-text-muted text-sm">No upcoming deadlines</p>}
        </div>

        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Recent Activity</h2>
          {recentActivity?.length ? recentActivity.map((a) => (
            <div key={a._id} className="py-3 border-b border-white/5 last:border-0">
              <p className="text-sm text-text-primary">{a.description}</p>
              <p className="text-xs text-text-muted mt-0.5">{formatDate(a.createdAt)}</p>
            </div>
          )) : <p className="text-text-muted text-sm">No recent activity</p>}
        </div>
      </div>
    </div>
  );
}
