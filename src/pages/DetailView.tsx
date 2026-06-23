import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import type { Resource, Batch, Combo } from '../types';
import { MOCK_COMBOS, MOCK_BATCHES } from '../data';
import { useResources } from '../context/ResourceContext';
import { DropdownFilter } from '../components/DropdownFilter';

export const DetailView = () => {
  const { id, type } = useParams<{ id: string; type: string }>();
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
    triggerDownloadBatch,
    triggerDownloadMultiple,
    triggerDownloadSingleResource
  } = useResources();

  const batch = useMemo(() => {
    if (type === 'recommendation') {
      const combo = MOCK_COMBOS.find(c => c.id === id);
      if (!combo) return null;
      return {
        id: combo.id,
        name: 'AI Recommended Combo',
        targetType: 'Kênh',
        targetNames: ['Smart Cross-Recommendation'],
        total: 2,
        used: 0,
        date: new Date().toISOString().split('T')[0],
        images: [combo.visual.url],
        resources: [
          {
            id: `${combo.id}-visual`,
            url: combo.visual.url,
            title: 'Cyberpunk Visual Asset',
            author: 'AI Co-pilot',
            type: 'Video',
            timestamp: 'Just now',
            isUsed: false,
            isPinned: false
          },
          {
            id: `${combo.id}-audio`,
            url: 'https://picsum.photos/seed/audio-cover/800/1000',
            title: combo.audio.name,
            author: 'AI Co-pilot',
            type: 'Audio',
            timestamp: 'Just now',
            isUsed: false,
            isPinned: false
          }
        ]
      } as Batch;
    }
    return MOCK_BATCHES.find(b => b.id === id) || null;
  }, [id, type]);

  const [localResources, setLocalResources] = useState<Resource[]>([]);
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showClimax, setShowClimax] = useState(true);
  const [viewMode, setViewMode] = useState<'all' | 'used' | 'unused' | 'favorites' | 'downloaded' | 'revoked'>('all');
  const [typeFilter, setTypeFilter] = useState<string>(location.state?.typeFilter || '');
  const [showPreview, setShowPreview] = useState(false);
  const [gridDensity, setGridDensity] = useState<'large' | 'compact'>('large');
  const [aspectRatioFilter, setAspectRatioFilter] = useState<string>('');
  const [resolutionFilter, setResolutionFilter] = useState<string>('');
  const [formatFilter, setFormatFilter] = useState<string>('');
  const [colorFilter, setColorFilter] = useState<string>('');
  
  // Audio specific filters
  const [genreFilter, setGenreFilter] = useState<string>('');
  const [moodFilter, setMoodFilter] = useState<string>('');
  const [bpmFilter, setBpmFilter] = useState<string>('');
  const [vocalFilter, setVocalFilter] = useState<string>('');
  const [showFullScreen, setShowFullScreen] = useState(false);

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hoveredResourceId, setHoveredResourceId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const RESOURCES_PER_PAGE = 30;

  useEffect(() => {
    if (location.state?.initialFilter) {
      const filter = location.state.initialFilter;
      if (filter === 'expiring') setViewMode('unused');
      else if (filter === 'downloaded') setViewMode('downloaded');
      else if (filter === 'used') setViewMode('used');
      else if (filter === 'revoked') setViewMode('revoked');
    }
  }, [location.state]);
  const playingAudioResource = useMemo(() => {
    return localResources.find(r => r.id === playingAudioId);
  }, [localResources, playingAudioId]);

  const handlePlayPause = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (playingAudioId === id) {
      setIsPlaying(!isPlaying);
    } else {
      setPlayingAudioId(id);
      setIsPlaying(true);
      setAudioProgress(0);
      setAudioDuration(120 + Math.random() * 120); // Random duration between 2 and 4 minutes
    }
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    setAudioProgress(percentage);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const colors = ['#00f2ff', '#ff00ff', '#00ff00', '#ffaa00', '#0055ff', '#ffffff', '#ff0000', '#ffff00'];

  useEffect(() => {
    if (location.state?.typeFilter) {
      setTypeFilter(location.state.typeFilter);
    }
    if (location.state?.genreFilter) {
      setGenreFilter(location.state.genreFilter);
    }
    if (location.state?.moodFilter) {
      setMoodFilter(location.state.moodFilter);
    }
    if (location.state?.bpmFilter) {
      setBpmFilter(location.state.bpmFilter);
    }
    if (location.state?.clearSearch) {
      setSearchQuery('');
    }
    if (location.state?.searchQuery) {
      setSearchQuery(location.state.searchQuery);
    }
  }, [location.state]);

  useEffect(() => {
    if (batch) {
      setLocalResources(batch.resources);
      setSelectedResourceId(batch.resources[0].id);
    }
  }, [batch]);

  const toggleUsed = (id: string) => {
    setLocalResources(prev => prev.map(r => 
      r.id === id ? { ...r, isUsed: !r.isUsed } : r
    ));
  };

  const findSimilarVibes = (res: Resource) => {
    setTypeFilter('Audio');
    if (res.genre) setGenreFilter(res.genre);
    if (res.mood) setMoodFilter(res.mood);
    if (res.bpm) setBpmFilter(res.bpm);
    setSearchQuery('');
  };

  const findSimilarResources = (res: Resource) => {
    setTypeFilter(res.type);
    if (res.aspectRatio) setAspectRatioFilter(res.aspectRatio);
    if (res.resolution) setResolutionFilter(res.resolution);
    if (res.format) setFormatFilter(res.format);
    if (res.dominantColor) setColorFilter(res.dominantColor);
    setSearchQuery('');
    setGenreFilter('');
    setMoodFilter('');
    setBpmFilter('');
    setVocalFilter('');
  };

  // Filter resources based on search and view mode
  const filteredResources = useMemo(() => {
    let res = localResources;
    if (viewMode === 'used') {
      res = res.filter(r => r.isUsed);
    } else if (viewMode === 'unused') {
      res = res.filter(r => !r.isUsed);
    } else if (viewMode === 'favorites') {
      res = res.filter(r => pinnedIds.has(r.id));
    } else if (viewMode === 'downloaded') {
      res = res.filter(r => r.isDownloaded);
    } else if (viewMode === 'revoked') {
      res = res.filter(r => r.isRevoked || batch?.isRevoked);
    }

    if (typeFilter) {
      res = res.filter(r => r.type.toLowerCase() === typeFilter.toLowerCase());
    }

    if (searchQuery) {
      res = res.filter(r => 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        r.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.aiTags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (aspectRatioFilter) {
      res = res.filter(r => r.aspectRatio === aspectRatioFilter);
    }

    if (resolutionFilter) {
      res = res.filter(r => r.resolution === resolutionFilter);
    }

    if (formatFilter) {
      res = res.filter(r => r.format === formatFilter);
    }

    if (colorFilter) {
      res = res.filter(r => r.dominantColor === colorFilter);
    }

    if (genreFilter) {
      res = res.filter(r => r.genre === genreFilter);
    }

    if (moodFilter) {
      res = res.filter(r => r.mood === moodFilter);
    }

    if (bpmFilter) {
      res = res.filter(r => r.bpm === bpmFilter);
    }

    if (vocalFilter) {
      res = res.filter(r => r.vocal === vocalFilter);
    }

    return res;
  }, [localResources, searchQuery, viewMode, typeFilter, aspectRatioFilter, resolutionFilter, formatFilter, colorFilter, genreFilter, moodFilter, bpmFilter, vocalFilter]);

  const totalPages = Math.ceil(filteredResources.length / RESOURCES_PER_PAGE);
  const paginatedResources = useMemo(() => {
    const start = (currentPage - 1) * RESOURCES_PER_PAGE;
    return filteredResources.slice(start, start + RESOURCES_PER_PAGE);
  }, [filteredResources, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, viewMode, typeFilter, genreFilter, moodFilter, bpmFilter, vocalFilter, aspectRatioFilter, resolutionFilter, formatFilter, colorFilter]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateResource = (direction: 'next' | 'prev') => {
    const currentIndex = filteredResources.findIndex(r => r.id === selectedResourceId);
    if (currentIndex === -1) return;

    let nextIndex;
    if (direction === 'next') {
      nextIndex = (currentIndex + 1) % filteredResources.length;
    } else {
      nextIndex = (currentIndex - 1 + filteredResources.length) % filteredResources.length;
    }
    setSelectedResourceId(filteredResources[nextIndex].id);
  };

  useEffect(() => {
    if (!showFullScreen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        navigateResource('next');
      } else if (e.key === 'ArrowLeft') {
        navigateResource('prev');
      } else if (e.key === 'Escape') {
        setShowFullScreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFullScreen, filteredResources, selectedResourceId]);

  // Update selectedResourceId if it's no longer in the filtered list
  useEffect(() => {
    if (filteredResources.length > 0 && !filteredResources.find(r => r.id === selectedResourceId)) {
      setSelectedResourceId(filteredResources[0].id);
    }
  }, [filteredResources, selectedResourceId]);

  const selectedResource = useMemo(() => 
    localResources.find(r => r.id === selectedResourceId) || localResources[0],
  [localResources, selectedResourceId]);

  // Group resources by author for the feed
  const groupedResources = useMemo(() => {
    const groups: Record<string, Resource[]> = {};
    filteredResources.forEach(r => {
      if (!groups[r.author]) groups[r.author] = [];
      groups[r.author].push(r);
    });
    return groups;
  }, [filteredResources]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filteredResources.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredResources.map(r => r.id)));
    }
  };

  // Keyboard listener for Spacebar preview
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && hoveredResourceId) {
        e.preventDefault();
        setSelectedResourceId(hoveredResourceId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredResourceId]);

  if (!batch || !selectedResource) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ 
        opacity: 1,
        left: 0
      }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed inset-y-0 right-0 bg-dark-bg z-40 flex overflow-hidden pl-0"
    >
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-[48px] border-b border-[#1d1e22] flex items-center px-[16px] justify-between bg-[var(--bg-canvas)] shrink-0 transition-colors duration-300">
          {/* Left: back + batch name */}
          <div className="flex items-center gap-2 w-[252px] shrink-0">
            <button
              onClick={() => navigate(-1)}
              className="size-[32px] bg-[#1e1e1e] rounded-[8px] p-[6px] flex items-center justify-center shrink-0 hover:bg-[#2a2a2a] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--text-primary)]" />
            </button>
            <span className="font-semibold text-[14px] leading-[20px] text-[var(--text-primary)] truncate">
              {batch.name}
            </span>
          </div>

          {/* Center: tabs */}
          <nav className="hidden md:flex items-center gap-1 h-full shrink-0">
            {(['all', 'used', 'unused', 'downloaded', 'revoked', 'favorites'] as const).map((mode) => {
              const labels: Record<string, string> = {
                all: 'Tất cả',
                used: 'Đã sử dụng',
                unused: 'Chưa sử dụng',
                downloaded: 'Đã tải',
                revoked: 'Bị thu hồi',
                favorites: 'Yêu thích',
              };
              const isActive = viewMode === mode;
              return (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "h-full w-[112px] px-[12px] flex items-center justify-center text-[14px] font-medium leading-[20px] transition-colors shrink-0",
                    isActive
                      ? "text-[var(--text-primary)] border-b-2 border-[var(--text-primary)]"
                      : "text-[#828181] hover:text-[var(--text-primary)]"
                  )}
                >
                  {labels[mode]}
                </button>
              );
            })}
          </nav>

          {/* Right: action buttons */}
          <div className="flex items-center gap-2 w-[252px] shrink-0 justify-end">
            <button
              onClick={() => setSelectionMode(!selectionMode)}
              className={cn(
                "h-[32px] rounded-[8px] px-[12px] flex items-center gap-1 text-[14px] font-medium leading-[20px] transition-all drop-shadow-[0px_0px_5px_rgba(46,45,116,0.05)]",
                selectionMode
                  ? "bg-[#1e1e1e] text-neon-green"
                  : "text-[var(--text-primary)] hover:bg-[#1e1e1e]"
              )}
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Chọn</span>
            </button>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={cn(
                "h-[32px] rounded-[8px] px-[12px] hidden lg:flex items-center gap-1 text-[14px] font-medium leading-[20px] transition-all drop-shadow-[0px_0px_5px_rgba(46,45,116,0.05)]",
                showPreview
                  ? "bg-[#1e1e1e] text-neon-green"
                  : "text-[var(--text-primary)] hover:bg-[#1e1e1e]"
              )}
              title={showPreview ? "Ẩn xem trước" : "Hiện xem trước"}
            >
              {showPreview ? <PanelRightClose className="w-3.5 h-3.5 shrink-0" /> : <PanelRightOpen className="w-3.5 h-3.5 shrink-0" />}
              <span>Xem trước</span>
            </button>
            <div className="w-px h-3 bg-[#1d1e22] hidden lg:block mx-1 shrink-0" />
            <button
              onClick={() => setGridDensity(gridDensity === 'large' ? 'compact' : 'large')}
              className={cn(
                "size-[32px] rounded-[8px] p-[6px] flex items-center justify-center transition-all shrink-0 drop-shadow-[0px_0px_5px_rgba(46,45,116,0.05)]",
                gridDensity === 'compact'
                  ? "bg-[#1e1e1e] text-[var(--text-primary)]"
                  : "text-[var(--text-primary)] hover:bg-[#1e1e1e]"
              )}
              title="Toggle Grid Density"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            {typeFilter && (
              <button
                onClick={() => setTypeFilter('')}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-[var(--text-primary)] px-2.5 py-1 rounded-[8px] text-[12px] font-medium transition-colors border border-white/10 shrink-0"
              >
                <Filter className="w-3 h-3 text-[#828181]" />
                <span>{typeFilter}</span>
                <X className="w-3 h-3 opacity-50" />
              </button>
            )}
          </div>
        </header>

        {/* Advanced Filter Bar */}
        <div className="h-[64px] border-b border-[#1d1e22] bg-[var(--bg-canvas)] flex items-center px-[16px] gap-[16px] shrink-0 z-10 overflow-visible">
          {/* Type filter */}
          <button
            onClick={() => setTypeFilter('')}
            className="h-[32px] flex items-center gap-2 px-[12px] bg-[#191818] border border-[#2b2b2b] rounded-[8px] hover:bg-[#222222] transition-all text-[14px] font-medium leading-[20px] text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <Filter className="w-4 h-4 text-[#828181] shrink-0" />
            <span>{typeFilter || 'Tất cả'}</span>
          </button>
          {/* Search */}
          <div className="h-[32px] flex items-center gap-1 bg-[#191818] border border-[#2b2b2b] rounded-[8px] px-[12px] w-[364px] shrink-0">
            <Search className="w-4 h-4 text-[#828181] shrink-0" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, ghi chú hoặc tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-[14px] font-normal leading-[20px] text-[var(--text-primary)] placeholder:text-[#828181] focus:outline-none min-w-0 font-sans"
            />
          </div>

          {batch?.primaryType === 'Audio' ? (
            <>
              <DropdownFilter label="Thể loại" options={['Điện ảnh', 'Lofi', 'Doanh nghiệp', 'Electronic', 'Pop', 'Rock', 'Hip Hop', 'Jazz', 'Cổ điển', 'Ambient', 'Acoustic', 'Folk', 'R&B', 'Synthwave']} selectedValue={genreFilter} onSelect={setGenreFilter} />
              <DropdownFilter label="Cảm xúc" options={['Sôi động', 'Thư giãn', 'Buồn', 'Hùng tráng', 'Hồi hộp', 'Vui vẻ', 'Lãng mạn', 'Mạnh mẽ', 'Truyền cảm hứng', 'U tối', 'Hài hước', 'Nhẹ nhàng', 'Năng lượng', 'Bí ẩn']} selectedValue={moodFilter} onSelect={setMoodFilter} />
              <DropdownFilter label="BPM" options={['Rất chậm (< 60)', 'Chậm (60-90)', 'Vừa (90-120)', 'Nhanh (120-150)', 'Rất nhanh (> 150)']} selectedValue={bpmFilter} onSelect={setBpmFilter} />
              <DropdownFilter label="Đặc tính" options={['Có lời (Nam)', 'Có lời (Nữ)', 'Có lời (Hợp xướng)', 'Không lời', 'Chỉ có bè']} selectedValue={vocalFilter} onSelect={setVocalFilter} />
              <button
                onClick={() => setShowClimax(!showClimax)}
                className={cn(
                  "h-[32px] flex items-center gap-2 px-[12px] rounded-[8px] transition-all text-[14px] font-medium leading-[20px] border whitespace-nowrap shrink-0",
                  showClimax
                    ? "bg-neon-green/10 border-neon-green/30 text-neon-green"
                    : "bg-[#191818] border-[#2b2b2b] text-[#828181] hover:bg-[#222222]"
                )}
              >
                <Zap className={cn("w-3.5 h-3.5", showClimax ? "fill-current" : "")} />
                {showClimax ? "Hiện cao trào" : "Ẩn cao trào"}
              </button>
            </>
          ) : (
            <>
              <DropdownFilter label="Tỷ lệ khung hình" options={['16:9 (Ngang)', '9:16 (Dọc)', '1:1 (Vuông)', '4:3 (Tiêu chuẩn)', '21:9 (Siêu rộng)']} selectedValue={aspectRatioFilter} onSelect={setAspectRatioFilter} />
              <DropdownFilter label="Độ phân giải" options={['8K', '4K', '1440p (2K)', '1080p (FHD)', '720p (HD)']} selectedValue={resolutionFilter} onSelect={setResolutionFilter} />
              <DropdownFilter label="Định dạng" options={['MP4', 'MOV', 'AVI', 'MKV', 'WEBM', 'PNG', 'JPG', 'JPEG', 'SVG', 'GIF']} selectedValue={formatFilter} onSelect={setFormatFilter} />
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[14px] font-medium leading-[20px] text-[var(--text-primary)] whitespace-nowrap">Màu sắc:</span>
                <div className="flex gap-1.5">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setColorFilter(colorFilter === color ? '' : color)}
                      className={cn(
                        "w-[18px] h-[18px] rounded-full border-2 transition-all",
                        colorFilter === color
                          ? "border-[var(--text-primary)] scale-125"
                          : color === '#ffffff'
                            ? "border-[var(--border-strong)] hover:scale-110"
                            : "border-transparent hover:scale-110"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {(genreFilter || moodFilter || bpmFilter || vocalFilter || aspectRatioFilter || resolutionFilter || formatFilter || colorFilter || searchQuery) && (
            <button 
              onClick={() => {
                setGenreFilter('');
                setMoodFilter('');
                setBpmFilter('');
                setVocalFilter('');
                setAspectRatioFilter('');
                setResolutionFilter('');
                setFormatFilter('');
                setColorFilter('');
                setSearchQuery('');
              }}
              className="ml-auto text-[13px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
            >
              <X className="w-3 h-3" />
              Xóa bộ lọc
            </button>
          )}

          {selectionMode && (
            <div className="ml-auto flex items-center gap-[16px]">
              <span className="text-[14px] font-medium leading-[20px] text-[var(--brand-primary)] whitespace-nowrap">
                {selectedIds.size} đã chọn
              </span>
              <button
                onClick={selectAll}
                className="h-[32px] px-[12px] rounded-[8px] text-[14px] font-medium leading-[20px] text-[var(--text-primary)] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap"
              >
                {selectedIds.size === filteredResources.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
              <button
                onClick={() => {
                  if (selectedIds.size > 0 && batch?.resources) {
                    const selectedResources = batch.resources.filter(r => selectedIds.has(r.id));
                    triggerDownloadMultiple(selectedResources, batch.name);
                  }
                }}
                className="h-[32px] bg-[#1e1e1e] hover:bg-[#2a2a2a] px-[12px] rounded-[8px] flex items-center gap-[4px] text-[14px] font-medium leading-[20px] text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Tải xuống ({selectedIds.size})</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Split */}
        <div className="flex-1 flex overflow-hidden">
          {/* Middle Column: Resource Feed */}
          <div 
            ref={scrollContainerRef}
            className={cn(
              "flex-1 overflow-y-auto p-[16px] space-y-[16px] no-scrollbar border-r border-border bg-[#080808]",
              playingAudioResource ? "pb-24" : ""
            )}
          >
            {/* Batch Distribution Info Card */}
            <div className="bg-[var(--bg-canvas-deep)] border border-[var(--border-default)] rounded-[8px] px-[40px] py-[16px] flex flex-col gap-[16px] items-start justify-center relative overflow-hidden">
              {/* Background layer: gradient image — full opacity in light mode, subtle in dark */}
              <div className="absolute inset-[-1px] overflow-hidden pointer-events-none rounded-[8px]">
                <img
                  src="/BatchCardBackground.png"
                  alt=""
                  className="absolute inset-0 w-full h-full object-fill batch-bg-gradient"
                />
              </div>

              {/* Row 1: info columns */}
              <div className="relative flex items-center gap-[40px] whitespace-nowrap">
                <div className="flex flex-col gap-[2px] w-[103px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[var(--text-tertiary)]">ID đợt phân phối</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[var(--text-secondary)] overflow-hidden text-ellipsis">{batch.name}</span>
                </div>
                <div className="flex flex-col gap-[2px] w-[103px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[var(--text-tertiary)]">Ngày phân phối</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[var(--text-secondary)] overflow-hidden text-ellipsis">{new Date(batch.date).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="flex flex-col gap-[2px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[var(--text-tertiary)]">Loại tài nguyên sử dụng</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[var(--text-secondary)] overflow-hidden text-ellipsis">{batch.primaryType === 'Audio' ? 'Âm nhạc' : 'Tài nguyên chung'}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="w-full h-px bg-[var(--border-default)] relative" />

              {/* Row 2: target list */}
              <div className="relative flex flex-col gap-[8px]">
                <span className="font-normal text-[14px] leading-[20px] text-[var(--text-tertiary)]">Danh sách đối tượng phân phối</span>
                <div className="flex flex-wrap gap-[8px] items-center">
                  {batch.targetNames.map(name => (
                    batch.targetType === 'Kênh' ? (
                      <div key={name} className="h-[36px] flex items-center gap-[8px] pl-[4px] pr-[8px] bg-[#191818] border border-[#2b2b2b] rounded-full">
                        <div className="w-[28px] h-[28px] rounded-full overflow-hidden shrink-0 bg-[#2b2b2b]">
                          <img src={`https://picsum.photos/seed/${name}/56/56`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <span className="font-medium text-[14px] leading-[20px] text-[var(--text-primary)] whitespace-nowrap">{name}</span>
                      </div>
                    ) : (
                      <div key={name} className="flex items-center gap-[8px] p-[8px] bg-[#191818] border border-[#2b2b2b] rounded-full">
                        {batch.targetType === 'Dự án'
                          ? <Briefcase className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                          : <Users className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />}
                        <span className="font-medium text-[14px] leading-[20px] text-[var(--text-primary)] whitespace-nowrap">{name}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </div>

            {paginatedResources.length > 0 ? (
              <>
                {batch?.primaryType === 'Audio' ? (
                <div className="flex flex-col gap-3">
                  {paginatedResources.map((res) => (
                    <motion.div
                      key={res.id}
                      layoutId={res.id}
                      onClick={() => {
                        if (selectionMode) {
                          toggleSelection(res.id);
                        } else {
                          setSelectedResourceId(res.id);
                          setShowFullScreen(true);
                        }
                      }}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer relative",
                        selectedResourceId === res.id ? "bg-[var(--bg-surface-raised)] border-white/10" : "bg-[var(--bg-canvas)] border-white/5 hover:bg-white/5",
                        selectionMode && selectedIds.has(res.id) && "border-neon-green bg-neon-green/5"
                      )}
                    >
                      {/* Play/Pause Button with Auto-gen Image */}
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 group/play shadow-lg border border-white/10">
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
                              "w-9 h-9 rounded-full bg-white flex items-center justify-center text-black transition-all duration-300 shadow-xl",
                              playingAudioId === res.id && isPlaying ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover/play:scale-100 group-hover/play:opacity-100"
                            )}
                          >
                            {playingAudioId === res.id && isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex flex-col min-w-[150px]">
                        <span className="text-sm font-bold text-white truncate">{res.title}</span>
                        <span className="text-[11px] text-white/50 mt-0.5">{res.author}</span>
                      </div>

                      {/* Waveform Mock */}
                      <div 
                        className="flex-1 relative h-14 mx-6 cursor-pointer group"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (playingAudioId !== res.id) {
                            handlePlayPause(res.id);
                          }
                          handleScrub(e);
                        }}
                      >
                        {(() => {
                          const barCount = 300;
                          let maxH = 0;
                          let maxI = 0;
                          const heights: number[] = [];
                          
                          for (let i = 0; i < barCount; i++) {
                            // Deterministic pseudo-random height
                            const h = Math.max(10, (Math.sin(i * 0.1 + res.id.charCodeAt(0)) * 25 + Math.abs(Math.sin(i * 0.8)) * 35 + 20));
                            heights.push(h);
                            if (h > maxH) {
                              maxH = h;
                              maxI = i;
                            }
                          }
                          
                          const climaxStart = Math.max(0, maxI - 15);
                          const climaxEnd = Math.min(barCount - 1, maxI + 15);

                          return (
                            <>
                              <div className="absolute bottom-0 left-0 right-0 flex items-center gap-[1px] h-10 overflow-hidden px-2 py-1">
                                {heights.map((h, i) => {
                                  const isPlayed = playingAudioId === res.id && (i / barCount) <= audioProgress;
                                  const isClimax = showClimax && i >= climaxStart && i <= climaxEnd;
                                  return (
                                    <div 
                                      key={i} 
                                      className={cn(
                                        "flex-1 rounded-full transition-all duration-100",
                                        isPlayed 
                                          ? (isClimax ? "bg-neon-green shadow-[0_0_8px_rgba(212,255,0,0.6)]" : "bg-[#84cc16]") 
                                          : (isClimax ? "bg-neon-green/40 group-hover:bg-neon-green/60" : "bg-white/10 group-hover:bg-white/20")
                                      )}
                                      style={{ 
                                        height: `${h}%`,
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            </>
                          );
                        })()}
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 w-64">
                        {res.isUsed && (
                          <span className="px-1.5 py-1 rounded bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)] text-[9px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</span>
                        )}
                        {[res.genre, res.mood, res.bpm, res.vocal].filter(Boolean).map((tag, idx) => (
                          <span key={idx} className="px-2 py-1 rounded bg-white/5 text-white/60 text-[9px] font-bold uppercase tracking-widest">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-4 shrink-0 ml-4">
                        {res.type === 'Audio' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); findSimilarVibes(res); }}
                            className="text-white/40 hover:text-neon-green transition-colors"
                            title="Tìm vibe tương tự"
                          >
                            <Search className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={(e) => { e.stopPropagation(); triggerDownloadSingleResource(res); }}
                          className="text-white/40 hover:text-white transition-colors" 
                          title="Tải xuống"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); togglePinned(res.id); }}
                          className={cn("transition-colors", pinnedIds.has(res.id) ? "text-neon-green" : "text-white/40 hover:text-white")}
                          title="Ghim file"
                        >
                          <Pin className={cn("w-4 h-4", pinnedIds.has(res.id) ? "fill-current" : "")} />
                        </button>
                      </div>

                      {/* Selection Checkbox */}
                      {selectionMode && (
                        <div className={cn(
                          "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ml-4 shrink-0",
                          selectedIds.has(res.id) ? "bg-neon-green border-neon-green" : "bg-black/40 border-white/20"
                        )}>
                          {selectedIds.has(res.id) && <Check className="w-3 h-3 text-dark-bg" />}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
              <div className={cn(
                "grid gap-4",
                gridDensity === 'compact'
                  ? "grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4"
              )}>
                {paginatedResources.map((res) => {
                  const hash = res.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
                  const durMin = Math.floor((hash % 180) / 60);
                  const durSec = hash % 60;
                  const duration = `${String(durMin).padStart(2, '0')}:${String(durSec).padStart(2, '0')}`;
                  return (
                  <motion.div
                    key={res.id}
                    layoutId={res.id}
                    onMouseEnter={() => setHoveredResourceId(res.id)}
                    onMouseLeave={() => setHoveredResourceId(null)}
                    onClick={() => {
                      if (selectionMode) {
                        toggleSelection(res.id);
                      } else {
                        setSelectedResourceId(res.id);
                        setShowFullScreen(true);
                      }
                    }}
                    className={cn(
                      "h-[220px] rounded-[8px] overflow-hidden cursor-pointer relative group transition-all",
                      selectionMode && selectedIds.has(res.id) && "ring-2 ring-neon-green"
                    )}
                  >
                    {/* Thumbnail */}
                    <img
                      src={res.url}
                      alt={res.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {/* Always-on dark overlay */}
                    <div className="absolute inset-0 bg-[rgba(0,0,0,0.2)]" />

                    {/* Bottom: title (left, show on hover) + duration (right, always) */}
                    <div className="absolute bottom-[8px] left-[8px] right-[8px] flex items-center justify-between">
                      <p className="text-[14px] font-medium leading-[16px] text-[#f7f6f6] truncate opacity-0 group-hover:opacity-100 transition-opacity duration-200 pr-2">
                        {res.title}
                      </p>
                      <div className="bg-[rgba(9,8,8,0.4)] p-[4px] rounded-[4px] shrink-0">
                        <p className="text-[14px] font-medium leading-[16px] text-[#f7f6f6]">{duration}</p>
                      </div>
                    </div>

                    {/* Top-right: badge always flush right, action buttons slide in from right on hover */}
                    <div className="absolute top-[8px] right-[8px] flex flex-row-reverse items-center gap-[8px]">
                      {/* Badge — always at right edge (first in flex-row-reverse) */}
                      {res.isUsed && (
                        <motion.div layout="position" className="shrink-0 bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] px-[8px] py-[4px] rounded-[6px]">
                          <p className="text-[14px] font-medium leading-[16px] text-[var(--badge-success-text)]">Đã dùng</p>
                        </motion.div>
                      )}
                      {/* Action buttons — animate in/out to the left of badge */}
                      <AnimatePresence mode="popLayout">
                        {hoveredResourceId === res.id && (
                          <motion.div
                            key="actions"
                            initial={{ opacity: 0, x: 10, scale: 0.88 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 10, scale: 0.88 }}
                            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                            className="flex items-center gap-[8px]"
                          >
                            <button
                              onClick={(e) => { e.stopPropagation(); togglePinned(res.id); }}
                              className={cn("size-[28px] flex items-center justify-center bg-[rgba(9,8,8,0.4)] rounded-[8px] hover:bg-[rgba(9,8,8,0.7)] transition-colors", pinnedIds.has(res.id) && "bg-[rgba(9,8,8,0.7)]")}
                              title="Ghim"
                            >
                              <Pin className={cn("w-4 h-4 text-[#ffffff]", pinnedIds.has(res.id) && "fill-[#ffffff]")} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); findSimilarResources(res); }}
                              className="size-[28px] flex items-center justify-center bg-[rgba(9,8,8,0.4)] rounded-[8px] hover:bg-[rgba(9,8,8,0.7)] transition-colors"
                              title="Tìm tương tự"
                            >
                              <Search className="w-4 h-4 text-[#ffffff]" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); triggerDownloadSingleResource(res); }}
                              className="size-[28px] flex items-center justify-center bg-[rgba(9,8,8,0.4)] rounded-[8px] hover:bg-[rgba(9,8,8,0.7)] transition-colors"
                              title="Tải xuống"
                            >
                              <Download className="w-4 h-4 text-[#ffffff]" />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Top-left: checkbox (hover or selectionMode) */}
                    <div className={cn(
                      "absolute top-[8px] left-[8px] transition-opacity duration-200",
                      selectionMode ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!selectionMode) setSelectionMode(true);
                          toggleSelection(res.id);
                        }}
                        className={cn(
                          "size-[20px] rounded-[6px] border-2 flex items-center justify-center cursor-pointer transition-all",
                          selectedIds.has(res.id) ? "bg-neon-green border-neon-green" : "bg-[#111114] border-[#494848]"
                        )}
                      >
                        {selectedIds.has(res.id) && <Check className="w-3 h-3 text-dark-bg" />}
                      </div>
                    </div>
                  </motion.div>
                  );
                })}
              </div>
            )}
              
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 py-12 border-t border-white/5 mt-8">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePageChange(Math.max(1, currentPage - 1));
                    }}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                      // Show only a few pages around current page if there are many
                      const isNear = Math.abs(page - currentPage) <= 2;
                      const isEdge = page === 1 || page === totalPages;
                      if (!isNear && !isEdge) {
                        if (page === currentPage - 3 || page === currentPage + 3) {
                          return <span key={page} className="text-white/20 px-1 font-black">...</span>;
                        }
                        return null;
                      }

                      return (
                        <button
                          key={page}
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePageChange(page);
                          }}
                          className={cn(
                            "w-8 h-8 rounded-lg text-xs font-bold transition-all",
                            currentPage === page 
                              ? "bg-neon-green text-black shadow-neon" 
                              : "bg-white/5 text-white/40 hover:text-white hover:bg-white/10"
                          )}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePageChange(Math.min(totalPages, currentPage + 1));
                    }}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
                <Search className="w-12 h-12 opacity-10" />
                <p className="text-sm font-bold uppercase tracking-widest">Không có tài nguyên nào khớp với tìm kiếm</p>
              </div>
            )}
          </div>

          {/* Right Column: Resource Preview */}
          {showPreview && (
            <div className="hidden lg:flex w-[360px] flex-col bg-[var(--bg-canvas-deep)] border-l border-border p-4 space-y-8 overflow-y-auto no-scrollbar">
              <motion.div 
                key={selectedResource.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="aspect-video w-full rounded-2xl overflow-hidden glass-card relative group">
                  <img 
                    src={selectedResource.url} 
                    alt={selectedResource.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setShowFullScreen(true)}
                      className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-black/80 transition-colors text-white"
                      title="Toàn màn hình"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-black/80 transition-colors text-white">
                      <TrendingUp className="w-4 h-4" />
                    </button>
                    <button className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-black/80 transition-colors text-white">
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                  {selectedResource.isUsed && (
                    <div className="absolute top-4 left-4 px-2 py-1 rounded bg-[var(--badge-success-bg)] border border-[var(--badge-success-border)] text-[var(--badge-success-text)] text-[10px] font-black uppercase tracking-widest leading-none">
                      ĐÃ DÙNG
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-6">
                    <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors group">
                      <MessageSquare className="w-4 h-4 group-hover:text-neon-green transition-colors" />
                      <span>128</span>
                    </button>
                  </div>
                  <div className="flex gap-2">
                    {selectedResource.type === 'Audio' && (
                      <button 
                        onClick={() => findSimilarVibes(selectedResource)}
                        className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 text-white/40 hover:bg-white/10 hover:text-neon-green transition-all"
                        title="Tìm vibe tương tự"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => triggerDownloadSingleResource(selectedResource)}
                      className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 text-white/40 hover:bg-white/10 hover:text-white transition-all" 
                      title="Tải xuống"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => togglePinned(selectedResource.id)}
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-xl transition-all group",
                        pinnedIds.has(selectedResource.id) ? "bg-neon-green/10 text-neon-green border border-neon-green/20" : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                      )}
                      title={pinnedIds.has(selectedResource.id) ? 'Đã ghim' : 'Ghim file'}
                    >
                      <Pin className={cn("w-4 h-4 transition-colors", pinnedIds.has(selectedResource.id) ? "fill-current" : "")} />
                    </button>
                    <button 
                      onClick={() => toggleUsed(selectedResource.id)}
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-xl transition-all",
                        selectedResource.isUsed 
                          ? "bg-neon-green text-dark-bg shadow-neon" 
                          : "bg-white/5 text-white/40 hover:bg-white/10"
                      )}
                      title={selectedResource.isUsed ? 'Used' : 'Mark as Used'}
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                    <button className="p-2 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {selectedResource.usageHistory && selectedResource.usageHistory.length > 2 && (
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest mb-1">Duplicate Alert</p>
                        <p className="text-[11px] text-yellow-500/80 leading-tight">This resource has been used {selectedResource.usageHistory.length} times. Consider using a fresh asset to maintain channel engagement.</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-3">Tags</h4>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {selectedResource.aiTags?.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="px-2 py-1 bg-neon-green/10 text-neon-green rounded text-[9px] font-bold uppercase tracking-widest border border-neon-green/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
                    <div className="space-y-1">
                      <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Resolution</p>
                      <p className="text-xs font-mono text-white/80">{selectedResource.resolution || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Aspect Ratio</p>
                      <p className="text-xs font-mono text-white/80">{selectedResource.aspectRatio || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Format</p>
                      <p className="text-xs font-mono text-white/80">{selectedResource.format || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Usage Status</p>
                      <p className={cn("text-xs font-black uppercase tracking-widest", selectedResource.isUsed ? "text-neon-green" : "text-white/20")}>
                        {selectedResource.isUsed ? 'Allocated' : 'Available'}
                      </p>
                    </div>
                  </div>

                  {/* Distribution Targets */}
                  <div className="pt-6 border-t border-white/5 space-y-4">
                    <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
                      <Share2 className="w-3.5 h-3.5 text-neon-green" />
                      Đối tượng phân phối
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {batch.targetNames.map((name, idx) => (
                        <div key={idx} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 group hover:border-neon-green/30 transition-all">
                          <div className="w-6 h-6 rounded-lg bg-neon-green/10 flex items-center justify-center text-neon-green">
                            {batch.targetType === 'Kênh' ? <Radio className="w-3 h-3" /> : 
                             batch.targetType === 'Dự án' ? <Briefcase className="w-3 h-3" /> : 
                             <Users className="w-3 h-3" />}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest leading-none mb-1">{batch.targetType}</span>
                            <span className="text-xs font-bold text-white leading-none">{name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Usage History */}
                  <div className="pt-6 border-t border-white/5 space-y-6">
                    {selectedResource.usageHistory && selectedResource.usageHistory.length > 0 ? (
                      <>
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-[0.1em] flex items-center gap-2">
                            <Monitor className="w-3.5 h-3.5 text-[#84cc16]" />
                            Đã dùng ở kênh
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {Array.from(new Set(selectedResource.usageHistory.map(h => h.channel))).map(channel => (
                              <div key={channel} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--badge-success-border)] bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]">
                                <Radio className="w-3.5 h-3.5" />
                                <span className="text-xs font-bold">{channel}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-[0.1em] flex items-center gap-2">
                            <Youtube className="w-3.5 h-3.5 text-red-500" />
                            Xuất hiện trong video
                          </h4>
                          <div className="space-y-2">
                            {selectedResource.usageHistory.map((history, idx) => (
                              <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer">
                                <div className="w-16 h-10 rounded-lg overflow-hidden shrink-0 relative">
                                  <img src={history.thumbnailUrl} alt={history.videoTitle} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-bold text-white truncate">{history.videoTitle}</p>
                                  <div className="flex items-center gap-1 text-white/40 mt-0.5">
                                    <Play className="w-3 h-3 fill-current" />
                                    <span className="text-xs">Bắt đầu: {history.startTime}</span>
                                  </div>
                                </div>
                                {history.link && (
                                  <a href={history.link} target="_blank" rel="noopener noreferrer" className="shrink-0">
                                    <ExternalLink className="w-4 h-4 text-white/20 hover:text-white/60 transition-colors" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-[10px] text-white/20 italic">No usage history recorded.</p>
                    )}
                  </div>
                </div>

                <div className="pt-8">
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Add a comment or command..." 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-xs focus:outline-none focus:border-neon-green/30 transition-all"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-white/20">
                      <Plus className="w-4 h-4 cursor-pointer hover:text-white" />
                      <LayoutGrid className="w-4 h-4 cursor-pointer hover:text-white" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Full Screen Overlay */}
        <AnimatePresence>
          {showFullScreen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-3xl flex items-center justify-center"
            >
              <button 
                onClick={() => setShowFullScreen(false)}
                className="absolute top-8 right-8 z-[210] w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>

              <button 
                onClick={() => navigateResource('prev')}
                className="absolute left-8 top-1/2 -translate-y-1/2 z-[210] w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all group"
              >
                <ChevronLeft className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => navigateResource('next')}
                className="absolute right-8 top-1/2 -translate-y-1/2 z-[210] w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all group"
              >
                <ChevronRight className="w-8 h-8 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="w-full h-full p-20 flex items-center justify-center" onClick={() => setShowFullScreen(false)}>
                <motion.div
                  key={selectedResource.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative max-w-full max-h-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  {selectedResource.type === 'Audio' ? (
                    <div className="w-[600px] aspect-square bg-white/5 rounded-3xl flex flex-col items-center justify-center p-12 border border-white/10">
                      <div className="w-48 h-48 rounded-2xl bg-neon-green/10 flex items-center justify-center mb-8 border border-neon-green/20">
                        <Music className="w-24 h-24 text-neon-green" />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">{selectedResource.title}</h3>
                      <p className="text-white/40 uppercase tracking-widest text-sm">{selectedResource.author}</p>
                    </div>
                  ) : (
                    <img 
                      src={selectedResource.url} 
                      alt={selectedResource.title} 
                      className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  
                  <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center w-full">
                    <h3 className="text-lg font-bold text-white mb-1">{selectedResource.title}</h3>
                    <p className="text-xs text-white/40 uppercase tracking-[0.2em]">
                      {selectedResource.resolution} • {selectedResource.format} • {selectedResource.aspectRatio}
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </motion.div>
  );
};


// --- Dashboard Component ---



// --- Main App Component ---


