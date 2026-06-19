export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
      )}
      <input className="input-field" {...props} />
      {error && <p className="text-accent-red text-xs mt-1">{error}</p>}
    </div>
  );
}
