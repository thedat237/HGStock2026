import React, { createContext, useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import type { Resource, ResourceContextType } from '../types';
import { MOCK_BATCHES } from '../data';

export type { ResourceContextType };

export const ResourceContext = createContext<ResourceContextType>({
  pinnedIds: new Set(),
  togglePinned: () => {},
  playingAudioId: null,
  setPlayingAudioId: () => {},
  isPlaying: false,
  setIsPlaying: () => {},
  audioProgress: 0,
  setAudioProgress: () => {},
  audioDuration: 180,
  setAudioDuration: () => {},
  isLooping: false,
  setIsLooping: () => {},
  volume: 1,
  setVolume: () => {},
  isMuted: false,
  setIsMuted: () => {},
  isMiniPlayer: false,
  setIsMiniPlayer: () => {},
  draftVideos: [],
  addToDraftVideos: () => {},
  removeFromDraftVideos: () => {},
  draftAudios: [],
  addToDraftAudios: () => {},
  addMultipleToDraft: () => {},
  removeFromDraftAudios: () => {},
  clearDraft: () => {},
  isDraftPanelOpen: false,
  setIsDraftPanelOpen: () => {},
  activeDownloads: [],
  triggerDownloadBatch: () => {},
  triggerDownloadSingleResource: () => {},
  triggerDownloadMultiple: () => {},
});

export const useResources = () => useContext(ResourceContext);

export const ResourceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(180);
  const [isLooping, setIsLooping] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isMiniPlayer, setIsMiniPlayer] = useState(false);
  const [draftVideos, setDraftVideos] = useState<Resource[]>([]);
  const [draftAudios, setDraftAudios] = useState<Resource[]>([]);
  const [isDraftPanelOpen, setIsDraftPanelOpen] = useState(false);
  const [activeDownloads, setActiveDownloads] = useState<{ id: string; name: string; progress: number }[]>([]);

  const triggerDownloadBatch = (batchId: string, batchName: string, resources: Resource[]) => {
    if (activeDownloads.some(d => d.id === batchId)) return;
    
    setActiveDownloads(prev => [...prev, { id: batchId, name: batchName, progress: 0 }]);
    
    // Mark batch resources as downloaded
    resources.forEach(r => {
      r.isDownloaded = true;
    });
    
    const targetBatch = MOCK_BATCHES.find(b => b.id === batchId);
    if (targetBatch) {
      targetBatch.downloaded = targetBatch.total;
      targetBatch.resources.forEach(r => {
        r.isDownloaded = true;
      });
    }

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 12;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setActiveDownloads(prev => prev.filter(d => d.id !== batchId));
        }, 3000);
      }
      setActiveDownloads(prev => prev.map(d => d.id === batchId ? { ...d, progress: currentProgress } : d));
    }, 300);

    // Trigger txt file download containing links
    const fileContent = `=====================================================
DANH SÁCH TÀI NGUYÊN ĐỢT PHÂN PHỐI: ${batchName.toUpperCase()}
Mã đợt: ${batchId}
Ngày tải: ${new Date().toLocaleDateString('vi-VN')} lúc ${new Date().toLocaleTimeString('vi-VN')}
Số lượng tài nguyên: ${resources.length}
=====================================================\n\n` + 
    resources.map((res, i) => `${i + 1}. ${res.title}
   - Loại: ${res.type}
   - Tác giả: ${res.author}
   - Định dạng: ${res.format || 'N/A'}
   - Độ phân giải: ${res.resolution || 'N/A'}
   - Cảm xúc/Thể loại: ${res.mood || 'N/A'} / ${res.genre || 'N/A'}
   - Link kết nối: ${res.url}`).join("\n\n") + 
    `\n\n=====================================================
Bản quyền đã được hệ thống phân phối tự động ký duyệt.
Để tải trực tiếp, vui lòng click vào đường dẫn tương ứng của từng phân cảnh.`;

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Tai_Xuong_${batchName.replace(/\s+/g, '_')}_Tai_Nguyen.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const triggerDownloadSingleResource = (res: Resource) => {
    res.isDownloaded = true;
    
    for (const batch of MOCK_BATCHES) {
      const match = batch.resources.find(r => r.id === res.id);
      if (match) {
        match.isDownloaded = true;
        batch.downloaded = batch.resources.filter(r => r.isDownloaded).length;
        break;
      }
    }

    const fileContent = `=====================================================
TÀI NGUYÊN PHÂN PHỐI: ${res.title.toUpperCase()}
Mã tài nguyên: ${res.id}
Loại: ${res.type}
Tác giả: ${res.author}
Định dạng: ${res.format || 'N/A'}
Đường dẫn file: ${res.url}
=====================================================`;
    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Tai_Xuong_${res.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const triggerDownloadMultiple = (resources: Resource[], batchName: string) => {
    resources.forEach(r => {
      r.isDownloaded = true;
    });

    for (const batch of MOCK_BATCHES) {
      let updatedAny = false;
      batch.resources.forEach(r => {
        if (resources.some(res => res.id === r.id)) {
          r.isDownloaded = true;
          updatedAny = true;
        }
      });
      if (updatedAny) {
        batch.downloaded = batch.resources.filter(r => r.isDownloaded).length;
      }
    }

    const fileContent = `=====================================================
DANH SÁCH TÀI NGUYÊN ĐÃ CHỌN TỪ ĐỢT: ${batchName.toUpperCase()}
Số lượng: ${resources.length}
=====================================================\n\n` +
    resources.map((res, i) => `${i + 1}. ${res.title}
   - Loại: ${res.type}
   - Tác giả: ${res.author}
   - Định dạng: ${res.format || 'N/A'}
   - Link: ${res.url}`).join("\n\n");

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Tai_Xuong_Tuyen_Tap_${batchName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const addToDraftVideos = (resource: Resource) => {
    setDraftVideos(prev => [...prev, resource]);
  };

  const removeFromDraftVideos = (id: string) => {
    setDraftVideos(prev => prev.filter(r => r.id !== id));
  };

  const addToDraftAudios = (resource: Resource) => {
    setDraftAudios(prev => [...prev, resource]);
  };

  const addMultipleToDraft = (resources: Resource[]) => {
    const videos = resources.filter(r => r.type === 'Video' || r.type === 'Image');
    const audios = resources.filter(r => r.type === 'Audio');
    if (videos.length > 0) setDraftVideos(prev => [...prev, ...videos]);
    if (audios.length > 0) setDraftAudios(prev => [...prev, ...audios]);
  };

  const removeFromDraftAudios = (id: string) => {
    setDraftAudios(prev => prev.filter(r => r.id !== id));
  };

  const clearDraft = () => {
    setDraftVideos([]);
    setDraftAudios([]);
  };

  const togglePinned = (id: string) => {
    setPinnedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && playingAudioId) {
      interval = setInterval(() => {
        setAudioProgress(prev => {
          if (prev >= 1) {
            if (isLooping) return 0;
            setIsPlaying(false);
            return 1;
          }
          return prev + (1 / audioDuration) * 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playingAudioId, isLooping, audioDuration]);

  return (
    <ResourceContext.Provider value={{ 
      pinnedIds, 
      togglePinned,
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
      draftVideos,
      addToDraftVideos,
      removeFromDraftVideos,
      draftAudios,
      addToDraftAudios,
      removeFromDraftAudios,
      addMultipleToDraft,
      clearDraft,
      isDraftPanelOpen,
      setIsDraftPanelOpen,
      activeDownloads,
      triggerDownloadBatch,
      triggerDownloadSingleResource,
      triggerDownloadMultiple
    }}>
      {children}
      {/* Floating Download Manager */}
      {activeDownloads.length > 0 && (
        <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-3 min-w-[320px] max-w-sm pointer-events-auto">
          <AnimatePresence>
            {activeDownloads.map((dl) => (
              <motion.div
                key={dl.id}
                id={`download-progress-${dl.id}`}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="p-4 relative overflow-hidden flex flex-col gap-2.5 shadow-2xl rounded-xl bg-[var(--bg-surface-overlay)] border border-white/10"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center text-[var(--brand-primary)] shrink-0 border border-[var(--brand-primary)]/10">
                      {dl.progress === 100 ? (
                        <Check className="w-4 h-4 text-neon-green" />
                      ) : (
                        <div className="w-4 h-4 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-black tracking-widest uppercase text-white/40 block mb-0.5">HỆ THỐNG ĐANG TẢI</span>
                      <h5 className="text-xs font-bold truncate text-white uppercase">{dl.name}</h5>
                    </div>
                  </div>
                  <span className="text-xs font-black text-neon-green">{dl.progress}%</span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-[var(--brand-primary)] to-neon-green" 
                    animate={{ width: `${dl.progress}%` }}
                    transition={{ ease: "easeInOut" }}
                  />
                </div>
                {dl.progress === 100 && (
                  <span className="text-[10px] font-bold text-neon-green">Khởi tạo và tải file thành công!</span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </ResourceContext.Provider>
  );
};
