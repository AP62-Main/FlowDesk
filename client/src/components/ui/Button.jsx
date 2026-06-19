import { cn } from '../../utils/format';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading,
  ...props
}) {
  const variants = {
    primary: 'bg-primary hover:bg-primary-700 text-white shadow-glow',
    secondary: 'bg-surface-100 hover:bg-surface-200 text-text-primary border border-white/10',
    ghost: 'hover:bg-white/5 text-text-secondary hover:text-text-primary',
    danger: 'bg-accent-red/20 hover:bg-accent-red/30 text-accent-red border border-accent-red/30',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
