import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  Target,
  Calendar,
  BarChart3,
  FolderOpen,
  Settings,
  ChevronLeft,
  Zap,
} from 'lucide-react';
import useUIStore from '../../stores/uiStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/invoices', icon: FileText, label: 'Invoices' },
  { to: '/leads', icon: Target, label: 'Leads' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/files', icon: FolderOpen, label: 'Files' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      className="fixed left-0 top-0 h-screen bg-surface border-r border-white/8 flex flex-col z-40"
    >
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/8">
        <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <span className="font-display font-bold text-lg gradient-text">FlowDesk</span>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''} ${sidebarCollapsed ? 'justify-center px-2' : ''}`
            }
            title={sidebarCollapsed ? label : undefined}
          >
            <Icon size={18} />
            {!sidebarCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={toggleSidebar}
        className="m-3 p-2 rounded-lg hover:bg-white/5 text-text-muted transition-colors"
      >
        <ChevronLeft
          size={18}
          className={`transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`}
        />
      </button>
    </motion.aside>
  );
}
