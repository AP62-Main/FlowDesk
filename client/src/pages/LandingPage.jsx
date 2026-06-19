import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Users, FileText, BarChart3, Shield } from 'lucide-react';
import Button from '../components/ui/Button';

const features = [
  { icon: Users, title: 'Client Management', desc: 'Track clients, communication logs, and project history in one place.' },
  { icon: FileText, title: 'Smart Invoicing', desc: 'Generate PDF invoices, send via email, and track payments effortlessly.' },
  { icon: BarChart3, title: 'Analytics', desc: 'Revenue charts, lead conversion, and productivity insights at a glance.' },
  { icon: Shield, title: 'Client Portal', desc: 'Give clients a branded portal to view progress, files, and invoices.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-base bg-gradient-mesh">
      <nav className="flex items-center justify-between px-6 lg:px-12 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl gradient-text">FlowDesk</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-text-secondary hover:text-text-primary transition-colors">Sign in</Link>
          <Link to="/register"><Button size="sm">Get Started</Button></Link>
        </div>
      </nav>

      <section className="px-6 lg:px-12 py-20 max-w-7xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-5xl lg:text-7xl font-display font-bold text-text-primary leading-tight">
            Run your freelance business
            <span className="block gradient-text">like a pro</span>
          </h1>
          <p className="mt-6 text-lg text-text-secondary max-w-2xl mx-auto">
            FlowDesk is the all-in-one CRM for freelancers and agencies. Manage clients, projects, invoices, and deadlines with a premium dark experience.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link to="/register"><Button size="lg">Start Free <ArrowRight size={18} /></Button></Link>
            <Link to="/login"><Button variant="secondary" size="lg">View Demo</Button></Link>
          </div>
        </motion.div>
      </section>

      <section className="px-6 lg:px-12 py-20 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-6"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                <Icon size={20} className="text-primary-400" />
              </div>
              <h3 className="font-display font-semibold text-text-primary mb-2">{title}</h3>
              <p className="text-sm text-text-secondary">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/8 py-8 text-center text-text-muted text-sm">
        © {new Date().getFullYear()} FlowDesk. Built for freelancers who ship.
      </footer>
    </div>
  );
}
