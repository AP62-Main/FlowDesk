import { useEffect, useState } from 'react';
import AnalyticsChart from '../components/analytics/AnalyticsChart';
import * as analyticsApi from '../api/analytics.api';
import { formatCurrency } from '../utils/format';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [leads, setLeads] = useState([]);
  const [productivity, setProductivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getOverview(),
      analyticsApi.getRevenueChart(),
      analyticsApi.getLeadConversion(),
      analyticsApi.getProductivityScore(),
    ]).then(([o, r, l, p]) => {
      setOverview(o.data.analytics);
      setRevenue(r.data.chart || []);
      setLeads(l.data.chart || []);
      setProductivity(p.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="glass-card skeleton h-96" />;

  return (
    <div className="space-y-8 animate-in">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Business insights and performance metrics</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Revenue', value: formatCurrency(overview?.monthlyRevenue) },
          { label: 'Lead Conversion', value: `${overview?.leadConversion || 0}%` },
          { label: 'Avg Project Value', value: formatCurrency(overview?.avgProjectValue) },
          { label: 'Client Retention', value: `${overview?.retentionRate || 0}%` },
        ].map(({ label, value }) => (
          <div key={label} className="stat-card">
            <p className="text-2xl font-display font-bold">{value}</p>
            <p className="text-sm text-text-secondary">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <AnalyticsChart title="Monthly Revenue" data={revenue} dataKey="revenue" color="#7C3AED" />
        <AnalyticsChart title="Lead Pipeline" data={leads} dataKey="count" color="#06B6D4" type="bar" />
      </div>

      {productivity && (
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Productivity Score</h2>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-3xl font-bold text-white">{productivity.score}</span>
            </div>
            <div className="space-y-1 text-sm text-text-secondary">
              <p>{productivity.completedProjects} projects completed (30 days)</p>
              <p>{productivity.hoursLogged}h logged</p>
              <p>{productivity.pendingRevisions} pending revisions</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
