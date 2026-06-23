import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Briefcase } from 'lucide-react';
import { PROJECT_TREE } from '../data';
import { TreeItem } from './TreeItem';

export const ProjectSidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="h-screen bg-[#0D0D0D] border-l border-white/10 flex flex-col overflow-hidden shrink-0 sticky top-0"
        >
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-neon-green" />
              <h2 className="text-lg font-black uppercase tracking-tight text-[#ffffff]">Dự án</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/5 text-[#ffffff] hover:text-[#ffffff] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ffffff] group-focus-within:text-neon-green transition-colors" />
              <input 
                type="text" 
                placeholder="Tìm kiếm dự án..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-[#ffffff] placeholder:text-[#ffffff] focus:outline-none focus:border-neon-green/30 transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto px-2 pb-8 custom-scrollbar">
            <div className="mt-2">
              {PROJECT_TREE.map(item => (
                <TreeItem key={item.id} item={item} searchQuery={searchQuery} />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
