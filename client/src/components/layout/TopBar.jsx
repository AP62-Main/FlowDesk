import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Command, LogOut, User } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';
import NotificationBell from './NotificationBell';
import CommandPalette from './CommandPalette';

export default function TopBar() {
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, openCommandPalette } = useUIStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      openCommandPalette(searchQuery);
    }
  };

  return (
    <>
      <header
        className="fixed top-0 right-0 h-16 bg-surface/80 backdrop-blur-md border-b border-white/8 flex items-center justify-between px-6 z-30 transition-all duration-300"
        style={{ left: sidebarCollapsed ? 72 : 240 }}
      >
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search clients, projects, invoices..."
              className="input-field pl-9 pr-20 py-2 bg-surface-50/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => openCommandPalette('')}
            />
            <kbd
              onClick={() => openCommandPalette('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-100 text-text-muted text-xs cursor-pointer"
            >
              <Command size={10} />K
            </kbd>
          </div>
        </form>

        <div className="flex items-center gap-3 ml-4">
          <NotificationBell />
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <User size={16} className="text-primary-400" />
              )}
            </div>
            <span className="hidden md:block text-sm font-medium text-text-primary">{user?.name}</span>
          </button>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-accent-red transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <CommandPalette />
    </>
  );
}
