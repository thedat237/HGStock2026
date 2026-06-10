import React, { useState, useMemo, useEffect, createContext, useContext, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, useLocation } from 'react-router-dom';
import Draggable from 'react-draggable';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
} from 'recharts';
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


// Utility for tailwind classes

import { SidebarContext, useSidebar, Resource, BatchTag, Batch, Combo, AUDIO_THUMBNAIL, PROJECTS_LIST, DEPARTMENTS_LIST, CHANNELS_LIST, generateResources, MOCK_COMBOS, MOCK_BATCHES, AvatarStack, ReelContextType, ReelContext, ResourceContextType, ResourceContext, useResources, ResourceProvider, useReel, SmartResourceReelModal, ComboCard, ResourceCard, getResourceIcon, TargetBadge, EditNotesModal, BatchRow, ListHeader, BatchCard, CustomTooltip, Sidebar, MANAGED_CHANNELS, PROJECT_TREE, TreeItem, ProjectSidebar, ChannelDetailView, ChannelAudioListView, ChannelVideoListView, QuickDraftPanel, Layout, ThemeStyles, DropdownFilter, DetailView, cn } from '../shared';

const Dashboard = () => {
  const [batches, setBatches] = useState<Batch[]>(MOCK_BATCHES);
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [selectedProjects, setSelectedProjects] = useState<string[]>(() => {
    const saved = localStorage.getItem('resource_flow_selected_projects');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>(() => {
    const saved = localStorage.getItem('resource_flow_selected_departments');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedChannels, setSelectedChannels] = useState<string[]>(() => {
    const saved = localStorage.getItem('resource_flow_selected_channels');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(() => {
    return localStorage.getItem('resource_flow_selected_time') || 'all';
  });

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [activeTab, setActiveTab] = useState<'active' | 'pinned' | 'archive'>('active');
  const [metricFilter, setMetricFilter] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const tableHeaderRef = React.useRef<HTMLDivElement>(null);

  const [previewResource, setPreviewResource] = useState<Resource | null>(null);
  const [previewProgress, setPreviewProgress] = useState(22);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.filterNew) {
      // Clear other filters
      setSelectedProjects([]);
      setSelectedDepartments([]);
      setSelectedChannels([]);
      setSelectedTimeRange('all');
      setMetricFilter(null);
      setActiveTab('active');
      
      // Auto scroll to the first new batch
      setTimeout(() => {
        const firstNewBatch = document.querySelector('[data-is-new="true"]');
        if (firstNewBatch) {
          firstNewBatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
      
      // Clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title)
    }
  }, [location.state]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedProjects, selectedDepartments, selectedChannels, selectedTimeRange, activeTab]);

  useEffect(() => {
    localStorage.setItem('resource_flow_selected_projects', JSON.stringify(selectedProjects));
    localStorage.setItem('resource_flow_selected_departments', JSON.stringify(selectedDepartments));
    localStorage.setItem('resource_flow_selected_channels', JSON.stringify(selectedChannels));
    localStorage.setItem('resource_flow_selected_time', selectedTimeRange);
  }, [selectedProjects, selectedDepartments, selectedChannels, selectedTimeRange]);

  const toggleSelection = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleUpdateBatch = (id: string, updates: Partial<Batch>) => {
    setBatches(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const stats = useMemo(() => {
    const now = new Date();
    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(now.getDate() + 7);

    const totalBatches = batches.length;
    const totalResources = batches.reduce((acc, b) => acc + b.total, 0);
    const totalDownloaded = batches.reduce((acc, b) => acc + b.downloaded, 0);
    const totalUsed = 5870;
    
    const totalExpiringSoon = batches.reduce((acc, b) => {
      const expiryDate = new Date(b.expiryDate);
      const isExpiringSoon = !b.isRevoked && expiryDate >= now && expiryDate <= sevenDaysFromNow;
      return isExpiringSoon ? acc + (b.total - b.used) : acc;
    }, 0);

    const totalRevoked = batches.reduce((acc, b) => {
      const isExpired = new Date(b.expiryDate) < now;
      const isRevoked = b.isRevoked || isExpired;
      return isRevoked ? acc + (b.total - b.used) : acc;
    }, 0);

    return {
      totalBatches,
      totalResources,
      totalDownloaded,
      totalUsed,
      totalExpiringSoon,
      totalRevoked
    };
  }, [batches]);

  const filteredBatches = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return batches.filter(b => {
      // Metric Filter Override
      if (metricFilter) {
        const now = new Date();
        const sevenDaysFromNow = new Date(now);
        sevenDaysFromNow.setDate(now.getDate() + 7);
        const expiryDate = new Date(b.expiryDate);

        if (metricFilter === 'expiring') {
          if (b.isRevoked || expiryDate < now || expiryDate > sevenDaysFromNow) return false;
        } else if (metricFilter === 'downloaded') {
          if (b.downloaded === 0) return false;
        } else if (metricFilter === 'used') {
          if (b.used === 0) return false;
        } else if (metricFilter === 'revoked') {
          const isExpired = expiryDate < now;
          if (!b.isRevoked && !isExpired) return false;
        }
      }

      // Basic filters
      const hasAnyFilter = selectedProjects.length > 0 || selectedDepartments.length > 0 || selectedChannels.length > 0;
      let targetMatch = true;
      if (hasAnyFilter) {
        if (b.targetType === 'Dự án') {
          targetMatch = b.targetNames.some(name => selectedProjects.includes(name));
        } else if (b.targetType === 'Phòng ban') {
          targetMatch = b.targetNames.some(name => selectedDepartments.includes(name));
        } else if (b.targetType === 'Kênh') {
          targetMatch = b.targetNames.some(name => selectedChannels.includes(name));
        }
      }
      
      let timeMatch = true;
      if (selectedTimeRange !== 'all') {
        const batchDate = new Date(b.date);
        if (selectedTimeRange === 'today') {
          timeMatch = batchDate >= today;
        } else if (selectedTimeRange === '7days') {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          timeMatch = batchDate >= sevenDaysAgo;
        } else if (selectedTimeRange === '30days') {
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          timeMatch = batchDate >= thirtyDaysAgo;
        } else if (selectedTimeRange === 'thisMonth') {
          timeMatch = batchDate.getMonth() === now.getMonth() && batchDate.getFullYear() === now.getFullYear();
        } else if (selectedTimeRange === 'thisYear') {
          timeMatch = batchDate.getFullYear() === now.getFullYear();
        }
      }

      if (!targetMatch || !timeMatch) return false;
      
      // Search Query Filter
      if (batchSearchQuery) {
        const query = batchSearchQuery.toLowerCase();
        const nameMatch = b.name.toLowerCase().includes(query);
        const notesMatch = b.notes?.toLowerCase().includes(query);
        const customTagsMatch = b.customTags?.some(tag => tag.toLowerCase().includes(query));
        const systemTagsMatch = b.tags.some(tag => tag.label.toLowerCase().includes(query));
        
        if (!nameMatch && !notesMatch && !customTagsMatch && !systemTagsMatch) return false;
      }

      // Active/Archive Logic
      if (metricFilter) return true; // Skip active/archive logic when metric filter is active

      const batchDate = new Date(b.date);
      const expiryDate = new Date(b.expiryDate);
      const ageInMonths = (now.getTime() - batchDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
      const usagePercent = (b.used / b.total) * 100;
      const isExpired = expiryDate < now;
      const isClosed = b.projectStatus === 'Closed';
      
      // Archive conditions
      const shouldBeArchivedAuto = 
        (ageInMonths > 6) ||
        (ageInMonths > 2 && (usagePercent === 0 || usagePercent > 90)) ||
        isClosed ||
        isExpired;

      // Priority logic
      let isArchived = false;
      if (b.isRevoked) {
        isArchived = true;
      } else if (b.isPinned && !isExpired) {
        isArchived = false;
      } else if (b.isArchivedManually) {
        isArchived = true;
      } else if (b.isRestored) {
        isArchived = false;
      } else if (shouldBeArchivedAuto) {
        isArchived = true;
      }

      if (activeTab === 'archive') {
        return isArchived;
      } else if (activeTab === 'pinned') {
        return b.isPinned && !isArchived;
      } else {
        return !isArchived;
      }
    }).sort((a, b) => {
      // Sort by date (newest first)
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [batches, selectedProjects, selectedDepartments, selectedChannels, selectedTimeRange, activeTab, batchSearchQuery]);

  const paginatedBatches = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredBatches.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredBatches, currentPage]);

  const groupedBatches = useMemo(() => {
    const groups: Record<string, Batch[]> = {};
    const isFiltered = selectedDepartments.length > 0 || selectedProjects.length > 0 || selectedChannels.length > 0 || selectedTimeRange !== 'all';
    
    // Determine primary grouping based on active filters
    let groupByKey: 'Dự án' | 'Phòng ban' | 'Kênh' = 'Phòng ban';
    if (selectedDepartments.length > 0) groupByKey = 'Phòng ban';
    else if (selectedProjects.length > 0) groupByKey = 'Dự án';
    else if (selectedChannels.length > 0) groupByKey = 'Kênh';

    if (!isFiltered) {
      return { groups: { 'All': paginatedBatches }, groupByKey, isFiltered };
    }

    paginatedBatches.forEach(b => {
      const key = `${b.targetType}: ${b.targetNames.join(', ')}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(b);
    });
    return { groups, groupByKey: 'Đối tượng phân phối', isFiltered };
  }, [paginatedBatches, selectedProjects, selectedDepartments, selectedChannels, selectedTimeRange]);

  const chartData = useMemo(() => {
    return filteredBatches.map(b => ({
      name: b.name,
      used: b.used,
      unused: b.total - b.used,
    }));
  }, [filteredBatches]);

  const unusedResources = useMemo(() => {
    return MOCK_BATCHES
      .flatMap(b => b.resources)
      .filter(r => !r.isUsed)
      .slice(0, 8);
  }, []);

  const SummaryMetric = ({
    label,
    value,
    percentage,
    isActive,
    onClick,
    variant = 'default'
  }: {
    label: string;
    value: string | number;
    percentage?: number;
    isActive: boolean;
    onClick: () => void;
    variant?: 'default' | 'expiring' | 'downloaded' | 'used' | 'revoked';
  }) => {
    const valueColor = {
      default:    'text-[var(--text-secondary)]',
      expiring:   'text-[#f98723]',
      downloaded: 'text-[#0f80de]',
      used:       'text-[#2fb25e]',
      revoked:    'text-[#e62a2a]',
    }[variant];

    return (
      <button
        onClick={onClick}
        className={cn(
          "bg-[var(--bg-surface)] border rounded-xl shadow-[0px_0px_10px_0px_rgba(0,0,0,0.05)] p-4 flex flex-col gap-2 text-left transition-all duration-200 hover:border-[var(--brand-primary)]",
          isActive ? "border-[var(--brand-primary)]" : "border-[var(--border-default)]"
        )}
      >
        <span className="text-sm font-medium text-[var(--text-tertiary)] uppercase leading-5">{label}</span>
        <div className="flex items-baseline gap-1.5">
          <span className={cn("text-[18px] font-bold leading-6 tracking-[-0.04px]", valueColor)}>
            {value.toLocaleString()}
          </span>
          {percentage !== undefined && (
            <span className={cn("text-[18px] font-bold leading-6 tracking-[-0.04px]", valueColor)}>
              ({percentage}%)
            </span>
          )}
        </div>
      </button>
    );
  };

  const MultiSelect = ({ 
    label, 
    options, 
    selected, 
    onToggle, 
    id, 
    icon: Icon 
  }: { 
    label: string, 
    options: string[], 
    selected: string[], 
    onToggle: (val: string) => void, 
    id: string,
    icon: any
  }) => {
    const [localSearch, setLocalSearch] = useState('');
    const filteredOptions = options.filter(opt => opt.toLowerCase().includes(localSearch.toLowerCase()));

    return (
      <div className="relative">
        <button
          onClick={() => {
            setOpenDropdown(openDropdown === id ? null : id);
            setLocalSearch('');
          }}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-input)] border rounded-lg transition-all shrink-0",
            selected.length > 0
              ? "border-[var(--brand-primary)] text-[var(--brand-primary)]"
              : "border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
          )}
        >
          <Icon className="w-4 h-4" />
          <span className="text-sm font-medium whitespace-nowrap">
            {selected.length === 0 ? `Tất cả ${label}` : `${selected.length} ${label}`}
          </span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", openDropdown === id && "rotate-180")} />
        </button>

        <AnimatePresence>
          {openDropdown === id && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute left-0 top-full mt-2 w-56 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="p-3 border-b border-[var(--border-subtle)]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                    <input 
                      type="text" 
                      placeholder={`Tìm ${label.toLowerCase()}...`}
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      className="w-full bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-xl py-2 pl-9 pr-4 text-[11px] text-[var(--text-primary)] focus:outline-none focus:neon-border"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="p-2 max-h-64 overflow-y-auto custom-scrollbar">
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => onToggle(opt)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[var(--overlay-hover)] transition-colors text-left group"
                      >
                        <span className={cn(
                          "text-xs font-bold transition-colors",
                          selected.includes(opt) ? "text-[var(--brand-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                        )}>{opt}</span>
                        {selected.includes(opt) && <Check className="w-3.5 h-3.5 text-[var(--brand-primary)]" />}
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-widest">
                      Không tìm thấy
                    </div>
                  )}
                </div>
                {selected.length > 0 && (
                  <button 
                    onClick={() => {
                      options.forEach(opt => {
                        if (selected.includes(opt)) onToggle(opt);
                      });
                    }}
                    className="w-full p-3 text-[10px] font-black text-[var(--text-tertiary)] hover:text-[var(--text-primary)] uppercase tracking-widest border-t border-[var(--border-subtle)] transition-colors"
                  >
                    Xóa lựa chọn
                  </button>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const TimeFilter = () => {
    const options = [
      { id: 'all', label: 'Tất cả thời gian' },
      { id: 'today', label: 'Hôm nay' },
      { id: '7days', label: '7 ngày qua' },
      { id: '30days', label: '30 ngày qua' },
      { id: 'thisMonth', label: 'Tháng này' },
      { id: 'thisYear', label: 'Năm nay' },
    ];

    const selectedLabel = options.find(o => o.id === selectedTimeRange)?.label || 'Tất cả thời gian';

    return (
      <div className="relative">
        <button
          onClick={() => setOpenDropdown(openDropdown === 'time' ? null : 'time')}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-input)] border rounded-lg transition-all shrink-0",
            selectedTimeRange !== 'all'
              ? "border-[var(--brand-primary)] text-[var(--brand-primary)]"
              : "border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
          )}
        >
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium whitespace-nowrap">{selectedLabel}</span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", openDropdown === 'time' && "rotate-180")} />
        </button>

        <AnimatePresence>
          {openDropdown === 'time' && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute left-0 top-full mt-2 w-48 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-2xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="p-2">
                  {options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSelectedTimeRange(opt.id);
                        setOpenDropdown(null);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-bold transition-colors",
                        selectedTimeRange === opt.id 
                          ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]" 
                          : "text-[var(--text-secondary)] hover:bg-[var(--overlay-hover)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <span>{opt.label}</span>
                      {selectedTimeRange === opt.id && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (tableHeaderRef.current) {
      tableHeaderRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const totalPages = Math.ceil(filteredBatches.length / ITEMS_PER_PAGE);

  return (
    <>
    <div className="min-h-screen px-[280px] py-8 lg:py-12 space-y-12">
      {/* Header */}
      <header className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" />
          <span className="text-sm font-medium text-[var(--text-primary)] uppercase leading-5">
            Danh sách đợt phân phối
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-5 w-full">
          <SummaryMetric 
            label="Tổng tài nguyên nhận"
            value={stats.totalResources}
            isActive={metricFilter === null}
            onClick={() => {
              setMetricFilter(null);
              tableHeaderRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <SummaryMetric 
            label="Sắp hết hạn"
            value={stats.totalExpiringSoon}
            variant="expiring"
            isActive={metricFilter === 'expiring'}
            onClick={() => {
              setMetricFilter('expiring');
              tableHeaderRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <SummaryMetric 
            label="Đã tải"
            value={stats.totalDownloaded}
            variant="downloaded"
            isActive={metricFilter === 'downloaded'}
            onClick={() => {
              setMetricFilter('downloaded');
              tableHeaderRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <SummaryMetric 
            label="Đã sử dụng"
            value={stats.totalUsed}
            variant="used"
            percentage={stats.totalResources > 0 ? Math.round((stats.totalUsed / stats.totalResources) * 100) : 0}
            isActive={metricFilter === 'used'}
            onClick={() => {
              setMetricFilter('used');
              tableHeaderRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <SummaryMetric 
            label="Đã thu hồi"
            value={stats.totalRevoked}
            variant="revoked"
            isActive={metricFilter === 'revoked'}
            onClick={() => {
              setMetricFilter('revoked');
              tableHeaderRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>
      </header>

      {/* Explore Unused Resources */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[var(--section-icon-bg)] border border-[var(--section-icon-border)] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[var(--brand-primary)]" />
          </div>
          <h2 className="text-xl font-semibold uppercase text-[var(--text-primary)] tracking-tight">
            Khám phá ngay với tài nguyên chưa được sử dụng
          </h2>
        </div>

        <div className="flex overflow-x-auto pb-2 gap-5 no-scrollbar">
          {unusedResources.map((resource, i) => {
            const mins = String(Math.floor((i * 7 + 13) % 60)).padStart(2, '0');
            const secs = String(((i * 17 + 8) % 60)).padStart(2, '0');
            return (
              <div key={resource.id} onClick={() => { setPreviewResource(resource); setPreviewProgress(22); }} className="flex flex-col gap-2 shrink-0 w-[256px] cursor-pointer group">
                <div className="relative h-[144px] rounded-lg overflow-hidden">
                  <img
                    src={resource.type === 'Audio' ? AUDIO_THUMBNAIL : resource.url}
                    alt={resource.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[rgba(0,0,0,0.2)] group-hover:bg-[rgba(0,0,0,0.4)] transition-colors" />
                  {resource.type !== 'Audio' && (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-10 h-10 text-white fill-white drop-shadow-lg" />
                      </div>
                      <div className="absolute bottom-2 right-2 bg-[rgba(9,8,8,0.4)] rounded h-6 flex items-center px-1">
                        <span className="text-[14px] font-medium leading-4 text-[#f7f6f6]">{`${mins}:${secs}`}</span>
                      </div>
                    </>
                  )}
                  <div className="absolute top-2 right-2 bg-[rgba(9,8,8,0.4)] rounded-lg w-7 h-7 flex items-center justify-center">
                    <Pin className="w-3.5 h-3.5 text-[#f7f6f6]" />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{resource.title}</p>
                  <p className="text-sm font-medium text-[var(--text-tertiary)]">{resource.genre || resource.mood || '—'}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Simplified Filter Bar */}
      <section className="flex items-center gap-4 relative z-20">
        {/* Reset filter */}
        <button
          onClick={() => {
            setSelectedProjects([]);
            setSelectedDepartments([]);
            setSelectedChannels([]);
            setSelectedTimeRange('all');
          }}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-input)] border rounded-lg transition-all shrink-0",
            (selectedProjects.length > 0 || selectedDepartments.length > 0 || selectedChannels.length > 0 || selectedTimeRange !== 'all')
              ? "border-[var(--brand-primary)] text-[var(--brand-primary)] cursor-pointer hover:bg-red-50 hover:border-red-400 hover:text-red-500"
              : "border-[var(--border-default)] text-[var(--text-secondary)] cursor-default"
          )}
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Tất cả</span>
        </button>

        {/* Search */}
        <div className="relative flex-1 flex items-center gap-1 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg px-3 py-1 focus-within:border-[var(--brand-primary)] transition-all">
          <Search className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, ghi chú hoặc tag..."
            value={batchSearchQuery}
            onChange={(e) => setBatchSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none py-0.5"
          />
          {batchSearchQuery && (
            <button onClick={() => setBatchSearchQuery('')} className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <MultiSelect
          id="project"
          label="Dự án"
          options={PROJECTS_LIST}
          selected={selectedProjects}
          onToggle={(val) => toggleSelection(selectedProjects, setSelectedProjects, val)}
          icon={Archive}
        />

        <MultiSelect
          id="department"
          label="Phòng ban"
          options={DEPARTMENTS_LIST}
          selected={selectedDepartments}
          onToggle={(val) => toggleSelection(selectedDepartments, setSelectedDepartments, val)}
          icon={Users}
        />

        <MultiSelect
          id="channel"
          label="Kênh"
          options={CHANNELS_LIST}
          selected={selectedChannels}
          onToggle={(val) => toggleSelection(selectedChannels, setSelectedChannels, val)}
          icon={Monitor}
        />

        <TimeFilter />
      </section>

      {/* 2. Distribution Cards Grouped */}
      <section className="space-y-12" ref={tableHeaderRef}>
        <div className="flex items-center justify-between border-b border-[var(--border-default)] h-12">
          {/* Left: title */}
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-[var(--text-secondary)]" />
            <h2 className="text-xl font-semibold uppercase text-[var(--text-primary)] tracking-tight">
              Các đợt phân phối
            </h2>
          </div>

          {/* Right: tabs */}
          <div className="flex items-center h-full">
            {!metricFilter && (
              <>
                {([
                  { key: 'active', label: 'ĐANG HOẠT ĐỘNG' },
                  { key: 'pinned',  label: 'GHIM' },
                  { key: 'archive', label: 'LƯU TRỮ' },
                ] as const).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "h-full px-3 text-sm transition-all border-b-2",
                      activeTab === tab.key
                        ? "border-[var(--brand-primary)] text-[var(--brand-primary)] font-semibold"
                        : "border-transparent text-[var(--text-tertiary)] font-medium hover:text-[var(--text-secondary)]"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </>
            )}

            {/* Metric filter badge — shown inside right side when metricFilter active */}
            {metricFilter && (
              <div className="flex items-center gap-2 ml-2">
                <div className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold",
                  metricFilter === 'expiring' ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-500" :
                  metricFilter === 'downloaded' ? "bg-blue-500/10 border-blue-500/30 text-blue-500" :
                  metricFilter === 'used' ? "bg-[var(--brand-primary)]/10 border-[var(--brand-primary)]/30 text-[var(--brand-primary)]" :
                  metricFilter === 'revoked' ? "bg-red-500/10 border-red-500/30 text-red-500" :
                  "bg-[var(--bg-subtle)] border-[var(--border-default)] text-[var(--text-secondary)]"
                )}>
                  <span className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    metricFilter === 'expiring' ? "bg-yellow-500" :
                    metricFilter === 'downloaded' ? "bg-blue-500" :
                    metricFilter === 'used' ? "bg-[var(--brand-primary)]" :
                    metricFilter === 'revoked' ? "bg-red-500" : "bg-[var(--text-secondary)]"
                  )} />
                  {metricFilter === 'expiring' ? 'Sắp hết hạn' :
                   metricFilter === 'downloaded' ? 'Đã tải' :
                   metricFilter === 'used' ? 'Đã sử dụng' :
                   metricFilter === 'revoked' ? 'Đã thu hồi' : 'Tất cả'}
                </div>
                <button
                  onClick={() => setMetricFilter(null)}
                  className="p-1 hover:bg-[var(--overlay-hover)] rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {Object.keys(groupedBatches.groups).length > 0 ? (
          <div className="space-y-12">
            {viewMode === 'list' && <ListHeader metricFilter={metricFilter} />}
            {Object.entries(groupedBatches.groups).map(([groupName, batches]) => (
              <div key={groupName} className="space-y-4">
                {groupedBatches.isFiltered && (
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-white/5" />
                    <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] whitespace-nowrap">
                      Đối tượng phân phối: <span className="text-neon-green">{groupName}</span>
                    </h3>
                    <div className="h-px flex-1 bg-white/5" />
                  </div>
                )}
                
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                      {(batches as Batch[]).map((batch) => (
                        <BatchCard 
                          key={batch.id} 
                          batch={batch} 
                          onUpdate={handleUpdateBatch} 
                          activeFilters={[...selectedProjects, ...selectedDepartments, ...selectedChannels]}
                          metricFilter={metricFilter}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <AnimatePresence mode="popLayout">
                      {(batches as Batch[]).map((batch) => (
                        <BatchRow 
                          key={batch.id} 
                          batch={batch} 
                          onUpdate={handleUpdateBatch} 
                          activeFilters={[...selectedProjects, ...selectedDepartments, ...selectedChannels]}
                          metricFilter={metricFilter}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            ))}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 pt-8 border-t border-white/5">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={cn(
                        "w-8 h-8 rounded-lg text-xs font-bold transition-all",
                        currentPage === page 
                          ? "bg-neon-green text-black shadow-neon" 
                          : "bg-white/5 text-white/40 hover:text-white hover:bg-white/10"
                      )}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 glass-card border-dashed border-white/10">
            <TrendingUp className="w-12 h-12 text-white/10 mb-4" />
            <p className="text-white/40 font-medium">Không tìm thấy đợt phân phối nào phù hợp.</p>
          </div>
        )}
      </section>

      {/* 3. Stacked Bar Chart */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-[0px_0px_10px_0px_rgba(0,0,0,0.05)] px-6 py-3">
        <div className="flex items-center justify-between h-12">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--text-secondary)]" />
            <h2 className="text-xl font-semibold uppercase text-[var(--text-primary)] tracking-tight">Phân tích chuyển đổi</h2>
          </div>
          <div className="flex gap-4 text-xs font-medium text-[var(--text-tertiary)]">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" />
              <span>Đã dùng</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[var(--bg-subtle)]" />
              <span>Chưa dùng</span>
            </div>
          </div>
        </div>

        <div className="h-[320px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
              barGap={0}
            >
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border-default)" vertical={false} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontWeight: 500 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontWeight: 500 }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
              <Bar
                dataKey="used"
                stackId="a"
                fill="var(--brand-primary)"
                radius={[0, 0, 8, 8]}
                barSize={40}
                onClick={(data) => {
                  const batch = filteredBatches.find(b => b.name === data.name);
                  if (batch) navigate(`/batch/${batch.id}`);
                }}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              />
              <Bar
                dataKey="unused"
                stackId="a"
                fill="var(--bg-subtle)"
                radius={[8, 8, 0, 0]}
                barSize={40}
                onClick={(data) => {
                  const batch = filteredBatches.find(b => b.name === data.name);
                  if (batch) navigate(`/batch/${batch.id}`);
                }}
                className="cursor-pointer hover:opacity-80 transition-opacity"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-12 pb-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-white/20">
        <p>© 2026 HỆ THỐNG LUỒNG TÀI NGUYÊN</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-neon-green transition-colors">Tài liệu</a>
          <a href="#" className="hover:text-neon-green transition-colors">Trạng thái API</a>
          <a href="#" className="hover:text-neon-green transition-colors">Hỗ trợ</a>
        </div>
      </footer>
    </div>

    {/* Resource Preview Modal */}
    <AnimatePresence>
      {previewResource && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setPreviewResource(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setPreviewResource(null)}
            className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors z-10"
          >
            <X className="w-7 h-7" />
          </button>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative flex items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Main media card */}
            <div className="relative w-[920px] h-[520px] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src={previewResource.type === 'Audio' ? AUDIO_THUMBNAIL : previewResource.url}
                alt={previewResource.title}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Mood/Genre badge top-left */}
              {(previewResource.genre || previewResource.mood) && (
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md rounded-full px-3 py-1.5">
                  <div className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-widest">
                    CẢM XÚC PHÙ HỢP: {previewResource.genre || previewResource.mood}
                  </span>
                </div>
              )}

              {/* Bottom overlay */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />

              {/* AI Tags bottom-left */}
              <div className="absolute bottom-10 left-4 flex items-center gap-2 flex-wrap">
                {(previewResource.aiTags || ['cyberpunk', 'neon', 'night']).slice(0, 4).map(tag => (
                  <span key={tag} className="text-[11px] font-bold text-white/80 uppercase tracking-wider border border-white/20 rounded px-2 py-0.5">
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Progress bar bottom */}
              <div className="absolute bottom-0 inset-x-0 px-4 pb-3">
                <div className="flex items-center justify-between text-[10px] text-white/50 mb-1.5">
                  <span>0:{String(previewProgress).padStart(2, '0')}</span>
                  <span>0:30</span>
                </div>
                <div className="w-full h-1 bg-white/20 rounded-full">
                  <div
                    className="h-full bg-[var(--brand-primary)] rounded-full transition-all"
                    style={{ width: `${(previewProgress / 30) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Action buttons right side */}
            <div className="flex flex-col items-center gap-3">
              {[
                { icon: <Layers className="w-5 h-5" />, label: 'Tài nguyên', action: () => navigate(`/batch/${previewResource.batchId}`) },
                { icon: <Pin className="w-5 h-5" />, label: 'Ghim', action: () => {} },
                { icon: <Download className="w-5 h-5" />, label: 'Tải về', action: () => {} },
                { icon: <Play className="w-5 h-5 fill-white" />, label: 'Phát', action: () => {} },
              ].map(({ icon, label, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex flex-col items-center gap-1 group"
                >
                  <div className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-all">
                    {icon}
                  </div>
                  <span className="text-[10px] text-white/50 group-hover:text-white/80 transition-colors font-medium">{label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
};

export default Dashboard;