import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Pin, MoreVertical } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Combo } from '../types';
import { useResources } from '../context/ResourceContext';
import { useReel } from '../context/ReelContext';

export const ComboCard: React.FC<{ combo: Combo }> = ({ combo }) => {
  const { openReel } = useReel();
  const navigate = useNavigate();
  const { togglePinned, pinnedIds } = useResources();
  const audioResource = combo.resources?.find(r => r.type === 'Audio');

  return (
    <motion.div 
      onClick={() => openReel(combo.id)}
      className="flex-none w-[260px] flex flex-col gap-2 group cursor-pointer relative"
      whileHover={{ y: -4 }}
    >
      {/* Visual Image Box */}
      <div className="relative aspect-[16/9] w-full rounded-[12px] overflow-hidden bg-[#1a1a1a] ring-1 ring-white/5 transition-all">
        <img 
          src={combo.visual.url} 
          alt="Visual" 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/10 transition-colors pointer-events-none" />
        
        {/* Top Info Strip */}
        <div className="absolute top-3 inset-x-3 flex items-start justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="h-[28px] px-2 rounded-[6px] bg-[#3e3e3e]/80 backdrop-blur-md text-white text-[13px] font-bold flex items-center justify-center">
              4:27
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              togglePinned(combo.id);
            }}
            className={cn("w-[28px] h-[28px] rounded-[8px] flex items-center justify-center transition-all pointer-events-auto", pinnedIds.has(combo.id) ? "bg-[var(--brand-primary)] text-white" : "bg-[#3e3e3e]/80 backdrop-blur-md text-white/90 hover:text-white")}
          >
            <Pin className={cn("w-4 h-4", pinnedIds.has(combo.id) ? "fill-current" : "")} />
          </button>
        </div>
      </div>

      {/* Bottom Info Section */}
      <div className="flex flex-col gap-0.5 text-left px-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
             <h3 className="text-[14px] leading-snug font-bold text-white truncate transition-colors">
               {combo.title || combo.audio.name}
             </h3>
             <p className="text-[12px] text-[#71717A] truncate mt-1">
               {audioResource?.genre || 'Minimal techno, minimal house...'}
             </p>
          </div>
          <button className="text-[#52525B] hover:text-white p-1 shrink-0 -mr-1 mt-0.5">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
