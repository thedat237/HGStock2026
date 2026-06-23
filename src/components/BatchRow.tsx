import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Calendar, MoreHorizontal, Users, Share2, Download, Archive, Pin, FileText, Tag, RotateCcw, XCircle } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Batch } from '../types';
import { useResources } from '../context/ResourceContext';
import { EditNotesModal } from './EditNotesModal';

export const BatchRow: React.FC<{ 
  batch: Batch, 
  onUpdate?: (id: string, updates: Partial<Batch>) => void,
  activeFilters?: string[],
  metricFilter?: string | null
}> = ({ batch, onUpdate, activeFilters, metricFilter }) => {
  const navigate = useNavigate();
  const { triggerDownloadBatch } = useResources();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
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

    const getTop = (counts: Record<string, number>, limit = 4) =>
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([val]) => val);

    return {
      genres: getTop(genreCounts, 4),
      moods: getTop(moodCounts, 2)
    };
  }, [batch.resources]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const location = useLocation();
  const isFilterNewActive = location.state?.filterNew;

  const allTags = [...batchMetadata.genres, ...batchMetadata.moods];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      onClick={() => !isEffectivelyRevoked && navigate(`/batch/${batch.id}`, { state: { initialFilter: metricFilter } })}
      data-is-new={batch.isNew}
      className={cn(
        "flex flex-col p-3 rounded-xl border bg-[var(--bg-surface)] transition-all duration-200 mb-4 relative overflow-visible",
        "border-[var(--border-default)] shadow-[0px_0px_5px_rgba(0,0,0,0.05)]",
        !isEffectivelyRevoked ? "cursor-pointer hover:border-[var(--brand-primary)] hover:shadow-md" : "cursor-not-allowed",
        isEffectivelyRevoked && "opacity-70",
        (isFilterNewActive && batch.isNew) ? "ring-1 ring-[var(--brand-primary)]/40" : ""
      )}
    >
      {/* Header: ID + badge + actions */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className={cn(
            "text-sm font-semibold truncate",
            isEffectivelyRevoked ? "text-[var(--text-tertiary)]" : "text-[var(--text-primary)]"
          )}>
            {batch.name}
          </h3>
          {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]">
              Mới
            </span>
          )}
          {isExpiringSoon && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)]">
              Sắp hết hạn
            </span>
          )}
          {isEffectivelyRevoked && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]">
              {isExpired ? 'Hết hạn' : 'Thu hồi'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          {onUpdate && (
            <>
              <button
                onClick={() => triggerDownloadBatch(batch.id, batch.name, batch.resources)}
                className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] rounded-lg transition-all"
                title="Tải xuống"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => onUpdate(batch.id, { isPinned: !batch.isPinned })}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  batch.isPinned
                    ? "text-[var(--brand-primary)] bg-[var(--brand-primary-glow)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)]"
                )}
                title={batch.isPinned ? 'Bỏ ghim' : 'Ghim'}
              >
                <Pin className={cn("w-4 h-4", batch.isPinned && "fill-current")} />
              </button>
            </>
          )}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] rounded-lg transition-all"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-lg z-50 overflow-hidden"
                >
                  <div className="p-1.5">
                    <button
                      onClick={() => { triggerDownloadBatch(batch.id, batch.name, batch.resources); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải xuống ({batch.total})</span>
                    </button>
                    <button
                      onClick={() => { setIsEditingNotes(true); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Ghi chú & Tag</span>
                    </button>
                    <button
                      onClick={() => { onUpdate?.(batch.id, { isArchivedManually: !batch.isArchivedManually }); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <Archive className="w-4 h-4" />
                      <span>{batch.isArchivedManually ? 'Hủy lưu trữ' : 'Lưu trữ'}</span>
                    </button>
                    <div className="h-px bg-[var(--border-default)] my-1" />
                    <button
                      onClick={() => { onUpdate?.(batch.id, { isRevoked: !batch.isRevoked }); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      {batch.isRevoked ? <RotateCcw className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>{batch.isRevoked ? 'Khôi phục' : 'Thu hồi'}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Body: left stats panel + right tags panel */}
      <div className="flex gap-5 mb-3">
        {/* Left: resource count + progress */}
        <div className="flex-1 flex flex-col gap-3 p-3 rounded-xl bg-[var(--bg-surface-raised)] border border-[var(--border-default)]">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
              batch.primaryType === 'Audio'
                ? "bg-[var(--batch-icon-audio-bg)] border-[var(--batch-icon-audio-border)]"
                : "bg-[var(--batch-icon-video-bg)] border-[var(--batch-icon-video-border)]"
            )}>
              {batch.primaryType === 'Audio'
                ? <img src="/icons/music.svg" alt="" className="w-6 h-6" />
                : <img src="/icons/video-play.svg" alt="" className="w-6 h-6" />
              }
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold leading-none text-[var(--text-primary)]">{batch.total}</span>
              <span className="text-sm text-[var(--text-tertiary)]">Tài nguyên</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-tertiary)]">Sử dụng</span>
              <span className={cn(
                "text-sm font-medium px-2 py-0.5 rounded",
                usageRate >= 80
                  ? "bg-[var(--badge-danger-border)] text-[var(--badge-danger-text)]"
                  : "bg-[var(--bg-subtle)] text-[var(--text-tertiary)]"
              )}>
                {usageRate}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--progress-track)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usageRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ backgroundColor: isEffectivelyRevoked ? 'var(--badge-danger-text)' : 'var(--progress-fill)' }}
              />
            </div>
          </div>
        </div>

        {/* Right: genre & mood tags */}
        <div className="flex-1 flex flex-col gap-2 p-3 rounded-xl bg-[var(--bg-surface-raised)] border border-[var(--border-default)]">
          <span className="text-sm text-[var(--text-tertiary)]">Thể loại & Mood</span>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag, idx) => (
              <div
                key={idx}
                className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm text-[var(--text-secondary)]"
              >
                {tag}
              </div>
            ))}
            {batch.customTags?.map((tag, idx) => (
              <div
                key={`ct-${idx}`}
                className="px-2 py-1 rounded-lg bg-[var(--brand-primary-glow)] border border-[var(--brand-primary)]/30 text-sm text-[var(--brand-primary)]"
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: date + target info */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 text-[var(--text-tertiary)] shrink-0">
          <Calendar className="w-3.5 h-3.5" />
          <span className="text-sm">
            {new Date(batch.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </span>
        </div>

        <div className="w-px h-3 bg-[var(--border-default)] shrink-0" />

        <div className="flex items-center gap-1.5 min-w-0">
          {batch.targetType === 'Dự án' ? (
            <Layers className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          ) : batch.targetType === 'Kênh' ? (
            <Share2 className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          ) : (
            <Users className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          )}
          <span className="text-sm text-[var(--text-tertiary)] shrink-0">
            {batch.targetType === 'Dự án' ? 'Dự án:' : batch.targetType === 'Kênh' ? 'Kênh:' : 'P.Ban:'}
          </span>
          <span className="text-sm font-semibold text-[var(--text-secondary)] truncate">
            {batch.targetNames.join(', ')}
          </span>
        </div>

        {batch.notes && (
          <>
            <div className="w-px h-3 bg-[var(--border-default)] shrink-0" />
            <div className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] italic truncate max-w-[200px]">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{batch.notes}</span>
            </div>
          </>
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
