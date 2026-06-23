import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, Plus, Play, Music, X, Video, ChevronDown, Trash2, Pause } from 'lucide-react';
import { cn } from '../utils/cn';
import { useResources } from '../context/ResourceContext';

export const QuickDraftPanel: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { draftVideos, draftAudios, removeFromDraftVideos, removeFromDraftAudios, clearDraft, isPlaying, setIsPlaying, playingAudioId, setPlayingAudioId } = useResources();
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  const currentVideo = draftVideos[activePreviewIndex];
  const [progress, setProgress] = useState(0);
  const VIDEO_DURATION_MS = 3000; // 3 seconds per clip for preview

  useEffect(() => {
    if (draftVideos.length > 0 && activePreviewIndex >= draftVideos.length) {
      setActivePreviewIndex(0);
    }
    if (draftVideos.length > 0 && selectedVideoIndex >= draftVideos.length) {
      setSelectedVideoIndex(0);
    }
  }, [draftVideos.length, activePreviewIndex, selectedVideoIndex]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && draftVideos.length > 0) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setActivePreviewIndex(current => (current + 1) % draftVideos.length);
            return 0;
          }
          return prev + (100 / (VIDEO_DURATION_MS / 50));
        });
      }, 50);
    } else {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [isPlaying, draftVideos.length]);

  if (!isOpen) return null;

  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] p-3 rounded-2xl shadow-2xl cursor-pointer hover:bg-[var(--overlay-hover)] hover:neon-border transition-all duration-300"
        onClick={() => setIsMinimized(false)}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--brand-primary)] animate-pulse" />
          <span className="text-xs font-black uppercase tracking-widest text-[var(--text-primary)]">Draft</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold text-[var(--text-tertiary)] px-2 border-l border-[var(--border-subtle)] ml-1">
          <div className="flex items-center gap-1.5">
            <Video className="w-3 h-3" />
            <span>{draftVideos.length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Music className="w-3 h-3" />
            <span>{draftAudios.length}</span>
          </div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="icon-btn w-6 h-6 ml-1"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-x-0 bottom-0 h-[85vh] lg:h-[450px] bg-[var(--bg-surface-overlay)] border-t border-[var(--border-default)] z-50 flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--brand-primary)] animate-pulse" />
            <h2 className="text-xs lg:text-sm font-black uppercase tracking-[0.2em] hidden sm:block text-[var(--text-primary)]">Xem trước bản nháp YouTube</h2>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] sm:hidden text-[var(--text-primary)]">Bản nháp</h2>
          </div>
          <div className="h-4 w-px bg-[var(--border-subtle)]" />
          <div className="flex items-center gap-2 lg:gap-4 text-[10px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">
            <div className="flex items-center gap-1.5">
              <Video className="w-3 h-3" />
              <span>{draftVideos.length} <span className="hidden sm:inline">Videos</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Music className="w-3 h-3" />
              <span>{draftAudios.length} <span className="hidden sm:inline">Audios</span></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 lg:gap-3">
          <button 
            onClick={clearDraft}
            className="px-3 lg:px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all hidden sm:block"
          >
            Xóa tất cả
          </button>
          <button 
            className="px-4 lg:px-6 py-1.5 bg-[var(--brand-primary)] text-[var(--text-on-brand)] rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-[var(--brand-primary)]/20"
          >
            Xuất file
          </button>
          <button 
            onClick={() => setIsMinimized(true)}
            className="icon-btn w-10 h-10"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <button 
            onClick={onClose}
            className="icon-btn w-10 h-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Preview Player */}
        <div className="w-full lg:w-[400px] xl:w-[500px] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] p-3 flex flex-col gap-4 bg-[var(--bg-subtle)] shrink-0 overflow-y-auto lg:overflow-visible">
          <div className="aspect-video bg-[var(--bg-canvas-deep)] rounded-xl overflow-hidden border border-[var(--border-default)] relative group shadow-2xl">
            {currentVideo ? (
              <>
                <img 
                  src={currentVideo.url} 
                  className="w-full h-full object-cover" 
                  alt="Preview"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-canvas)]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">{currentVideo.title}</p>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">Part {activePreviewIndex + 1} of {draftVideos.length}</p>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--text-tertiary)]/20">
                <Video className="w-12 h-12 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">Chưa chọn video</p>
              </div>
            )}
            
            {/* Playback Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-16 h-16 rounded-full bg-[var(--bg-canvas)]/20 backdrop-blur-md border border-[var(--border-default)] flex items-center justify-center text-[var(--text-primary)] opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
            </div>

            {/* YouTube-style Progress Bar */}
            {draftVideos.length > 0 && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--bg-canvas)]/40 overflow-hidden">
                <div 
                  className="h-full bg-[var(--brand-primary)] transition-all duration-75 ease-linear shadow-[var(--shadow-neon)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>

          {/* Audio Status */}
          <div className="glass-card p-4 bg-[var(--bg-surface-overlay)]/40">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Âm thanh hiện tại</span>
              </div>
              {draftAudios.length > 0 && (
                <span className="text-[10px] font-mono text-[var(--brand-primary)]">01 / {draftAudios.length.toString().padStart(2, '0')}</span>
              )}
            </div>
            
            {draftAudios.length > 0 ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center border border-[var(--brand-primary)]/20">
                  {isPlaying ? (
                    <div className="flex items-center gap-0.5 h-4">
                      <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.8 }} className="w-1 bg-[var(--brand-primary)] rounded-full" />
                      <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }} className="w-1 bg-[var(--brand-primary)] rounded-full" />
                      <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }} className="w-1 bg-[var(--brand-primary)] rounded-full" />
                    </div>
                  ) : (
                    <Play className="w-4 h-4 text-[var(--brand-primary)] fill-current ml-0.5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">{draftAudios[0].title}</p>
                  <p className="text-[9px] text-[var(--text-tertiary)] uppercase tracking-widest mt-0.5">{draftAudios[0].genre} • {draftAudios[0].mood}</p>
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-[var(--text-tertiary)] italic">Chưa có âm thanh được chọn cho bản nháp</p>
            )}
          </div>
        </div>

        {/* Right: Sequence Timeline */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Video Sequence */}
          <div className="p-3 border-b border-[var(--border-subtle)] shrink-0 flex flex-col gap-3">
            <div className="flex items-center gap-2 px-2 shrink-0">
              <Video className="w-3.5 h-3.5 text-[var(--text-tertiary)]/40" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Trình tự Video</span>
            </div>
            <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-2 px-2">
              {draftVideos.map((video, idx) => (
                <motion.div
                  key={`${video.id}-${idx}`}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "w-32 lg:w-40 shrink-0 group relative cursor-pointer",
                    selectedVideoIndex === idx ? "ring-2 ring-[var(--brand-primary)] ring-offset-4 ring-offset-[var(--bg-canvas)]" : ""
                  )}
                  onClick={() => {
                    setActivePreviewIndex(idx);
                    setSelectedVideoIndex(idx);
                    if (!isPlaying) setProgress(0);
                  }}
                >
                  <div className="aspect-video rounded-lg overflow-hidden border border-[var(--border-subtle)] relative">
                    <img src={video.url} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation();
                          const searchQuery = video.title;
                          const aiTags = video.aiTags || [];
                          
                          // Determine if we are in a channel context
                          const isChannelContext = location.pathname.includes('/channel/');
                          const channelId = isChannelContext ? id : null;

                          if (channelId) {
                            navigate(`/channel/${channelId}/videos`, { 
                              state: { 
                                searchQuery: searchQuery,
                                aiTags: aiTags,
                                clearSearch: false 
                              } 
                            });
                          } else {
                            navigate(`/batch/${video.batchId}`, { 
                              state: { 
                                typeFilter: 'Video', 
                                searchQuery: searchQuery, 
                                clearSearch: false 
                              } 
                            });
                          }
                          onClose();
                        }}
                        className="p-1.5 bg-[var(--brand-primary)] rounded-full text-white hover:scale-110 transition-transform shadow-lg"
                        title="Find Similar"
                      >
                        <Search className="w-3 h-3" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFromDraftVideos(video.id); }}
                        className="p-1.5 bg-red-500 rounded-full text-white hover:scale-110 transition-transform shadow-lg"
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="absolute top-1 left-1 w-5 h-5 rounded bg-[var(--bg-canvas)]/60 backdrop-blur-md flex items-center justify-center text-[10px] font-black text-[var(--text-primary)] border border-[var(--border-subtle)]">
                      {idx + 1}
                    </div>
                    {/* Playing Indicator */}
                    {activePreviewIndex === idx && isPlaying && (
                      <div className="absolute bottom-1 right-1 w-4 h-4 bg-[var(--brand-primary)] rounded-full flex items-center justify-center shadow-lg shadow-[var(--brand-primary)]/40">
                        <Play className="w-2 h-2 text-[var(--text-on-brand)] fill-current ml-0.5" />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-[10px] font-bold text-[var(--text-secondary)] truncate uppercase tracking-tight">{video.title}</p>
                </motion.div>
              ))}
              
              {draftVideos.length === 0 && (
                <button 
                  onClick={() => {
                    if (id) {
                      navigate(`/channel/${id}/videos`);
                      onClose();
                    }
                  }}
                  className="w-32 lg:w-40 aspect-video rounded-lg border border-dashed border-[var(--border-default)] flex flex-col items-center justify-center text-[var(--text-tertiary)]/20 gap-2 hover:bg-[var(--overlay-hover)] hover:text-[var(--text-tertiary)] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-center px-4">Chọn video để thêm vào trình tự</span>
                </button>
              )}
            </div>
          </div>

          {/* Audio Sequence */}
          <div className="flex-1 p-3 flex flex-col gap-3 overflow-hidden">
            <div className="flex items-center gap-2 px-2 shrink-0">
              <Music className="w-3.5 h-3.5 text-[var(--text-tertiary)]/40" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Trình tự Âm thanh</span>
            </div>
            <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar px-2 grid grid-rows-[60px_60px] grid-flow-col auto-cols-max justify-start content-start gap-3 pb-2">
              {draftAudios.map((audio, idx) => (
                <motion.div
                  key={`${audio.id}-${idx}`}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="w-[257px] h-[60px] glass-card p-3 bg-[var(--bg-surface-overlay)]/40 border-[var(--border-subtle)] flex items-center gap-3 group shrink-0"
                >
                  <div className="w-8 h-8 rounded bg-[var(--bg-subtle)] flex items-center justify-center text-[10px] font-black text-[var(--text-secondary)] shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-[var(--text-primary)] truncate uppercase tracking-tight">{audio.title}</p>
                    <p className="text-[8px] text-[var(--text-tertiary)] uppercase tracking-widest mt-0.5">{audio.genre}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation();
                        // Determine if we are in a channel context
                        const isChannelContext = location.pathname.includes('/channel/');
                        const channelId = isChannelContext ? id : null;

                        if (channelId) {
                          navigate(`/channel/${channelId}/audio`, { 
                            state: { 
                              searchQuery: audio.title,
                              genreFilter: audio.genre,
                              moodFilter: audio.mood,
                              bpmFilter: audio.bpm,
                              clearSearch: false 
                            } 
                          });
                        } else {
                          navigate(`/batch/${audio.batchId}`, { 
                            state: { 
                              typeFilter: 'Audio', 
                              searchQuery: audio.title,
                              genreFilter: audio.genre,
                              moodFilter: audio.mood,
                              bpmFilter: audio.bpm,
                              clearSearch: false 
                            } 
                          });
                        }
                        onClose();
                      }}
                      className="p-1.5 hover:bg-[var(--overlay-hover)] rounded-lg text-[var(--text-tertiary)] hover:text-[var(--brand-primary)] transition-colors opacity-0 group-hover:opacity-100"
                      title="Find Similar"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => removeFromDraftAudios(audio.id)}
                      className="p-1.5 hover:bg-[var(--overlay-hover)] rounded-lg text-[var(--text-tertiary)] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}

              {draftAudios.length === 0 && (
                <button 
                  onClick={() => {
                    if (id) {
                      navigate(`/channel/${id}/audio`);
                      onClose();
                    }
                  }}
                  className="w-[257px] row-span-2 h-full min-h-[80px] rounded-lg border border-dashed border-[var(--border-default)] flex items-center justify-center text-[var(--text-tertiary)]/20 gap-2 hover:bg-[var(--overlay-hover)] hover:text-[var(--text-tertiary)] transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Thêm âm thanh vào bản nháp</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
