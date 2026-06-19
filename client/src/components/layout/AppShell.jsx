import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import useUIStore from '../../stores/uiStore';
import useSocket from '../../hooks/useSocket';

export default function AppShell() {
  const { sidebarCollapsed } = useUIStore();
  useSocket();

  return (
    <div className="min-h-screen bg-base bg-gradient-mesh">
      <Sidebar />
      <TopBar />
      <motion.main
        animate={{ marginLeft: sidebarCollapsed ? 72 : 240 }}
        className="pt-16 min-h-screen transition-all duration-300"
      >
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </motion.main>
    </div>
  );
}
