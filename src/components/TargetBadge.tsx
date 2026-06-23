import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const TargetBadge: React.FC<{ names: string[]; type: string; activeFilters?: string[] }> = ({ names, type, activeFilters = [] }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Reorder names based on active filters
  const sortedNames = useMemo(() => {
    if (activeFilters.length === 0) return names;
    
    const prioritized = names.filter(name => activeFilters.includes(name));
    const others = names.filter(name => !activeFilters.includes(name));
    
    return [...prioritized, ...others];
  }, [names, activeFilters]);

  const visibleNames = sortedNames.slice(0, 2);
  const remainingNames = sortedNames.slice(2);

  return (
    <div className="flex flex-col gap-1 relative">
      <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">{type}</span>
      <div className="flex flex-wrap gap-1 items-center">
        {visibleNames.map((name, i) => (
          <span key={i} className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] px-1.5 py-0.5 rounded border border-[var(--border-default)] truncate max-w-[100px]">
            {name}
          </span>
        ))}
        {remainingNames.length > 0 && (
          <div 
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <span className="text-[10px] font-bold text-[var(--brand-primary)] bg-[var(--brand-primary-glow)] px-1.5 py-0.5 rounded border border-[var(--brand-primary)]/20 cursor-help">
              +{remainingNames.length}
            </span>
            
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 5 }}
                  className="absolute left-0 top-full mt-2 z-50 min-w-[150px] p-2 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-xl shadow-2xl pointer-events-none"
                >
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-tertiary)] mb-2 px-1">Các đối tượng khác</div>
                  <div className="flex flex-col gap-1">
                    {remainingNames.map((name, i) => (
                      <div key={i} className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--bg-subtle)] px-2 py-1 rounded border border-[var(--border-subtle)]">
                        {name}
                      </div>
                    ))}
                  </div>
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-[var(--bg-surface-overlay)] border-t border-l border-[var(--border-default)] rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
