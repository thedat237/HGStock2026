import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Draggable from 'react-draggable';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Download, Play, X, Pin, Pause, Volume2, VolumeX, SkipBack, SkipForward, Star, MoreVertical, Activity, Bell, PictureInPicture, GripHorizontal } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Resource } from '../types';
import { MOCK_BATCHES, MANAGED_CHANNELS } from '../data';
import { SidebarContext } from '../context/SidebarContext';
import { useResources } from '../context/ResourceContext';
import { Sidebar } from './Sidebar';

const ThemeStyles = () => null;

export const Layout: React.FC<{ children: React.ReactNode; theme: 'dark' | 'light'; toggleTheme: () => void }> = ({ children, theme, toggleTheme }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showNotification, setShowNotification] = useState(true);
  const navigate = useNavigate();
  const { 
    playingAudioId, 
    setPlayingAudioId,
    isPlaying, 
    setIsPlaying, 
    audioProgress, 
    setAudioProgress, 
    audioDuration, 
    setAudioDuration,
    isLooping,
    setIsLooping,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
    isMiniPlayer,
    setIsMiniPlayer,
    pinnedIds,
    togglePinned,
    triggerDownloadSingleResource
  } = useResources();
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const volumeSliderRef = useRef<HTMLDivElement>(null);
  const miniPlayerRef = useRef<HTMLDivElement>(null);

  const user = {
    name: 'Cumpston Bartell',
    avatar: 'https://picsum.photos/seed/user1/100/100'
  };

  const playingAudioResource = useMemo(() => {
    if (!playingAudioId) return null;
    // Search in all batches for the resource
    for (const batch of MOCK_BATCHES) {
      const res = batch.resources.find(r => r.id === playingAudioId);
      if (res) return res;
    }
    return null;
  }, [playingAudioId]);

  const handlePlayPause = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsPlaying(!isPlaying);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const progress = Math.max(0, Math.min(1, x / rect.width));
    setAudioProgress(progress);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const findSimilarVibes = (res: Resource) => {
    if (res.type === 'Audio') {
      let targetChannelId = '';

      // First check if we're currently inside a channel
      const channelMatch = location.pathname.match(/\/channel\/([a-zA-Z0-9_-]+)/);
      if (channelMatch && channelMatch[1]) {
        targetChannelId = channelMatch[1];
      }

      // If not in a channel, find a channel from MOCK_BATCHES where this resource belongs
      if (!targetChannelId) {
        for (const batch of MOCK_BATCHES) {
          if (batch.resources.some(r => r.id === res.id)) {
            for (const targetName of batch.targetNames) {
              const channel = MANAGED_CHANNELS.find(c => c.name === targetName);
              if (channel) {
                targetChannelId = channel.id;
                break;
              }
            }
          }
          if (targetChannelId) break;
        }
      }

      // Default fallback if still no channel
      if (!targetChannelId) {
         targetChannelId = MANAGED_CHANNELS[0].id;
      }

      // Navigate
      navigate(`/channel/${targetChannelId}/audio`, { 
        state: { 
          genreFilter: res.genre || '', 
          moodFilter: res.mood || '', 
          bpmFilter: res.bpm || '' 
        } 
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (volumeSliderRef.current && !volumeSliderRef.current.contains(event.target as Node)) {
        setShowVolumeSlider(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const location = useLocation();
  const hideSidebar = location.pathname.startsWith('/batch/') || 
                     location.pathname.includes('/channel/') && (location.pathname.endsWith('/audio') || location.pathname.endsWith('/videos'));

  return (
    <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed }}>
      <div className={cn("flex h-screen bg-[var(--bg-canvas)] transition-colors duration-300 overflow-hidden", theme)}>
        <ThemeStyles />
        {!hideSidebar && <Sidebar theme={theme} toggleTheme={toggleTheme} user={user} />}
        <main className="flex-1 overflow-y-auto relative custom-scrollbar">
          {children}
          
          {/* Floating Notification Card */}
          <AnimatePresence>
            {showNotification && (
              <motion.div 
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                className="fixed bottom-8 left-28 z-[60] w-[350px] h-[72px] p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] backdrop-blur-2xl cursor-pointer hover:scale-[1.01] transition-all duration-300 shadow-[var(--shadow-lg)] flex items-center select-none overflow-hidden group"
                onClick={() => {
                  navigate('/', { state: { filterNew: true } });
                  setShowNotification(false);
                }}
              >
                {/* Left Background Color Glow */}
                <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-[var(--brand-primary)]/10 via-transparent to-transparent pointer-events-none filter blur-xl" />

                <div className="flex items-center gap-4 w-full relative z-10">
                  {/* Icon Container */}
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-xl bg-[var(--brand-primary)]/10 flex items-center justify-center border border-[var(--brand-primary)]/20 text-[var(--brand-primary)]">
                      <Bell className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Text Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <h4 className="text-[14px] font-bold text-[var(--text-primary)] tracking-wide leading-snug">
                      02 đợt phân phối mới
                    </h4>
                  </div>

                  {/* Close Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowNotification(false);
                    }}
                    className="absolute right-0 p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Global Audio Player */}
          <AnimatePresence>
            {playingAudioResource && !isMiniPlayer && (
              <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="fixed bottom-0 left-0 right-0 h-[88px] bg-[var(--bg-surface-overlay)] backdrop-blur-xl border-t border-[var(--border-subtle)] flex items-center px-6 gap-6 z-50 shadow-lg"
              >
                {/* Thumbnail & Info */}
                <div className="flex items-center gap-4 min-w-[240px] max-w-[300px]">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shadow-md border border-[var(--border-default)] shrink-0">
                    <img 
                      src={`https://picsum.photos/seed/${playingAudioResource.aiTags?.[0] || playingAudioResource.id}/200/200`} 
                      alt={playingAudioResource.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                       <span className="text-sm font-bold text-[var(--text-primary)] truncate">{playingAudioResource.title}</span>
                      {playingAudioResource.isUsed && (
                        <span className="px-1.5 py-1 rounded bg-black/40 backdrop-blur-md text-[#22c55e] border border-[#22c55e]/30 text-[8px] font-black uppercase tracking-widest leading-none shrink-0">ĐÃ DÙNG</span>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">{playingAudioResource.author}</span>
                  </div>
                </div>

                {/* Player Controls & Timeline */}
                <div className="flex-1 flex items-center gap-6 max-w-5xl mx-auto">
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="flex items-center gap-4">
                      <button className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors">
                        <SkipBack className="w-5 h-5 fill-current" />
                      </button>
                      <button 
                        onClick={handlePlayPause}
                        className="w-12 h-12 rounded-full bg-[var(--text-primary)] flex items-center justify-center text-[var(--bg-primary)] hover:scale-105 active:scale-95 transition-all shadow-play-btn"
                      >
                        {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
                      </button>
                      <button className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors">
                        <SkipForward className="w-5 h-5 fill-current" />
                      </button>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--text-tertiary)] w-24 shrink-0">
                      {formatTime(audioProgress * audioDuration)} / {formatTime(audioDuration)}
                    </span>
                  </div>

                  <div className="flex-1 flex items-center h-full px-4">
                    {/* Waveform Timeline */}
                    <div 
                      className="flex-1 relative h-16 cursor-pointer group"
                      onClick={handleScrub}
                    >
                      {(() => {
                        const barCount = 600;
                        const heights: number[] = [];
                        
                        for (let i = 0; i < barCount; i++) {
                          const h = Math.max(10, (Math.sin(i * 0.1 + playingAudioResource.id.charCodeAt(0)) * 25 + Math.abs(Math.sin(i * 0.8)) * 35 + 20));
                          heights.push(h);
                        }
                        
                        return (
                          <div className="absolute bottom-0 left-0 right-0 flex items-center gap-[1px] h-12 overflow-hidden">
                            {heights.map((h, i) => {
                              const isPlayed = (i / barCount) <= audioProgress;
                              return (
                                <div 
                                  key={i} 
                                  className={cn(
                                    "flex-1 rounded-full transition-all duration-100",
                                    isPlayed ? "bg-[var(--brand-primary)]" : "bg-[var(--text-tertiary)]/20 group-hover:bg-[var(--text-tertiary)]/40"
                                  )}
                                  style={{ height: `${h}%` }}
                                />
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="w-auto shrink-0 flex items-center justify-end gap-5 pl-4">
                  <button 
                    onClick={() => triggerDownloadSingleResource(playingAudioResource)}
                    className="text-[var(--text-tertiary)] hover:text-[var(--brand-primary)] transition-colors"
                    title="Tải xuống tài nguyên"
                  >
                    <Download className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => findSimilarVibes(playingAudioResource)}
                    className="text-[var(--text-tertiary)] hover:text-[var(--brand-primary)] transition-colors"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                  
                  <button 
                    onClick={() => setIsLooping(!isLooping)}
                    className={cn("transition-colors", isLooping ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]")}
                  >
                    <Activity className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => togglePinned(playingAudioResource.id)}
                    className={cn("transition-colors", pinnedIds.has(playingAudioResource.id) ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]")}
                  >
                    <Pin className={cn("w-5 h-5", pinnedIds.has(playingAudioResource.id) ? "fill-current" : "")} />
                  </button>

                  <div className="relative" ref={volumeSliderRef}>
                    <button 
                      onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                      className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                    <AnimatePresence>
                      {showVolumeSlider && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 p-4 bg-[var(--bg-popover)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl z-50"
                        >
                          <div className="h-32 w-1.5 bg-[var(--bg-subtle)] rounded-full relative overflow-hidden cursor-pointer group">
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.01"
                              value={isMuted ? 0 : volume}
                              onChange={(e) => {
                                setVolume(parseFloat(e.target.value));
                                setIsMuted(false);
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              style={{ appearance: 'slider-vertical' }}
                            />
                            <motion.div 
                              className="absolute bottom-0 left-0 right-0 bg-[var(--brand-primary)]"
                              style={{ height: `${(isMuted ? 0 : volume) * 100}%` }}
                            />
                          </div>
                          <button 
                            onClick={() => setIsMuted(!isMuted)}
                            className="mt-3 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors w-full flex justify-center"
                          >
                            {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="w-px h-6 bg-[var(--border-subtle)] mx-1" />

                  <button 
                    onClick={() => setIsMiniPlayer(true)}
                    className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
                    title="Mini Player"
                  >
                    <PictureInPicture className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => setPlayingAudioId(null)}
                    className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-1"
                    title="Close player"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mini Player */}
          {playingAudioResource && isMiniPlayer && (
            <Draggable handle=".drag-handle" bounds="parent" nodeRef={miniPlayerRef}>
               <div ref={miniPlayerRef} className="fixed z-[70] bottom-32 right-8 w-80 bg-[var(--bg-surface-overlay)] backdrop-blur-2xl rounded-xl shadow-2xl overflow-hidden border border-[var(--border-subtle)] flex flex-col pointer-events-auto">
                 {/* Drag handle & Top actions */}
                 <div className="flex items-center gap-2 p-2 px-3 hover:bg-[var(--bg-subtle)] transition-colors drag-handle cursor-grab active:cursor-grabbing border-b border-[var(--border-default)] justify-between">
                    <GripHorizontal className="w-4 h-4 text-[var(--text-tertiary)]" />
                    <div className="flex items-center gap-1">
                      <button 
                       onClick={() => setIsMiniPlayer(false)} 
                       className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-primary)]"
                       title="Trình phát nhỏ"
                     >
                       <PictureInPicture className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => { setIsMiniPlayer(false); setPlayingAudioId(null); }} 
                       className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-primary)]"
                       title="Đóng trình phát"
                     >
                       <X className="w-4 h-4" />
                     </button>
                    </div>
                 </div>
                 
                 <div className="p-4 flex gap-4 items-center">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shadow-sm shrink-0 border border-[var(--border-default)]">
                      <img 
                        src={`https://picsum.photos/seed/${playingAudioResource.aiTags?.[0] || playingAudioResource.id}/200/200`} 
                        alt={playingAudioResource.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex flex-col min-w-0 pr-1">
                       <span className="text-[15px] font-bold text-[var(--text-primary)] truncate block mb-1">{playingAudioResource.title}</span>
                       <span className="text-xs font-medium text-[var(--text-secondary)] truncate block">{playingAudioResource.author}</span>
                    </div>
                 </div>

                 {/* Controls */}
                 <div className="px-4 pb-4 mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button className="p-2 text-[var(--text-primary)] hover:scale-110 active:scale-95 transition-transform">
                        <SkipBack className="w-5 h-5 fill-current" />
                      </button>
                      <button 
                         onClick={handlePlayPause}
                         className="w-14 h-14 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all mx-1"
                      >
                         {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                      </button>
                      <button className="text-[var(--text-primary)] p-2 hover:scale-110 active:scale-95 transition-transform">
                        <SkipForward className="w-5 h-5 fill-current" />
                      </button>
                    </div>

                    <div className="flex items-center gap-0">
                       <button 
                         onClick={() => triggerDownloadSingleResource(playingAudioResource)}
                         className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                         title="Tải xuống tài nguyên"
                       >
                         <Download className="w-5 h-5" />
                       </button>
                       <button onClick={() => togglePinned(playingAudioResource.id)} className={cn("p-2 transition-colors", pinnedIds.has(playingAudioResource.id) ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]")}>
                         <Star className={cn("w-5 h-5", pinnedIds.has(playingAudioResource.id) ? "fill-current" : "")} />
                       </button>
                       <button className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors relative">
                         <MoreVertical className="w-5 h-5" />
                       </button>
                    </div>
                 </div>
               </div>
            </Draggable>
          )}

        </main>
      </div>
    </SidebarContext.Provider>
  );
};
