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
import { DropdownFilter } from '../components/DropdownFilter';

export const ChannelVideoListView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { togglePinned, pinnedIds, draftVideos, addToDraftVideos, removeFromDraftVideos, draftAudios, isDraftPanelOpen, setIsDraftPanelOpen, triggerDownloadSingleResource, triggerDownloadMultiple } = useResources();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (location.state?.searchQuery !== undefined) {
      setSearchQuery(location.state.searchQuery);
    }
  }, [location.state]);
  const [isProjectSidebarOpen, setIsProjectSidebarOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [aspectRatioFilter, setAspectRatioFilter] = useState('');
  const [resolutionFilter, setResolutionFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [colorFilter, setColorFilter] = useState('');
  const [gridDensity, setGridDensity] = useState<'normal' | 'compact'>('normal');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const colors = ['#00f2ff', '#ff00ff', '#00ff00', '#ffaa00', '#0055ff', '#ffffff', '#ff0000', '#ffff00'];

  const channel = useMemo(() => {
    return MANAGED_CHANNELS.find(c => c.id === id) as any;
  }, [id]);

  const videoResources = useMemo(() => {
    if (!channel) return [];
    const resources: Resource[] = [];
    MOCK_BATCHES.forEach(batch => {
      if (batch.targetNames.includes(channel.name)) {
        batch.resources.forEach(res => {
          if (res.type === 'Video') resources.push(res);
        });
      }
    });
    return resources;
  }, [channel]);

  const filteredVideo = useMemo(() => {
    let filtered = [...videoResources];
    
    if (activeTab === 'Used') filtered = filtered.filter(r => r.isUsed);
    if (activeTab === 'Unused') filtered = filtered.filter(r => !r.isUsed);
    if (activeTab === 'Downloaded') filtered = filtered.filter(r => r.isDownloaded);
    if (activeTab === 'Favorites') filtered = filtered.filter(r => pinnedIds.has(r.id));

    if (searchQuery) {
      filtered = filtered.filter(r => 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.genre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.aiTags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (aspectRatioFilter) filtered = filtered.filter(r => r.aspectRatio === aspectRatioFilter);
    if (resolutionFilter) filtered = filtered.filter(r => r.resolution === resolutionFilter);
    if (formatFilter) filtered = filtered.filter(r => r.format === formatFilter);
    if (colorFilter) filtered = filtered.filter(r => r.dominantColor === colorFilter);

    return filtered;
  }, [videoResources, activeTab, searchQuery, pinnedIds, aspectRatioFilter, resolutionFilter, formatFilter, colorFilter]);

  const toggleSelect = (videoId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(videoId)) newSelected.delete(videoId);
    else newSelected.add(videoId);
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === filteredVideo.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredVideo.map(r => r.id)));
    }
  };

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
    <div className="h-screen bg-[var(--bg-canvas)] flex flex-col overflow-hidden text-[var(--text-primary)] pl-0">
      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas-deep)]">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate(`/channel/${id}`)}
            className="p-2 hover:bg-[var(--overlay-hover)] rounded-full transition-colors text-[var(--text-secondary)]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[var(--border-subtle)] shrink-0 shadow-sm">
              <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <h1 className="text-sm font-black uppercase tracking-tight text-[var(--text-primary)]">{channel.name}</h1>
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
                  activeTab === tab ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                )}
              >
                {tabLabels[tab]}
                {activeTab === tab && (
                  <motion.div 
                    layoutId="activeTabVideo"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--brand-primary)] rounded-full shadow-[var(--brand-primary-glow)]"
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
              selectionMode ? "bg-neon-green text-dark-bg shadow-neon" : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
            )}
          >
            <Check className="w-4 h-4" />
            <span>Chọn</span>
          </button>
          <div className="w-px h-4 bg-white/10 mx-1" />
          <button 
            onClick={() => setIsDraftPanelOpen(true)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors relative"
          >
            <Monitor className="w-3.5 h-3.5" />
            XEM TRƯỚC
            {draftVideos.length + draftAudios.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[var(--brand-primary)] rounded-full text-[8px] text-[var(--text-on-brand)] flex items-center justify-center animate-pulse">
                {draftVideos.length + draftAudios.length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setGridDensity(prev => prev === 'normal' ? 'compact' : 'normal')}
            className={cn(
              "p-2 rounded-lg transition-colors border border-transparent",
              gridDensity === 'compact' ? "bg-[var(--text-primary)] text-[var(--bg-canvas)] shadow-md" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            )}
            title="Toggle Grid Density"
          >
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
            placeholder="Tìm kiếm tài nguyên..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-[var(--brand-primary)] transition-all placeholder:text-[var(--text-muted)] text-[var(--text-primary)]"
          />
        </div>

        <div className="hidden lg:block h-6 w-px bg-[var(--border-subtle)]" />

        <div className="flex flex-wrap items-center gap-2">
          <DropdownFilter icon={Filter} label="Tất cả Tỷ lệ" options={['16:9 (Ngang)', '9:16 (Dọc)', '1:1 (Vuông)', '4:3 (Tiêu chuẩn)', '21:9 (Siêu rộng)']} selectedValue={aspectRatioFilter} onSelect={setAspectRatioFilter} />
          <DropdownFilter icon={Box} label="Tất cả Độ phân giải" options={['8K', '4K', '1440p (2K)', '1080p (FHD)', '720p (HD)']} selectedValue={resolutionFilter} onSelect={setResolutionFilter} />
          <DropdownFilter icon={Filter} label="Tất cả Định dạng" options={['MP4', 'MOV', 'AVI', 'MKV', 'WEBM', 'PNG', 'JPG', 'JPEG', 'SVG', 'GIF']} selectedValue={formatFilter} onSelect={setFormatFilter} />
          <div className="w-px h-4 bg-[var(--border-subtle)] mx-2" />
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-[var(--text-tertiary)] uppercase tracking-widest">Màu sắc:</span>
            <div className="flex gap-1.5">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => setColorFilter(color === colorFilter ? '' : color)}
                  className={cn(
                    "w-4 h-4 rounded-full transition-all ring-offset-[var(--bg-canvas)]",
                    colorFilter === color ? "ring-2 ring-[var(--brand-primary)] scale-110" : "hover:scale-110"
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        {selectionMode && (
          <div className="ml-auto flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-neon-green uppercase tracking-widest leading-none">{selectedIds.size} ĐÃ CHỌN</span>
            </div>
            <button 
              onClick={selectAll}
              className="text-[10px] font-black text-[var(--text-tertiary)] hover:text-[var(--text-primary)] uppercase tracking-widest transition-colors leading-none"
            >
              {selectedIds.size === filteredVideo.length ? 'BỎ CHỌN TẤT CẢ' : 'CHỌN TẤT CẢ'}
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (selectedIds.size > 0 && videoResources) {
                    const selectedResources = videoResources.filter(r => selectedIds.has(r.id));
                    triggerDownloadMultiple(selectedResources, channel?.name || 'Tất cả Video');
                  }
                }}
                className="px-4 py-1.5 bg-[var(--bg-subtle)] hover:bg-[var(--overlay-hover)] text-[var(--text-primary)] text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-[var(--border-subtle)]"
              >
                TẢI VỀ ({selectedIds.size})
              </button>
              <button className="px-4 py-1.5 bg-[var(--bg-subtle)] hover:bg-[var(--overlay-hover)] text-[var(--text-primary)] text-[10px] font-black uppercase tracking-widest rounded-lg transition-all border border-[var(--border-subtle)]">GẮN THẺ</button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Video List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4">
          <div className={cn(
            "grid gap-3",
            gridDensity === 'normal' 
              ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" 
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
          )}>
            {filteredVideo.map((res, idx) => (
              <div 
                key={res.id} 
                className={cn(
                  "group relative rounded-lg overflow-hidden aspect-video border border-[var(--border-subtle)] bg-[var(--bg-subtle)] cursor-pointer transition-all",
                  idx === 0 ? "ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--bg-canvas)]" : ""
                )}
              >
                <img 
                  src={res.url} 
                  alt={res.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Used Badge */}
                {res.isUsed && (
                  <div className="absolute top-3 left-3 px-1.5 py-1 rounded bg-[#0c321a]/60 text-[#22c55e] border border-[#22c55e]/20 text-[10px] font-black uppercase tracking-widest leading-none z-10">
                    ĐÃ DÙNG
                  </div>
                )}

                {selectionMode && (
                  <div 
                    onClick={(e) => toggleSelect(res.id, e)}
                    className={cn(
                      "absolute top-3 right-3 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all z-30 shadow-lg cursor-pointer",
                      selectedIds.has(res.id) 
                        ? "bg-neon-green border-neon-green text-dark-bg" 
                        : "bg-black/40 border-white/20 hover:border-white/40"
                    )}
                  >
                    {selectedIds.has(res.id) && <Check className="w-4 h-4 font-black" />}
                  </div>
                )}

                {/* Top Right Actions (Hover) */}
                {!selectionMode && (
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-[-10px] group-hover:translate-y-0 z-20">
                    <button 
                      className="w-8 h-8 rounded-lg bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-colors" 
                      title="Finding Similar"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Add finding similar logic here
                      }}
                    >
                      <Search className="w-4 h-4" />
                    </button>
                    <button 
                      className="w-8 h-8 rounded-lg bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-colors" 
                      title="Download"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerDownloadSingleResource(res);
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      className={cn(
                        "w-8 h-8 rounded-lg backdrop-blur-md border flex items-center justify-center transition-all",
                        draftVideos.some(v => v.id === res.id) 
                          ? "bg-[var(--brand-primary)] border-[var(--brand-primary)] text-[var(--text-on-brand)] shadow-lg shadow-[var(--brand-primary)]/20" 
                          : "bg-[var(--bg-surface-overlay)]/40 border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--overlay-hover)]"
                      )}
                      title="Thêm vào Bản nháp"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (draftVideos.some(v => v.id === res.id)) {
                          removeFromDraftVideos(res.id);
                        } else {
                          addToDraftVideos(res);
                          setIsDraftPanelOpen(true);
                        }
                      }}
                    >
                      <PlusSquare className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Play Button (Hover) */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <div className="w-14 h-14 rounded-full bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shadow-2xl scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-1" />
                  </div>
                </div>

                {/* Bottom Info (Always Visible) */}
                <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between z-10">
                  <div className={cn("flex-1 min-w-0 pr-4 transition-opacity duration-300", gridDensity === 'compact' ? "opacity-0" : "opacity-100")}>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] truncate drop-shadow-md">{res.title}</h3>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest drop-shadow-md">
                      <span>VIDEO</span>
                      <span>•</span>
                      <span>{res.aspectRatio || '16:9 (NGANG)'}</span>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0 ml-auto">
                    <div className="px-1.5 pt-1 pb-1 bg-[var(--bg-canvas-deep)]/80 rounded text-[10px] font-bold text-[var(--text-primary)]">
                      0:30
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredVideo.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-[var(--text-tertiary)]/20">
              <Video className="w-16 h-16 mb-4 opacity-10" />
              <p className="text-sm font-bold uppercase tracking-widest text-[var(--text-tertiary)]">Không tìm thấy video nào</p>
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

