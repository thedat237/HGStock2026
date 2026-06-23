import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Search, Download, Plus, Play, Music, Sparkles, X, Video, Image, ChevronDown, ChevronUp, Pin, Pause } from 'lucide-react';
import { cn } from '../utils/cn';
import { MOCK_COMBOS } from '../data';
import { useResources } from '../context/ResourceContext';

export const SmartResourceReelModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  initialComboId: string;
}> = ({ isOpen, onClose, initialComboId }) => {
  const navigate = useNavigate();
  const { togglePinned, pinnedIds, addToDraftVideos, addToDraftAudios, addMultipleToDraft, setIsDraftPanelOpen } = useResources();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showResources, setShowResources] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  
  const currentCombo = useMemo(() => {
    const idx = MOCK_COMBOS.findIndex(c => c.id === initialComboId);
    if (idx === -1) return MOCK_COMBOS[0];
    return MOCK_COMBOS[(idx + currentIndex + MOCK_COMBOS.length) % MOCK_COMBOS.length];
  }, [initialComboId, currentIndex]);

  const groupedResources = useMemo(() => {
    if (!currentCombo.resources) return { video: [], audio: [] };
    return {
      video: currentCombo.resources.filter(r => r.type === 'Video' || r.type === 'Image'),
      audio: currentCombo.resources.filter(r => r.type === 'Audio')
    };
  }, [currentCombo]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && isOpen) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) return 0;
          return prev + 0.5;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isOpen, currentIndex]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!isOpen || showResources) return;
      // Debounce or threshold for wheel events to prevent rapid switching
      if (Math.abs(e.deltaY) > 50) {
        setCurrentIndex(prev => e.deltaY > 0 ? prev + 1 : prev - 1);
        setProgress(0);
      }
    };
    window.addEventListener('wheel', handleWheel);
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isOpen, showResources]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowUp') {
        setCurrentIndex(prev => prev - 1);
        setProgress(0);
      }
      if (e.key === 'ArrowDown') {
        setCurrentIndex(prev => prev + 1);
        setProgress(0);
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-[var(--bg-canvas)]/80 backdrop-blur-sm flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img 
            src={currentCombo.visual.url} 
            alt="Background" 
            className="w-full h-full object-cover opacity-20 blur-xl"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-canvas)]/80 via-transparent to-[var(--bg-canvas)]/90" />
        </div>

        <div className="relative aspect-video w-[85vw] max-w-6xl bg-[var(--bg-canvas-deep)] shadow-2xl overflow-hidden rounded-2xl border border-[var(--border-default)] flex flex-col z-10">
          <div className="absolute inset-0 z-0">
             <img 
              src={currentCombo.visual.url} 
              alt="Reel Content" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-6 left-6 z-20">
              <div className="flex items-center gap-2 bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] px-3 py-1.5 rounded-full">
                <Sparkles className="w-3 h-3 text-[var(--brand-primary)]" />
                <span className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">Cảm xúc phù hợp: {currentCombo.audio.tag}</span>
              </div>
            </div>
          </div>

          <div className="absolute right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-5 items-center">
             <button 
              onClick={() => setShowResources(!showResources)}
              className="flex flex-col items-center group"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Tài nguyên</span>
            </button>

            <button 
              onClick={() => setIsPinned(!isPinned)}
              className="flex flex-col items-center group"
            >
              <div className={cn(
                "w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border flex items-center justify-center transition-all shadow-lg",
                isPinned ? "border-[var(--brand-primary)] text-[var(--brand-primary)]" : "border-[var(--border-subtle)] text-[var(--text-primary)] group-hover:bg-[var(--overlay-hover)]"
              )}>
                <Pin className={cn("w-5 h-5", isPinned ? "fill-current" : "")} />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Ghim</span>
            </button>

            <button className="flex flex-col items-center group">
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                <Download className="w-5 h-5 text-[var(--text-primary)]" />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Tải về</span>
            </button>

            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex flex-col items-center group"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-30 p-8 pt-24 bg-gradient-to-t from-[var(--bg-canvas-deep)] via-[var(--bg-canvas-deep)]/40 to-transparent">
            <div className="max-w-[70%]">
              <div className="flex flex-wrap gap-2 mb-4">
                {currentCombo.tags?.map((tag, i) => (
                  <span key={`${tag}-${i}`} className="badge bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border-[var(--border-subtle)] text-[var(--text-primary)] text-[10px] font-bold tracking-widest">{tag}</span>
                ))}
              </div>

              <div className="relative h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden cursor-pointer group mb-2">
                <div 
                  className="absolute top-0 left-0 h-full bg-[var(--brand-primary)] shadow-lg shadow-[var(--brand-primary)]/20 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest">
                <span>0:{(Math.floor(progress * 0.3)).toString().padStart(2, '0')}</span>
                <span>0:30</span>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showResources && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowResources(false)}
                  className="fixed inset-0 z-[120] bg-[var(--bg-canvas)]/60 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="fixed top-0 right-0 bottom-0 w-[400px] max-w-full z-[130] bg-[var(--bg-surface-overlay)]/95 backdrop-blur-2xl p-6 flex flex-col border-l border-[var(--border-default)] shadow-2xl"
                >
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-[0.2em]">Tài nguyên trong bản mix</h4>
                  <button onClick={() => setShowResources(false)} className="icon-btn w-10 h-10">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-8 no-scrollbar">
                  {/* Video Section */}
                  {groupedResources.video.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Video className="w-3 h-3 text-[var(--brand-primary)]" />
                        <h5 className="text-[10px] font-black text-[var(--text-tertiary)] uppercase tracking-widest">Video & Hình ảnh</h5>
                      </div>
                      <div className="space-y-3">
                        {groupedResources.video.map(res => (
                          <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                            <div className="w-14 h-14 rounded-lg bg-[var(--bg-canvas)]/50 overflow-hidden shrink-0 border border-[var(--border-subtle)]">
                               <img 
                                src={res.url} 
                                alt={res.title} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-[var(--text-primary)] truncate mb-1">{res.title}</p>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`);
                                  }}
                                  className="text-[10px] text-[var(--brand-primary)] font-bold uppercase tracking-widest hover:underline"
                                >
                                  {res.batchId}
                                </button>
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`, { 
                                      state: { 
                                        typeFilter: 'Video',
                                        searchQuery: res.aiTags?.[0] || res.title,
                                        clearSearch: false
                                      } 
                                    });
                                  }}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Find Similar Visuals"
                                >
                                  <Search className="w-3 h-3" />
                                </button>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <div className="flex gap-1.5">
                                  {res.aiTags?.slice(0, 2).map((tag, i) => (
                                    <span key={`${tag}-${i}`} className="text-[9px] font-bold text-[var(--text-secondary)] bg-[var(--bg-surface-overlay)]/40 px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">#{tag}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => addToDraftVideos(res)}
                              className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white transition-all shrink-0"
                              title="Thêm vào Bản nháp YouTube"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Audio Section */}
                  {groupedResources.audio.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Music className="w-3 h-3 text-[var(--brand-primary)]" />
                        <h5 className="text-[10px] font-black text-[var(--text-tertiary)] uppercase tracking-widest">Âm thanh</h5>
                      </div>
                      <div className="space-y-3">
                        {groupedResources.audio.map(res => (
                          <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                            <div className="w-14 h-14 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center shrink-0 border border-[var(--brand-primary)]/20">
                              <Music className="w-6 h-6 text-[var(--brand-primary)]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {res.isUsed && (
                                  <span className="px-1.5 py-0.5 rounded bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)] text-[8px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</span>
                                )}
                                <p className="text-[11px] font-bold text-[var(--text-primary)] truncate">{res.title}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`);
                                  }}
                                  className="text-[10px] text-[var(--brand-primary)] font-bold uppercase tracking-widest hover:underline"
                                >
                                  {res.batchId}
                                </button>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-widest font-bold bg-[var(--bg-surface-overlay)]/40 px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">{res.genre} • {res.mood}</span>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`, { 
                                      state: { 
                                        typeFilter: 'Audio',
                                        genreFilter: res.genre,
                                        moodFilter: res.mood,
                                        bpmFilter: res.bpm,
                                        clearSearch: true
                                      } 
                                    });
                                  }}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Tìm kiếm vibe tương tự"
                                >
                                  <Search className="w-3 h-3" />
                                </button>
                                <button className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                                  <Download className="w-3 h-3" />
                                </button>
                                <button 
                                  onClick={() => togglePinned(res.id)}
                                  className={cn("p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors", pinnedIds.has(res.id) ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]")}
                                >
                                  <Pin className={cn("w-3 h-3", pinnedIds.has(res.id) ? "fill-current" : "")} />
                                </button>
                                <button 
                                  onClick={() => addToDraftAudios(res)}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Thêm vào Bản nháp"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 mt-6">
                  <button 
                    onClick={() => {
                      if (currentCombo.resources) {
                        addMultipleToDraft(currentCombo.resources);
                        setIsDraftPanelOpen(true);
                        // If showResources was true, we close the resource panel first and then the modal
                        setShowResources(false);
                        onClose();
                      }
                    }}
                    className="flex-1 py-3 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/20 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[var(--brand-primary)] hover:text-white transition-all shadow-lg hover:shadow-[var(--brand-primary)]/20"
                  >
                    Thêm vào bản nháp
                  </button>
                  <button className="flex-1 py-3 bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[var(--overlay-hover)] transition-all">
                    Tải về
                  </button>
                </div>
              </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-8 right-8 z-[110] w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center gap-6 text-[var(--text-tertiary)]/20">
          <div className="flex flex-col items-center gap-2">
            <ChevronUp className="w-5 h-5 animate-bounce" />
            <div className="w-1 h-24 rounded-full bg-[var(--bg-subtle)] relative overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 w-full bg-[var(--brand-primary)]/40"
                animate={{ 
                  height: `${((MOCK_COMBOS.findIndex(c => c.id === initialComboId) + currentIndex) % MOCK_COMBOS.length + 1) / MOCK_COMBOS.length * 100}%` 
                }}
              />
            </div>
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] [writing-mode:vertical-lr] rotate-180">Cuộn để Khám phá</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
