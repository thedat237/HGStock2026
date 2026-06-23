import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { Batch } from '../types';

export const EditNotesModal: React.FC<{
  batch: Batch,
  isOpen: boolean,
  onClose: () => void,
  onSave: (notes: string, tags: string[]) => void
}> = ({ batch, isOpen, onClose, onSave }) => {
  const [notes, setNotes] = useState(batch.notes || '');
  const [tagsInput, setTagsInput] = useState(batch.customTags?.join(', ') || '');

  useEffect(() => {
    if (isOpen) {
      setNotes(batch.notes || '');
      setTagsInput(batch.customTags?.join(', ') || '');
    }
  }, [isOpen, batch.notes, batch.customTags]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--bg-canvas)]/60 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card p-6 border border-[var(--border-default)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-[var(--brand-primary)] uppercase tracking-widest">Ghi chú & Tag</h3>
          <button onClick={onClose} className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"><X className="w-4 h-4" /></button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] text-[var(--text-tertiary)] uppercase mb-1.5 font-bold">Ghi chú</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:neon-border outline-none transition-all resize-none h-24 custom-scrollbar"
              placeholder="Nhập ghi chú quan trọng cho đợt tài nguyên này..."
            />
          </div>
          
          <div>
            <label className="block text-[10px] text-[var(--text-tertiary)] uppercase mb-1.5 font-bold">Tag tùy chỉnh (cách nhau bằng dấu phẩy)</label>
            <input 
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:neon-border outline-none transition-all"
              placeholder="Vidu: Urgent, Special, Exclusive..."
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-xs font-bold hover:bg-[var(--overlay-hover)] transition-all border border-[var(--border-subtle)]"
          >
            Hủy
          </button>
          <button 
            onClick={() => {
              const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
              onSave(notes, tags);
              onClose();
            }}
            className="flex-1 px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-[var(--text-on-brand)] text-xs font-bold shadow-lg shadow-[var(--brand-primary)]/20 transition-all hover:scale-105"
          >
            Lưu thay đổi
          </button>
        </div>
      </motion.div>
    </div>
  );
};
