import { useState } from 'react';
import useAuthStore from '../stores/authStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function SettingsPage() {
  const { user, updateProfile } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || '',
    company: user?.company || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    hourlyRate: user?.freelancerProfile?.hourlyRate || '',
    currency: user?.freelancerProfile?.currency || 'USD',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      name: form.name,
      company: form.company,
      phone: form.phone,
      bio: form.bio,
      freelancerProfile: {
        hourlyRate: Number(form.hourlyRate) || 0,
        currency: form.currency,
      },
    });
  };

  return (
    <div className="space-y-6 animate-in max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your profile and preferences</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <div>
          <label className="text-sm text-text-secondary">Bio</label>
          <textarea className="input-field mt-1 min-h-[100px]" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Hourly Rate" type="number" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
          <Input label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
        </div>
        <Button type="submit">Save Changes</Button>
      </form>
    </div>
  );
}
