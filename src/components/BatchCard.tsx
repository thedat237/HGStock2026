import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Layers, Search, Download, Archive, Music, Video, Image, Pin, RefreshCw, AlertTriangle, PinOff, FileText, Tag, Package } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Resource, Batch } from '../types';
import { useResources } from '../context/ResourceContext';
import { EditNotesModal } from './EditNotesModal';

export const BatchCard: React.FC<{ 
  batch: Batch, 
  onUpdate?: (id: string, updates: Partial<Batch>) => void,
  activeFilters?: string[],
  metricFilter?: string | null
}> = ({ 
  batch, 
  onUpdate,
  activeFilters,
  metricFilter
}) => {
  const navigate = useNavigate();
  const { triggerDownloadBatch } = useResources();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const usageRate = Math.round((batch.used / batch.total) * 100);
  const now = new Date();
  const expiryDate = new Date(batch.expiryDate);
  const isExpired = expiryDate < now;
  const sevenDaysFromNow = new Date(now);
  sevenDaysFromNow.setDate(now.getDate() + 7);
  const isExpiringSoon = !batch.isRevoked && !isExpired && expiryDate <= sevenDaysFromNow;
  const isEffectivelyRevoked = batch.isRevoked || isExpired;

  const batchMetadata = useMemo(() => {
    if (!batch.resources || batch.resources.length === 0) return { genres: [], moods: [] };
    
    const genreCounts: Record<string, number> = {};
    const moodCounts: Record<string, number> = {};
    
    batch.resources.forEach(res => {
      if (res.genre) genreCounts[res.genre] = (genreCounts[res.genre] || 0) + 1;
      if (res.mood) moodCounts[res.mood] = (moodCounts[res.mood] || 0) + 1;
    });

    const getTop = (counts: Record<string, number>) => 
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([val]) => val);

    return {
      genres: getTop(genreCounts),
      moods: getTop(moodCounts)
    };
  }, [batch.resources]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHovered && batch.images.length > 1) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % batch.images.length);
      }, 800);
    } else {
      setCurrentImageIndex(0);
    }
    return () => clearInterval(interval);
  }, [isHovered, batch.images.length]);
  
  const location = useLocation();
  const isFilterNewActive = location.state?.filterNew;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={() => !batch.isRevoked && navigate(`/batch/${batch.id}`, { state: { initialFilter: metricFilter } })}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-is-new={batch.isNew}
      className={cn(
        "glass-card overflow-hidden group h-full flex flex-col transition-all duration-300 hover:-translate-y-1 relative",
        !batch.isRevoked ? "cursor-pointer hover:border-[var(--brand-primary)]" : "cursor-not-allowed",
        (isFilterNewActive && batch.isNew) ? "ring-1 ring-[var(--brand-primary)]/40 bg-[var(--brand-primary-glow)]" : ""
      )}
    >
      {batch.isRevoked && (
        <div className="absolute inset-0 bg-[var(--badge-danger-bg)]/20 pointer-events-none z-20" />
      )}

      {/* Large Image with Badge & Slideshow / Grid Preview */}
      <div className="relative h-36 w-full bg-[var(--progress-track)] overflow-hidden shrink-0 flex gap-0.5 p-0.5">
        {Array.from({ length: 3 }).map((_, i) => {
          const img = batch.images[i % batch.images.length];
          return (
            <div key={i} className="flex-1 relative group/img overflow-hidden rounded-md">
              <motion.img
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                src={img}
                alt={`${batch.name} preview ${i}`}
                className={cn(
                  "w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110",
                  batch.isRevoked && "grayscale"
                )}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-[var(--brand-primary)]/10 opacity-0 group-hover/img:opacity-100 transition-opacity" />
            </div>
          );
        })}
        
        {/* Resource Count Badge */}
        <div className="absolute top-3 left-3 z-10">
          <div className={cn(
            "px-2 py-1 border rounded-md flex items-center gap-1.5 backdrop-blur-md",
            batch.isRevoked ? "bg-[var(--badge-danger-bg)] border-[var(--badge-danger-border)]" : "bg-[var(--brand-primary)]/20 border-[var(--brand-primary)]/30"
          )}>
            <Layers className={cn("w-3 h-3", batch.isRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")} />
            <span className={cn("text-[10px] font-black", batch.isRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")}>
              {batch.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Target Type Badge */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end z-10">
          <div className="bg-[var(--bg-surface-overlay)]/60 backdrop-blur-md text-[var(--text-secondary)] text-[9px] font-black px-2 py-1 rounded uppercase tracking-widest border border-[var(--border-subtle)]">
            {batch.targetType}
          </div>
          {batch.primaryType === 'Audio' ? (
            <div className="badge badge-audio shadow-lg">
              <Music className="w-2.5 h-2.5" />
              <span>Audio</span>
            </div>
          ) : (
            <div className="badge badge-visual shadow-lg">
              <Video className="w-2.5 h-2.5" />
              <span>Visual</span>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-3 left-3 flex flex-col gap-1.5 z-10">
          {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && (
            <div className="bg-neon-green text-dark-bg text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-neon-green/20">
              Mới
            </div>
          )}
          {isExpiringSoon && (
            <div className="bg-yellow-500 text-dark-bg text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-yellow-500/20">
              Sắp hết hạn
            </div>
          )}
          {isEffectivelyRevoked && (
            <div className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-red-500/20">
              {isExpired ? 'Đã hết hạn' : 'Bị thu hồi'}
            </div>
          )}
        </div>

        {/* Quick View Overlay on Hover */}
        {!isEffectivelyRevoked && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4 pointer-events-none"
          >
            <div className="flex items-center gap-2 text-[10px] font-bold text-neon-green uppercase tracking-widest">
              <Search className="w-3 h-3" />
              <span>Nhấn để xem chi tiết</span>
            </div>
          </motion.div>
        )}

        {/* Action Buttons Overlay */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          {onUpdate && (
            <>
              <button 
                onClick={() => triggerDownloadBatch(batch.id, batch.name, batch.resources)}
                className="icon-btn"
                title="Tải xuống tất cả tài nguyên"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <button 
                onClick={() => onUpdate(batch.id, { isPinned: !batch.isPinned })}
                className={cn(
                  "icon-btn",
                  batch.isPinned && "active"
                )}
                title={batch.isPinned ? "Bỏ ghim" : "Ghim vào mục hoạt động"}
              >
                {batch.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
              </button>

              <button 
                onClick={() => setIsEditingNotes(true)}
                className="icon-btn"
                title="Ghi chú & Tag"
              >
                <FileText className="w-3.5 h-3.5" />
              </button>
              
              {batch.isArchivedManually || (new Date(batch.expiryDate) < new Date() && !batch.isRestored) || batch.projectStatus === 'Closed' ? (
                <button 
                  onClick={() => onUpdate(batch.id, { isRestored: true, isArchivedManually: false })}
                  className="icon-btn"
                  title="Khôi phục hoạt động"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button 
                  onClick={() => onUpdate(batch.id, { isArchivedManually: true })}
                  className="icon-btn"
                  title="Chuyển vào lưu trữ"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
              )}

              <button 
                onClick={() => onUpdate(batch.id, { isRevoked: !batch.isRevoked })}
                className={cn(
                  "icon-btn",
                  batch.isRevoked && "text-red-500 bg-red-500/10 border-red-500/30"
                )}
                title={batch.isRevoked ? "Cấp lại bản quyền" : "Thu hồi bản quyền"}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start gap-4 mb-2">
          {onUpdate && (
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdate(batch.id, { isPinned: !batch.isPinned }); }}
              className={cn(
                "mt-0.5 p-1 rounded-md transition-all shrink-0",
                batch.isPinned 
                  ? "text-neon-green bg-neon-green/10" 
                  : "text-white/20 hover:text-white/40 hover:bg-white/5"
              )}
              title={batch.isPinned ? "Bỏ ghim" : "Ghim đợt"}
            >
              {batch.isPinned ? <Pin className="w-4 h-4 fill-neon-green" /> : <Pin className="w-4 h-4" />}
            </button>
          )}
          <div className="flex flex-col gap-2 min-w-0">
            <h3 className={cn(
              "text-base leading-6 font-bold tracking-wide transition-colors truncate mb-1",
              isEffectivelyRevoked ? "text-red-500" : "text-[var(--text-primary)]"
            )}>
              {batch.name}
            </h3>

            {/* Primary Stats Panel */}
            <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5 border border-white/10 mb-2">
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-blue-500/20 text-blue-400">
                <Package className="w-3.5 h-3.5" />
                <span className="text-xs font-black font-['Arial']">{batch.total}</span>
              </div>
              <div className="flex-1 flex items-center gap-1.5 overflow-hidden">
                {batchMetadata.genres.slice(0, 2).map((genre, idx) => (
                  <span key={idx} className="text-[10px] font-black uppercase tracking-wider text-pink-400 bg-pink-400/10 px-1.5 py-0.5 rounded">
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            {/* Resource Preview Items - Compact Grid */}
            <div className="grid grid-cols-4 gap-1.5 mb-4">
              {batch.images.slice(0, 4).map((img, i) => (
                <div key={i} className="aspect-square rounded-md overflow-hidden border border-white/10 relative group/pvw">
                  <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/10 group-hover/pvw:bg-transparent transition-colors" />
                </div>
              ))}
            </div>
            
            <div className="flex items-center flex-wrap gap-2 mb-2">
              {batch.primaryType === 'Audio' ? (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[9px] font-black uppercase">
                  <Music className="w-3 h-3" />
                  <span>Audio</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-500 text-[9px] font-black uppercase">
                  <Video className="w-3 h-3" />
                  <span>Visual</span>
                </div>
              )}
              {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && <span className="text-[9px] bg-neon-green text-dark-bg px-2 py-0.5 rounded font-black uppercase shadow-sm">Mới</span>}
              {isExpiringSoon && <span className="text-[9px] bg-yellow-500 text-dark-bg px-2 py-0.5 rounded font-black uppercase shadow-sm">Sắp hết hạn</span>}
            </div>

            <div className="flex items-center justify-between mt-auto">
              <span className="text-[10px] text-white/30 font-mono tracking-widest">
                {new Date(batch.date).toLocaleDateString('vi-VN')}
              </span>
              
              <div className="flex items-center gap-1">
                {batchMetadata.moods.slice(0, 1).map((mood, idx) => (
                  <div key={idx} className="bg-white/5 px-1.5 py-0.5 rounded text-[9px] text-white/40 border border-white/5 opacity-60">
                    {mood}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-white/5">
          <div className="flex justify-between text-xs mb-2">
            <div className="flex flex-col">
              <span className="text-[var(--text-tertiary)] uppercase tracking-widest text-[9px] font-bold">Tỉ lệ sử dụng</span>
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                {batch.used.toLocaleString()} / {batch.total.toLocaleString()} tài nguyên
              </span>
            </div>
            <span className={cn("font-mono self-end", isEffectivelyRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")}>
              {usageRate}%
            </span>
          </div>
          <div className="progress-bar-container">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${usageRate}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="progress-bar-fill"
              style={{ backgroundColor: isEffectivelyRevoked ? '#ef4444' : 'var(--progress-fill)' }}
            />
          </div>
        </div>

        {/* Notes & Custom Tags */}
        {(batch.notes || (batch.customTags && batch.customTags.length > 0)) && (
          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
            {batch.notes && (
              <div className="flex items-center gap-1 text-[8px] text-white/60 bg-white/5 px-2 py-0.5 rounded border border-white/10 max-w-full">
                <FileText className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{batch.notes}</span>
              </div>
            )}
            {batch.customTags?.map((tag, i) => (
              <div key={i} className="flex items-center gap-1 text-[8px] text-neon-green/80 bg-neon-green/5 px-2 py-0.5 rounded border border-neon-green/20">
                <Tag className="w-2.5 h-2.5 shrink-0" />
                <span>{tag}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <EditNotesModal 
        batch={batch}
        isOpen={isEditingNotes}
        onClose={() => setIsEditingNotes(false)}
        onSave={(notes, tags) => onUpdate?.(batch.id, { notes, customTags: tags })}
      />
    </motion.div>
  );
};
