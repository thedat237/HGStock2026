import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  LayoutGrid, 
  Layers, 
  Calendar, 
  TrendingUp, 
  Filter,
  BarChart3,
  ArrowLeft,
  Search,
  MoreHorizontal,
  Users,
  MessageSquare,
  Heart,
  Palette,
  Smile,
  Share2,
  Download,
  Info,
  Compass,
  Plus,
  Archive,
  HelpCircle,
  Sun,
  User,
  Play,
  Music,
  Sparkles,
  X,
  Video,
  Image,
  Zap,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Box,
  Clock,
  Eye,
  Trash2,
  Check,
  Pin,
  RefreshCw,
  AlertTriangle,
  PinOff,
  FileText,
  Tag,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Monitor,
  Radio,
  Youtube,
  Pause,
  ExternalLink,
  Repeat,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  ListMusic,
  Star,
  MoreVertical,
  Maximize2,
  CircleDashed,
  Activity,
  Mic,
  Folder,
  FolderOpen,
  Briefcase,
  ThumbsUp,
  ThumbsDown,
  UserPlus,
  UserMinus,
  Share,
  PlusSquare,
  Bell,
  PictureInPicture,
  GripHorizontal,
  RotateCcw,
  XCircle,
  Package,
  Link as LinkIcon,
} from 'lucide-react';
import { cn } from '../utils/cn';
import type { Resource } from '../types';
import { MOCK_COMBOS, MOCK_BATCHES, MANAGED_CHANNELS } from '../data';
import { useResources } from '../context/ResourceContext';
import { useReel } from '../context/ReelContext';

export const ChannelDetailView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    pinnedIds, 
    togglePinned,
    playingAudioId,
    setPlayingAudioId,
    isPlaying,
    setIsPlaying,
    audioProgress,
    setAudioProgress,
    audioDuration,
    setAudioDuration
  } = useResources();
  const { openReel } = useReel();

  // Tabs for Audio and Video sections
  const [audioTab, setAudioTab] = useState<'Recent' | 'Downloaded'>('Recent');
  const [videoTab, setVideoTab] = useState<'Recent' | 'Downloaded'>('Recent');

  const channel = useMemo(() => {
    return MANAGED_CHANNELS.find(c => c.id === id) as any;
  }, [id]);

  const channelResources = useMemo(() => {
    if (!channel) return [];
    const resources: Resource[] = [];
    MOCK_BATCHES.forEach(batch => {
      if (batch.targetNames.includes(channel.name)) {
        batch.resources.forEach(res => {
          resources.push(res);
        });
      }
    });
    return resources;
  }, [channel]);

  const audioResources = useMemo(() => {
    return channelResources.filter(r => r.type === 'Audio');
  }, [channelResources]);

  const videoResources = useMemo(() => {
    return channelResources.filter(r => r.type === 'Video');
  }, [channelResources]);

  const filteredAudio = useMemo(() => {
    if (audioTab === 'Recent') return audioResources.slice(0, 9);
    return audioResources.filter(r => r.isDownloaded).slice(0, 9);
  }, [audioResources, audioTab]);

  const filteredVideo = useMemo(() => {
    if (videoTab === 'Recent') return videoResources.slice(0, 12);
    return videoResources.filter(r => r.isDownloaded).slice(0, 12);
  }, [videoResources, videoTab]);

  const handlePlayPause = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (playingAudioId === id) {
      setIsPlaying(!isPlaying);
    } else {
      setPlayingAudioId(id);
      setIsPlaying(true);
      setAudioProgress(0);
      setAudioDuration(120 + Math.random() * 120);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && playingAudioId) {
      interval = setInterval(() => {
        setAudioProgress(prev => {
          if (prev >= 1) {
            setIsPlaying(false);
            return 1;
          }
          return prev + (1 / audioDuration) * 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playingAudioId, audioDuration]);

  if (!channel) return <div className="p-8 text-white">Không tìm thấy kênh</div>;

  return (
    <div className="h-screen bg-[var(--bg-canvas)] flex overflow-hidden">
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* Banner Area */}
        <div className="relative h-[300px] w-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[var(--bg-canvas)] z-10" />
          <img 
            src="https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000&auto=format&fit=crop" 
            alt="Banner" 
            className="w-full h-full object-cover opacity-50"
            referrerPolicy="no-referrer"
          />
          <button 
            onClick={() => navigate('/explore')}
            className="absolute top-8 left-[360px] z-20 p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        </div>

        <div className="px-[280px] -mt-24 relative z-20 space-y-12 pb-20">
          {/* Channel Header Info */}
          <header className="flex flex-col gap-6">
            <div className="flex items-end gap-8">
              <div className="w-44 h-44 rounded-full overflow-hidden ring-4 ring-[var(--bg-canvas)] shadow-2xl">
                <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-6xl font-black text-white tracking-tight">{channel.name}</h1>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-white/60 font-medium">{channel.handle || `@${channel.name.toLowerCase().replace(/\s+/g, '_')}`}</span>
                      <div className="w-5 h-5 bg-red-600 rounded flex items-center justify-center">
                        <Youtube className="w-3 h-3 text-white fill-current" />
                      </div>
                      <div className="flex gap-2">
                        {(channel.tags || ['Electronic', 'Acoustic', 'Breakbeats']).map((tag: string, i: number) => (
                          <span key={`${tag}-${i}`} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/60 uppercase tracking-wider">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-white/70 max-w-2xl mt-6 leading-relaxed text-sm">
                  {channel.description || 'ジャンルは手段。感情が目的。電子×生音×言葉×ビジュアルを編むAI音楽実験室。一音ごとのニュアンスに、物語を宿す。'}
                </p>
                <div className="flex items-center gap-6 mt-6 text-sm font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white">{channel.subscribers}</span>
                    <span className="text-white/40 font-medium">Người theo dõi</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-white">{channel.following || '1.9K'}</span>
                    <span className="text-white/40 font-medium">Đang theo dõi</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-white">{channel.remixes || '32'}</span>
                    <span className="text-white/40 font-medium">Bản phối cảm hứng</span>
                  </div>
                  <div className="flex items-center gap-1.5 ml-4">
                    <Play className="w-3.5 h-3.5 text-white/40 fill-current" />
                    <span className="text-white">{channel.plays || '132K'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ThumbsUp className="w-3.5 h-3.5 text-white/40 fill-current" />
                    <span className="text-white">{channel.likes || '13K'}</span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Section: Gợi ý biên tập hoàn chỉnh (Featured) */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-white tracking-tight">Gợi ý biên tập hoàn chỉnh</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {MOCK_COMBOS.map((combo) => (
                <div key={combo.id} className="group cursor-pointer" onClick={() => openReel(combo.id)}>
                  <div className="relative aspect-video rounded-lg overflow-hidden border border-white/5 bg-white/5 shadow-2xl">
                    <img 
                      src={combo.visual.url} 
                      alt={combo.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                    
                    {/* Badge Info */}
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <div className="px-1.5 py-0.5 bg-black/40 backdrop-blur-md rounded text-[10px] font-bold text-white">4:27</div>
                      <div className="px-1.5 py-0.5 bg-neon-green/20 backdrop-blur-md rounded text-[10px] font-bold text-neon-green">v5.5</div>
                    </div>
                    
                    <div className="absolute top-3 right-3">
                      <div className="p-1.5 bg-black/40 backdrop-blur-md rounded text-white/60">
                        <Pin className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-black shadow-2xl scale-90 group-hover:scale-100 transition-transform">
                        <Play className="w-6 h-6 fill-current ml-1" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white truncate">{combo.title}</h3>
                      <p className="text-[11px] text-white/40 mt-0.5">Minimal techno, minimal house...</p>
                    </div>
                    <button className="text-white/20 hover:text-white transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section: Audio */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <h2 className="text-2xl font-black text-white tracking-tight">Âm thanh</h2>
                <div className="flex p-1 bg-white/5 rounded-full border border-white/10">
                  <button 
                    onClick={() => setAudioTab('Recent')}
                    className={cn(
                      "px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all",
                      audioTab === 'Recent' ? "bg-white text-black" : "text-white/40 hover:text-white"
                    )}
                  >
                    Mới nhất
                  </button>
                  <button 
                    onClick={() => setAudioTab('Downloaded')}
                    className={cn(
                      "px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all",
                      audioTab === 'Downloaded' ? "bg-white text-black" : "text-white/40 hover:text-white"
                    )}
                  >
                    Đã tải xuống
                  </button>
                </div>
              </div>
              <button 
                onClick={() => navigate(`/channel/${id}/audio`)}
                className="flex items-center gap-1.5 text-xs font-bold text-white/40 hover:text-white transition-colors"
              >
                See More
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-6">
              {filteredAudio.map((res) => (
                <div key={res.id} className="flex items-center gap-4 group">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 group/play shadow-lg border border-white/10">
                    <img 
                      src={`https://picsum.photos/seed/${res.aiTags?.[0] || res.id}/200/200`} 
                      alt="" 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/play:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className={cn(
                      "absolute inset-0 flex items-center justify-center transition-all duration-300",
                      playingAudioId === res.id && isPlaying ? "bg-black/40" : "bg-black/20 group-hover/play:bg-black/50"
                    )}>
                      <button 
                        onClick={(e) => handlePlayPause(res.id, e)}
                        className={cn(
                          "w-8 h-8 rounded-full bg-white flex items-center justify-center text-black transition-all duration-300 shadow-xl",
                          playingAudioId === res.id && isPlaying ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover/play:scale-100 group-hover/play:opacity-100"
                        )}
                      >
                        {playingAudioId === res.id && isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white truncate">{res.title}</h3>
                    </div>
                    <p className="text-[11px] text-white/40 mt-0.5">{res.genre || 'Minimal Tech House'}</p>
                    
                    {/* Waveform */}
                    <div className="flex items-end gap-[1px] h-3 mt-2 overflow-hidden opacity-30 group-hover:opacity-60 transition-opacity">
                      {Array.from({ length: 48 }).map((_, i) => (
                        <div 
                          key={i} 
                          className={cn(
                            "w-[1.5px] rounded-full transition-all duration-300",
                            playingAudioId === res.id && i / 48 < audioProgress ? "bg-neon-green" : "bg-white"
                          )}
                          style={{ height: `${20 + Math.abs(Math.sin(i * 0.4 + (playingAudioId === res.id ? audioProgress * 10 : 0))) * 80}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-white/20 group-hover:hidden">
                      <Play className="w-3 h-3 fill-current" />
                      <span>264</span>
                    </div>
                    <div className="hidden group-hover:flex items-center gap-2">
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           navigate(`/channel/${id}/audio`, { 
                             state: { 
                               genreFilter: res.genre, 
                               moodFilter: res.mood, 
                               bpmFilter: res.bpm 
                             } 
                           });
                         }}
                         className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                         title="Tìm bài tương tự"
                       >
                         <Search className="w-4 h-4" />
                       </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section: Video */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <h2 className="text-2xl font-black text-white tracking-tight">Video</h2>
                <div className="flex p-1 bg-white/5 rounded-full border border-white/10">
                  <button 
                    onClick={() => setVideoTab('Recent')}
                    className={cn(
                      "px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all",
                      videoTab === 'Recent' ? "bg-white text-black" : "text-white/40 hover:text-white"
                    )}
                  >
                    Mới nhất
                  </button>
                  <button 
                    onClick={() => setVideoTab('Downloaded')}
                    className={cn(
                      "px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all",
                      videoTab === 'Downloaded' ? "bg-white text-black" : "text-white/40 hover:text-white"
                    )}
                  >
                    Đã tải xuống
                  </button>
                </div>
              </div>
              <button 
                onClick={() => navigate(`/channel/${id}/videos`)}
                className="flex items-center gap-1.5 text-xs font-bold text-white/40 hover:text-white transition-colors"
              >
                See More
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredVideo.map((res) => (
                <div key={res.id} className="group cursor-pointer relative rounded-lg overflow-hidden aspect-video border border-white/5 bg-white/5">
                  <img 
                    src={res.url} 
                    alt={res.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Top Right Actions (Hover) */}
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-[-10px] group-hover:translate-y-0 z-10">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/channel/${id}/videos`);
                      }}
                      className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                    <button className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Used Badge */}
                  {res.isUsed && (
                    <div className="absolute top-3 left-3 px-1.5 py-1 rounded bg-black/40 backdrop-blur-md text-[#22c55e] border border-[#22c55e]/20 text-[10px] font-black uppercase tracking-widest leading-none z-10">
                      ĐÃ DÙNG
                    </div>
                  )}

                  {/* Play Button (Hover) */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-2xl scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 fill-current ml-1" />
                    </div>
                  </div>

                  {/* Bottom Info (Always Visible) */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between z-10">
                    <div className="flex-1 min-w-0 pr-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <h3 className="text-sm font-bold text-white truncate drop-shadow-md">{res.title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-white/60 uppercase tracking-widest drop-shadow-md">
                        <span>VIDEO</span>
                        <span>•</span>
                        <span>16:9 (NGANG)</span>
                      </div>
                    </div>
                    <div className="flex items-center shrink-0 ml-auto">
                      <div className="px-1.5 pt-1 pb-1 bg-black/80 rounded text-[10px] font-bold text-white">
                        0:30
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

