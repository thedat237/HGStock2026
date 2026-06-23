import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

export const DropdownFilter = ({ icon: Icon, label, options, selectedValue, onSelect }: { icon?: any, label: string, options: string[], selectedValue: string, onSelect: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "h-[32px] flex items-center gap-2 px-[12px] bg-[#191818] border border-[#2b2b2b] rounded-[8px] hover:bg-[#222222] transition-all text-[14px] font-medium leading-[20px] whitespace-nowrap",
          selectedValue ? "text-[var(--brand-primary)] border-[var(--brand-primary)]/30" : "text-[var(--text-primary)]"
        )}
      >
        <span>{selectedValue || label}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform text-[#828181]", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-48 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-2xl shadow-2xl z-50 overflow-hidden py-1 max-h-64 overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => {
                  onSelect('');
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-4 py-2 text-[11px] font-bold transition-colors hover:bg-[var(--overlay-hover)]",
                  !selectedValue ? "text-[var(--brand-primary)] bg-[var(--brand-primary)]/5" : "text-[var(--text-secondary)]"
                )}
              >
                Tất cả
              </button>
              {options.map(opt => (
                <button
                  key={opt}
                  onClick={() => {
                    onSelect(opt);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-[11px] font-bold transition-colors hover:bg-[var(--overlay-hover)]",
                    selectedValue === opt ? "text-[var(--brand-primary)] bg-[var(--brand-primary)]/5" : "text-[var(--text-secondary)]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
