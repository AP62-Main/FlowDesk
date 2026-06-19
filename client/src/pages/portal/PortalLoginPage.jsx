import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function PortalLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form);
    if (result.success) navigate('/portal');
  };

  return (
    <div className="min-h-screen bg-base bg-gradient-mesh flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl gradient-text">Client Portal</span>
          </div>
          <p className="text-text-secondary text-sm">Access your projects, files, and invoices</p>
        </div>
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Button type="submit" className="w-full" loading={isLoading}>Sign In</Button>
        </form>
        <p className="text-center text-sm text-text-muted mt-4">
          Freelancer? <Link to="/login" className="text-primary-400">Dashboard login</Link>
        </p>
      </div>
    </div>
  );
}
