import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Users, FolderKanban, FileText, Target, ArrowRight } from 'lucide-react';
import useUIStore from '../../stores/uiStore';
import useDebounce from '../../hooks/useDebounce';
import * as dashboardApi from '../../api/dashboard.api';

const typeIcons = {
  client: Users,
  project: FolderKanban,
  invoice: FileText,
  lead: Target,
};

export default function CommandPalette() {
  const { commandPaletteOpen, closeCommandPalette, searchQuery, setSearchQuery } = useUIStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const navigate = useNavigate();

  useEffect(() => {
    if (commandPaletteOpen) setQuery(searchQuery || '');
  }, [commandPaletteOpen, searchQuery]);

  useEffect(() => {
    const search = async () => {
      if (debouncedQuery.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await dashboardApi.globalSearch(debouncedQuery);
        setResults(res.data.results || []);
      } catch (_) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    search();
  }, [debouncedQuery]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') closeCommandPalette();
    },
    [closeCommandPalette]
  );

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const selectResult = (result) => {
    closeCommandPalette();
    navigate(result.link);
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeCommandPalette}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="relative w-full max-w-xl glass-card overflow-hidden"
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 px-4 border-b border-white/8">
              <Search size={18} className="text-text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSearchQuery(e.target.value); }}
                placeholder="Search everything..."
                className="flex-1 bg-transparent py-4 text-text-primary placeholder-text-muted outline-none"
              />
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {loading && <p className="text-text-muted text-sm p-4 text-center">Searching...</p>}
              {!loading && query.length >= 2 && results.length === 0 && (
                <p className="text-text-muted text-sm p-4 text-center">No results found</p>
              )}
              {results.map((result) => {
                const Icon = typeIcons[result.type] || Search;
                return (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => selectResult(result)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-left transition-colors group"
                  >
                    <Icon size={16} className="text-text-muted" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{result.title}</p>
                      <p className="text-xs text-text-muted capitalize">{result.subtitle}</p>
                    </div>
                    <ArrowRight size={14} className="text-text-muted opacity-0 group-hover:opacity-100" />
                  </button>
                );
              })}
              {query.length < 2 && (
                <div className="p-4 text-text-muted text-sm space-y-2">
                  <p>Type to search clients, projects, invoices, and leads</p>
                  <p className="text-xs">Press <kbd className="px-1 py-0.5 rounded bg-surface-100">Esc</kbd> to close</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
