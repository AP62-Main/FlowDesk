import { cn } from '../../utils/format';

const colors = {
  active: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  lead: 'bg-primary/20 text-primary-400 border-primary/30',
  paused: 'bg-accent-orange/20 text-accent-orange border-accent-orange/30',
  completed: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  draft: 'bg-surface-100 text-text-muted border-white/10',
  sent: 'bg-accent/20 text-accent border-accent/30',
  paid: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  partial: 'bg-accent-orange/20 text-accent-orange border-accent-orange/30',
  overdue: 'bg-accent-red/20 text-accent-red border-accent-red/30',
  pending: 'bg-accent-orange/20 text-accent-orange border-accent-orange/30',
  default: 'bg-surface-100 text-text-secondary border-white/10',
};

export default function Badge({ status, children, className }) {
  const key = (status || children || '').toLowerCase();
  return (
    <span className={cn('badge border capitalize', colors[key] || colors.default, className)}>
      {children || status}
    </span>
  );
}
