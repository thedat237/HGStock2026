import React from 'react';
import { motion } from 'motion/react';
import { MoreHorizontal, Bookmark, Eye } from 'lucide-react';
import type { Combo } from '../types';
import { useReel } from '../context/ReelContext';

export const VerticalReelCard: React.FC<{ combo: Combo; channel: any }> = ({ combo, channel }) => {
  const { openReel } = useReel();
  const audioResource = combo.resources?.find(r => r.type === 'Audio');

  return (
    <motion.div 
      onClick={() => openReel(combo.id)}
      className="relative aspect-video w-full rounded-2xl overflow-hidden group cursor-pointer border border-white/5 shadow-2xl shadow-black/50"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      {/* Background Image */}
      <img 
        src={combo.visual.url} 
        alt="Visual" 
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
        referrerPolicy="no-referrer"
      />
      
      {/* Blur/Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      
      {/* Header Actions (Top Right) */}
      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] text-white font-bold uppercase tracking-wider">4:19</div>
        <div className="p-2 bg-white/10 backdrop-blur-md rounded-full text-white">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 p-6 flex flex-col justify-end">
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-white text-xl font-bold leading-tight max-w-[80%]">
              {combo.title || combo.audio.name}
            </h3>
          </div>

          {/* Chips */}
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2">
              <span className="text-[10px] text-white/90 font-medium">{audioResource?.genre || 'Nhạc trẻ'}</span>
            </div>
            {audioResource?.bpm && (
              <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2">
                <span className="text-[10px] text-white/90 font-medium">{audioResource.bpm} BPM</span>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/20">
                <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="text-white/40 text-[9px] font-bold uppercase tracking-wider">Tạo bởi:</span>
                <span className="text-white text-[11px] font-bold">{channel.name}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-white/40" />
                <span className="text-[11px] text-white/60 font-medium">224</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-white/40" />
                <span className="text-[11px] text-white/60 font-medium">75</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
