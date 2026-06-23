import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react';
import { cn } from '../utils/cn';

export const TreeItem: React.FC<{ item: any, level?: number, searchQuery?: string }> = ({ item, level = 0, searchQuery = '' }) => {
  const [isOpen, setIsOpen] = useState(level < 1); // Open first level by default
  const hasChildren = item.children && item.children.length > 0;
  
  const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
  const hasMatchingChild = item.children?.some((child: any) => 
    child.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    child.children?.some((subChild: any) => subChild.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (searchQuery && !matchesSearch && !hasMatchingChild) return null;

  return (
    <div className="select-none">
      <div 
        onClick={() => hasChildren && setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-colors group",
          "hover:bg-white/5",
          level === 0 ? "mt-2" : ""
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        {hasChildren ? (
          isOpen ? <ChevronDown className="w-3.5 h-3.5 text-[#ffffff]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#ffffff]" />
        ) : (
          <div className="w-3.5" />
        )}
        
        {item.type === 'folder' ? (
          isOpen ? <FolderOpen className="w-4 h-4 text-neon-green" /> : <Folder className="w-4 h-4 text-neon-green/60" />
        ) : (
          <FileText className="w-4 h-4 text-[#ffffff]" />
        )}
        
        <span className={cn(
          "text-xs font-medium transition-colors",
          matchesSearch ? "text-neon-green" : "text-[#ffffff] group-hover:text-[#ffffff]"
        )}>
          {item.name}
        </span>
      </div>
      
      <AnimatePresence>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {item.children.map((child: any) => (
              <TreeItem key={child.id} item={child} level={level + 1} searchQuery={searchQuery} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
