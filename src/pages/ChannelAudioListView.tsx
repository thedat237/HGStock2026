import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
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
import { MOCK_BATCHES, MANAGED_CHANNELS, PROJECT_TREE } from '../data';
import { useResources } from '../context/ResourceContext';
import { TreeItem } from '../components/TreeItem';

export const ChannelAudioListView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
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
    setAudioDuration,
    draftAudios,
    addToDraftAudios,
    removeFromDraftAudios,
    isDraftPanelOpen,
    setIsDraftPanelOpen
  } = useResources();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [genreFilter, setGenreFilter] = useState<string>(location.state?.genreFilter || '');
  const [moodFilter, setMoodFilter] = useState<string>(location.state?.moodFilter || '');
  const [bpmFilter, setBpmFilter] = useState<string>(location.state?.bpmFilter || '');

  useEffect(() => {
    if (location.state) {
      if (location.state.genreFilter !== undefined) setGenreFilter(location.state.genreFilter);
      if (location.state.moodFilter !== undefined) setMoodFilter(location.state.moodFilter);
      if (location.state.bpmFilter !== undefined) setBpmFilter(location.state.bpmFilter);
      if (location.state.searchQuery !== undefined) setSearchQuery(location.state.searchQuery);
    }
  }, [location.state]);

  const [showHighlights, setShowHighlights] = useState(true);
  const [isProjectSidebarOpen, setIsProjectSidebarOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const channel = useMemo(() => {
    return MANAGED_CHANNELS.find(c => c.id === id) as any;
  }, [id]);

  const audioResources = useMemo(() => {
    if (!channel) return [];
    const resources: Resource[] = [];
    MOCK_BATCHES.forEach(batch => {
      if (batch.targetNames.includes(channel.name)) {
        batch.resources.forEach(res => {
          if (res.type === 'Audio') resources.push(res);
        });
      }
    });
    return resources;
  }, [channel]);

  const filteredAudio = useMemo(() => {
    let filtered = [...audioResources];
    
    if (activeTab === 'Used') filtered = filtered.filter(r => r.isUsed);
    if (activeTab === 'Unused') filtered = filtered.filter(r => !r.isUsed);
    if (activeTab === 'Downloaded') filtered = filtered.filter(r => r.isDownloaded);
    if (activeTab === 'Favorites') filtered = filtered.filter(r => pinnedIds.has(r.id));

    if (genreFilter) filtered = filtered.filter(r => r.genre === genreFilter);
    if (moodFilter) filtered = filtered.filter(r => r.mood === moodFilter);
    if (bpmFilter) filtered = filtered.filter(r => r.bpm === bpmFilter);

    if (searchQuery) {
      filtered = filtered.filter(r => 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.genre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.mood?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return filtered;
  }, [audioResources, activeTab, searchQuery, pinnedIds, genreFilter, moodFilter, bpmFilter]);

  const findSimilarVibes = (res: Resource) => {
    if (res.genre) setGenreFilter(res.genre);
    if (res.mood) setMoodFilter(res.mood);
    if (res.bpm) setBpmFilter(res.bpm);
    setSearchQuery('');
  };

  const toggleSelect = (audioId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(audioId)) newSelected.delete(audioId);
    else newSelected.add(audioId);
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredAudio.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAudio.map(r => r.id)));
    }
  };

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

  const tabLabels: { [key: string]: string } = {
    'All': 'Tất cả',
    'Used': 'Đã dùng',
    'Unused': 'Chưa dùng',
    'Downloaded': 'Đã tải',
    'Revoked': 'Đã thu hồi',
    'Favorites': 'Yêu thích'
  };
  const tabs = ['All', 'Used', 'Unused', 'Downloaded', 'Revoked', 'Favorites'];

  return (
    <div className="h-screen bg-[var(--bg-canvas)] flex flex-col overflow-hidden text-white pl-0">
      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate(`/channel/${id}`)}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 shrink-0">
              <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <h1 className="text-sm font-black uppercase tracking-tight">{channel.name}</h1>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-6">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "text-xs font-bold uppercase tracking-widest transition-all relative py-2",
                  activeTab === tab ? "text-white" : "text-white/40 hover:text-white"
                )}
              >
                {tabLabels[tab]}
                {activeTab === tab && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectionMode(!selectionMode)}
            className={cn(
              "p-2 rounded-lg transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
              selectionMode ? "bg-neon-green text-dark-bg shadow-neon" : "text-white/60 hover:text-white"
            )}
          >
            <Check className="w-4 h-4" />
            <span>Chọn</span>
          </button>
          <div className="w-px h-4 bg-white/10 mx-1" />
          <button 
            onClick={() => setIsDraftPanelOpen(true)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors relative"
          >
            <Monitor className="w-3.5 h-3.5" />
            XEM TRƯỚC
            {(draftAudios.length > 0) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-neon-green rounded-full text-[8px] text-black flex items-center justify-center animate-pulse">
                {draftAudios.length}
              </span>
            )}
          </button>
          <button className="p-2 text-white/40 hover:text-white transition-colors border border-transparent">
            <BarChart3 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="px-6 py-4 flex flex-wrap items-center gap-3 lg:gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <input 
            type="text" 
            placeholder="Tìm kiếm âm thanh..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-[var(--brand-primary)] transition-all placeholder:text-[var(--text-muted)] text-[var(--text-primary)]"
          />
        </div>

        <div className="hidden lg:block h-6 w-px bg-[var(--border-subtle)]" />

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: genreFilter || 'Tất cả Thể loại', icon: <Filter className="w-3.5 h-3.5" />, action: () => setGenreFilter('') },
            { label: moodFilter || 'Tất cả Cảm xúc', icon: <Smile className="w-3.5 h-3.5" />, action: () => setMoodFilter('') },
            { label: bpmFilter || 'Tất cả BPM', icon: <Activity className="w-3.5 h-3.5" />, action: () => setBpmFilter('') },
            { label: 'Tất cả Đặc tính', icon: <Mic className="w-3.5 h-3.5" />, action: () => {} },
          ].map((filter, i) => (
            <button key={i} onClick={filter.action} className={cn(
              "flex items-center gap-2 px-3 py-2 border rounded-xl text-[11px] font-bold transition-all whitespace-nowrap",
              (filter.label !== 'Tất cả Thể loại' && filter.label !== 'Tất cả Cảm xúc' && filter.label !== 'Tất cả BPM' && filter.label !== 'Tất cả Đặc tính')
                ? "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/30 text-[var(--brand-primary)]"
                : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--overlay-hover)]"
            )}>
              {filter.icon}
              {filter.label}
              <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-40" />
            </button>
          ))}
          
          <button 
            onClick={() => setIsProjectSidebarOpen(!isProjectSidebarOpen)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-bold transition-all border whitespace-nowrap",
              isProjectSidebarOpen 
                ? "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/30 text-[var(--brand-primary)]" 
                : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-tertiary)] hover:bg-[var(--overlay-hover)]"
            )}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Dự án
            <ChevronDown className={cn("w-3.5 h-3.5 ml-1 opacity-40 transition-transform", isProjectSidebarOpen && "rotate-180")} />
          </button>
        </div>

        <div className="hidden lg:block h-6 w-px bg-[var(--border-subtle)]" />

        <button 
          onClick={() => setShowHighlights(!showHighlights)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all border whitespace-nowrap",
            showHighlights 
              ? "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/30 text-[var(--brand-primary)] shadow-lg shadow-[var(--brand-primary)]/10" 
              : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-tertiary)] hover:bg-[var(--overlay-hover)]"
          )}
        >
          <Zap className={cn("w-3.5 h-3.5", showHighlights && "fill-current")} />
          HIỆN CAO TRÀO
        </button>

        {selectionMode && (
          <div className="ml-auto flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-neon-green uppercase tracking-widest leading-none">{selectedIds.size} ĐÃ CHỌN</span>
            </div>
            <button 
              onClick={selectAll}
              className="text-[10px] font-black text-white/40 hover:text-white uppercase tracking-widest transition-colors leading-none"
            >
              {selectedIds.size === filteredAudio.length ? 'BỎ CHỌN TẤT CẢ' : 'CHỌN TẤT CẢ'}
            </button>
            <div className="flex gap-2">
              <button className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-white/5">TẢI VỀ</button>
              <button className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-white/5">GẮN THẺ</button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Audio List */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-6 py-4 space-y-3">
          {filteredAudio.map((res) => (
            <div 
              key={res.id} 
              className="group flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6 p-4 rounded-2xl glass-card border border-[var(--border-subtle)] hover:bg-[var(--overlay-hover)] transition-all relative"
            >
              <div className="flex items-center gap-4 lg:gap-6 shrink-0">
                {/* Play Button with Auto-gen Image */}
                <div className="relative w-14 h-14 lg:w-16 lg:h-16 rounded-2xl overflow-hidden shrink-0 group/play shadow-2xl border border-[var(--border-subtle)]">
                  <img 
                    src={`https://picsum.photos/seed/${res.aiTags?.[0] || res.id}/200/200`} 
                    alt="" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover/play:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className={cn(
                    "absolute inset-0 flex items-center justify-center transition-all duration-300",
                    playingAudioId === res.id && isPlaying ? "bg-[var(--bg-canvas)]/40" : "bg-[var(--bg-canvas)]/20 group-hover/play:bg-[var(--bg-canvas)]/50"
                  )}>
                    <button 
                      onClick={(e) => handlePlayPause(res.id, e)}
                      className={cn(
                        "w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-[var(--text-primary)] flex items-center justify-center text-[var(--bg-canvas)] transition-all duration-300 shadow-xl",
                        playingAudioId === res.id && isPlaying ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover/play:scale-100 group-hover/play:opacity-100"
                      )}
                    >
                      {playingAudioId === res.id && isPlaying ? <Pause className="w-5 h-5 lg:w-6 lg:h-6 fill-current" /> : <Play className="w-5 h-5 lg:w-6 lg:h-6 fill-current ml-0.5" />}
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="w-32 lg:w-48 shrink-0">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] truncate transition-colors">{res.title}</h3>
                  <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mt-1">AI Co-pilot</p>
                </div>
              </div>

              {/* Waveform */}
              <div className="flex-[3] h-10 lg:h-12 flex items-center gap-[1px] relative min-w-[300px]">
                {Array.from({ length: 240 }).map((_, i) => {
                  const isHighlight = i > 180 && i < 220;
                  const progress = i / 240;
                  const isActive = playingAudioId === res.id && progress < audioProgress;
                  
                  // Generate a more "audio-like" height
                  const baseHeight = 20 + Math.abs(Math.sin(i * 0.15)) * 30;
                  const noise = Math.random() * 10;
                  const height = isHighlight && showHighlights ? (baseHeight + 40 + noise) : (baseHeight + noise);

                  return (
                    <div 
                      key={i}
                      className={cn(
                        "w-[1.5px] rounded-full transition-all duration-300",
                        isHighlight && showHighlights 
                          ? (isActive ? "bg-[var(--brand-primary)]" : "bg-[var(--brand-primary)]/30") 
                          : (isActive ? "bg-[var(--text-primary)]" : "bg-[var(--border-strong)]")
                      )}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row lg:items-center gap-4 ml-auto lg:ml-0 w-full lg:w-auto shrink-0">
                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1.5 py-1 px-0 lg:px-4 shrink-0 lg:max-w-[240px] xl:max-w-[320px]">
                  {res.isUsed && (
                    <span className="px-1.5 py-1 rounded bg-black/40 backdrop-blur-md text-[#22c55e] border border-[#22c55e]/30 text-[9px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</span>
                  )}
                  {['HIP HOP', 'MYSTERIOUS', 'CHẬM (60-90)', 'CÓ LỜI (NỮ)'].map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-[4px] text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-widest whitespace-nowrap">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 px-0 lg:px-4 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity self-end lg:self-auto uppercase">
                  <button 
                    onClick={(e) => { e.stopPropagation(); findSimilarVibes(res); }}
                    className="p-2 hover:text-[var(--brand-primary)] transition-colors text-[var(--text-tertiary)]"
                    title="Tìm bài tương tự"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:text-[var(--brand-primary)] transition-colors text-[var(--text-tertiary)]">
                    <Download className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      if (draftAudios.some(a => a.id === res.id)) {
                        removeFromDraftAudios(res.id);
                      } else {
                        addToDraftAudios(res);
                        setIsDraftPanelOpen(true);
                      }
                    }}
                    className={cn(
                      "p-2 transition-colors",
                      draftAudios.some(a => a.id === res.id) ? "text-[var(--brand-primary)]" : "hover:text-[var(--text-primary)] text-[var(--text-tertiary)]"
                    )}
                    title="Thêm vào Bản nháp"
                  >
                    <PlusSquare className={cn("w-4 h-4", draftAudios.some(a => a.id === res.id) && "fill-current")} />
                  </button>
                  <button 
                    onClick={() => togglePinned(res.id)}
                    className={cn("p-2 transition-colors", pinnedIds.has(res.id) ? "text-[var(--brand-primary)]" : "hover:text-[var(--text-primary)] text-[var(--text-tertiary)]")}
                  >
                    <Pin className={cn("w-4 h-4", pinnedIds.has(res.id) && "fill-current")} />
                  </button>
                </div>

                {selectionMode && (
                  <div 
                    onClick={(e) => toggleSelect(res.id, e)}
                    className={cn(
                      "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer shrink-0 ml-4",
                      selectedIds.has(res.id) 
                        ? "bg-neon-green border-neon-green text-dark-bg" 
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    )}
                  >
                    {selectedIds.has(res.id) && <Check className="w-4 h-4" />}
                  </div>
                )}
              </div>
            </div>
          ))}

          {filteredAudio.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-[var(--text-tertiary)]/20">
              <Music className="w-16 h-16 mb-4 opacity-10" />
              <p className="text-sm font-bold uppercase tracking-widest">Không tìm thấy audio nào</p>
            </div>
          )}
        </div>

        {/* Project Sidebar */}
        <AnimatePresence>
          {isProjectSidebarOpen && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-80 bg-[var(--bg-canvas-deep)] border-l border-[var(--border-subtle)] flex flex-col shadow-2xl z-20"
            >
              <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-[var(--brand-primary)]" />
                  <h2 className="text-sm font-black uppercase tracking-widest text-[var(--text-primary)]">Cây Dự án</h2>
                </div>
                <button 
                  onClick={() => setIsProjectSidebarOpen(false)}
                  className="p-2 hover:bg-[var(--overlay-hover)] rounded-full transition-colors text-[var(--text-secondary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 border-b border-[var(--border-subtle)]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                  <input 
                    type="text" 
                    placeholder="Tìm dự án..."
                    value={projectSearchQuery}
                    onChange={(e) => setProjectSearchQuery(e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg py-2 pl-9 pr-4 text-[11px] focus:outline-none focus:border-[var(--brand-primary)] transition-all placeholder:text-[var(--text-muted)] text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                {PROJECT_TREE.map(item => (
                  <TreeItem 
                    key={item.id} 
                    item={item} 
                    searchQuery={projectSearchQuery}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
