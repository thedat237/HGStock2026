import React from 'react';
import { motion } from 'motion/react';
import { Download, Plus, Play, Pin } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Resource } from '../types';
import { useResources } from '../context/ResourceContext';

export const ResourceCard: React.FC<{ resource: Resource }> = ({ resource }) => {
  const { togglePinned, pinnedIds, addToDraftVideos, addToDraftAudios } = useResources();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className={cn(
        "aspect-video rounded-xl overflow-hidden cursor-pointer relative group ring-2 transition-all bg-black/40",
        "ring-transparent hover:ring-white/20"
      )}
    >
      <div className="w-full h-full flex items-center justify-center relative">
        <img 
          src={resource.url} 
          alt={resource.title} 
          className="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        {resource.type === 'Video' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
            <Play className="w-8 h-8 text-white fill-white animate-pulse" />
          </div>
        )}
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-white truncate">{resource.title}</p>
            <div className="flex items-center gap-2">
              <p className="text-[8px] text-white/60 uppercase tracking-widest">{resource.type}</p>
              <span className="text-[8px] text-white/40">•</span>
              <p className="text-[8px] text-white/60 uppercase tracking-widest">{resource.aspectRatio}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button className="p-1.5 rounded-lg bg-white/10 hover:bg-neon-green hover:text-dark-bg transition-all text-white/60 hover:text-white">
              <Download className="w-3 h-3" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); togglePinned(resource.id); }}
              className={cn("p-1.5 rounded-lg transition-all", pinnedIds.has(resource.id) ? "text-neon-green bg-neon-green/10" : "text-white/60 hover:text-white hover:bg-white/10")}
            >
              <Pin className={cn("w-3 h-3", pinnedIds.has(resource.id) ? "fill-current" : "")} />
            </button>
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                if (resource.type === 'Video') addToDraftVideos(resource);
                else if (resource.type === 'Audio') addToDraftAudios(resource);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-neon-green hover:text-dark-bg transition-all text-white/60 hover:text-white"
              title="Add to YouTube Draft"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="absolute top-2 left-2 flex gap-1">
        {resource.isUsed && (
          <div className="px-1.5 py-0.5 rounded bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)] text-[8px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</div>
        )}
        {pinnedIds.has(resource.id) && (
          <div className="bg-white/20 backdrop-blur-md p-1 rounded-md">
            <Pin className="w-2.5 h-2.5 text-white fill-white" />
          </div>
        )}
      </div>
    </motion.div>
  );
};
