import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AnalyticsChart({ title, data, dataKey, color = '#7C3AED', type = 'area' }) {
  const Chart = type === 'bar' ? BarChart : AreaChart;

  return (
    <div className="glass-card p-5">
      <h2 className="section-title mb-4">{title}</h2>
      <ResponsiveContainer width="100%" height={280}>
        <Chart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey={type === 'bar' ? 'stage' : 'month'} stroke="#64748B" fontSize={12} />
          <YAxis stroke="#64748B" fontSize={12} />
          <Tooltip
            contentStyle={{ background: '#1C1C28', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
            labelStyle={{ color: '#F8FAFC' }}
          />
          {type === 'bar' ? (
            <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
          ) : (
            <Area type="monotone" dataKey={dataKey} stroke={color} fill={color} fillOpacity={0.15} strokeWidth={2} />
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
