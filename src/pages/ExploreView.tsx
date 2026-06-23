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
  ArrowRight,
  ArrowDown,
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

import { SidebarContext, useSidebar, Resource, BatchTag, Batch, Combo, AUDIO_THUMBNAIL, PROJECTS_LIST, DEPARTMENTS_LIST, CHANNELS_LIST, generateResources, MOCK_COMBOS, MOCK_BATCHES, AvatarStack, ReelContextType, ReelContext, ResourceContextType, ResourceContext, useResources, ResourceProvider, useReel, SmartResourceReelModal, ComboCard, VerticalReelCard, ResourceCard, getResourceIcon, TargetBadge, EditNotesModal, BatchRow, ListHeader, BatchCard, CustomTooltip, Sidebar, MANAGED_CHANNELS, PROJECT_TREE, TreeItem, ProjectSidebar, ChannelDetailView, ChannelAudioListView, ChannelVideoListView, QuickDraftPanel, Layout, ThemeStyles, DropdownFilter, DetailView, cn } from '../shared';

const ExploreView = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState('TẤT CẢ');
  const [selectedSidebarChannelId, setSelectedSidebarChannelId] = useState<string | null>(null);

  const tabs = ['TẤT CẢ', 'NHẠC', 'VIDEO', 'PODCAST', 'MIX'];

  const [showRightSidebar, setShowRightSidebar] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      const suggestionsSection = document.getElementById('suggestions-section');
      if (suggestionsSection) {
        const rect = suggestionsSection.getBoundingClientRect();
        // Only show if the top of the suggestions section is visible in the upper part of the viewport
        const isVisible = rect.top < window.innerHeight * 0.4;
        setShowRightSidebar(isVisible);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const allResources = useMemo(() => {
    const resources: (Resource & { batchName: string; batchId: string })[] = [];
    MOCK_BATCHES.forEach(batch => {
      batch.resources.forEach(res => {
        resources.push({ ...res, batchName: batch.name, batchId: batch.id });
      });
    });
    return resources;
  }, []);

  const getSmartCombos = (channelId: string) => {
    const channel = MANAGED_CHANNELS.find(c => c.id === channelId);
    if (!channel) return [];

    const videos = allResources.filter(r => r.type === 'Video');
    const audios = allResources.filter(r => r.type === 'Audio');
    
    const combos: Combo[] = [];
    const channelIndex = MANAGED_CHANNELS.findIndex(c => c.id === channelId);
    
    for (let i = 0; i < 4; i++) {
      const videoIdx = (channelIndex * 4 + i) % videos.length;
      const video = videos[videoIdx];
      
      const audio = audios.find((a, idx) => {
        const bpm = parseInt(a.bpm || '0');
        const isMatch = channel?.preferredBpm === 'high' ? bpm > 120 : 
                        channel?.preferredBpm === 'low' ? bpm < 100 : 
                        bpm >= 100 && bpm <= 120;
        return isMatch && idx >= channelIndex * 2;
      }) || audios[(channelIndex + i) % audios.length];

      if (video && audio) {
        combos.push({
          id: `combo-${channelId}-${i}`,
          visual: {
            url: video.url,
            batch: video.batchName
          },
          audio: {
            name: audio.title,
            tag: `${audio.bpm} BPM`
          },
          resources: [video, audio]
        });
      }
    }
    return combos;
  };

  const allRecommendations = useMemo(() => {
    if (selectedSidebarChannelId) {
      const channel = MANAGED_CHANNELS.find(c => c.id === selectedSidebarChannelId);
      if (!channel) return [];
      return getSmartCombos(channel.id).map(combo => ({ combo, channel }));
    }

    const items: { combo: Combo; channel: typeof MANAGED_CHANNELS[0] }[] = [];
    MANAGED_CHANNELS.forEach(channel => {
      const combos = getSmartCombos(channel.id);
      combos.forEach(combo => {
        items.push({ combo, channel });
      });
    });
    // Shuffle a bit for variety if intended, but let's just keep them grouped for now or interleave them
    const interleaved: typeof items = [];
    const maxLen = 4;
    for (let i = 0; i < maxLen; i++) {
      MANAGED_CHANNELS.forEach((c) => {
        const combos = getSmartCombos(c.id);
        if (combos[i]) {
          interleaved.push({ combo: combos[i], channel: c });
        }
      });
    }
    return interleaved;
  }, [allResources, selectedSidebarChannelId]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const scrollToContent = () => {
    const suggestionsSection = document.getElementById('suggestions-section');
    if (suggestionsSection) {
      suggestionsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] overflow-x-hidden">
      {/* Video Background Section */}
      <div className="explore-video-bg-wrapper fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[var(--bg-canvas)]">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="explore-hero-video absolute inset-0 w-full h-full object-cover scale-100 opacity-90"
        >
          <source src="https://www.pexels.com/vi-vn/download/video/37069974/" type="video/mp4" />
        </video>
        {/* Gradient Overlays for Contrast */}
        <div className="explore-hero-dim-overlay absolute inset-0 backdrop-blur-[2px] bg-black/20 dark:bg-black/5" />
        <div className="explore-hero-fullgrad absolute inset-0 bg-gradient-to-b from-transparent via-[var(--bg-canvas)]/0 via-[var(--bg-canvas)]/30 to-[var(--bg-canvas)]" />
      </div>

      <div className="relative z-10">
        {/* --- HERO SECTION --- */}
        <section className="explore-hero-section relative h-screen flex flex-col items-center justify-start pt-[12vh] px-4 overflow-hidden">
          {/* Bottom Gradient Fade */}
          <div className="explore-hero-bottom-gradient absolute inset-x-0 bottom-0 h-[441px] bg-gradient-to-t from-white from-[15%] to-[rgba(184,240,233,0)] dark:from-[var(--bg-canvas)] dark:from-[15%] dark:to-transparent z-0 pointer-events-none" />
          
          <div className="max-w-4xl w-full text-center space-y-8 mb-48 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-4"
            >
              <h1 className="text-[80px] leading-[110px] font-bold font-['Playfair_Display'] flex gap-[14px] items-center justify-center whitespace-nowrap">
                <span className="explore-hero-main">Khám phá</span>
                <span className="explore-hero-main italic">và</span>
                <span className="explore-hero-main">Sáng tạo</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="pt-4"
            >
              <button
                onClick={scrollToContent}
                className="group relative py-[6px] pl-[20px] pr-[6px] rounded-full bg-white text-[#111111] font-medium text-[16px] leading-[24px] hover:scale-105 transition-all shadow-[0px_4px_20px_0px_rgba(0,0,0,0.15)] flex items-center justify-center gap-[12px] mx-auto whitespace-nowrap"
              >
                <span>Khám phá ngay</span>
                <div className="flex items-center justify-center w-[28px] h-[28px] shrink-0 rounded-full bg-[#111111] text-white">
                  <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                </div>
              </button>
            </motion.div>
          </div>

          {/* Managed Channels Bar in Hero */}
          <div className="w-full max-w-7xl mx-auto px-4 mt-8">
            <div className="flex flex-col gap-6">
              <div className="relative group/carousel">
                <div 
                   ref={scrollRef}
                   className="flex items-center justify-center gap-10 overflow-x-auto pb-4 no-scrollbar scroll-smooth"
                >
                  {MANAGED_CHANNELS.map((channel) => (
                    <motion.button
                      key={channel.id}
                      whileHover={{ y: -8, scale: 1.02 }}
                      onClick={() => navigate(`/channel/${channel.id}`)}
                      className="relative shrink-0 flex flex-col items-center gap-[16px] group/item py-4"
                    >
                      <div className="explore-channel-avatar relative w-36 h-36 rounded-full overflow-hidden border-4 border-white/5 group-hover/item:border-[var(--brand-primary)]/30 transition-all duration-500 shadow-2xl">
                        <div className="absolute inset-[-6.94%] transition-transform duration-700 group-hover/item:scale-105">
                          <img src={channel.logo} alt={channel.name} className="block w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-[4px] text-center">
                        <h3 className="text-[20px] font-bold font-sans text-[var(--text-primary)] tracking-[-0.08px] leading-[28px]">
                          {channel.name}
                        </h3>
                        <span className="text-[16px] font-bold font-sans text-[var(--text-tertiary)] leading-[24px]">
                          {channel.subscribers} người đăng ký
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- SUGGESTIONS SECTION (Grid view) --- */}
        <section id="suggestions-section" className="relative px-[280px] pb-[80px] pt-[48px] bg-[var(--bg-canvas)] w-full">
          <div className="mb-10">
            <h2 className="text-[52px] font-bold font-serif leading-[60px] tracking-tight">
              <span className="block text-[var(--text-primary)]">Gợi ý dành riêng</span>
              <span className="block italic font-normal text-[#abaab8]">cho hôm nay</span>
            </h2>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-10 border-b border-[var(--border-default)] mb-8">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "text-[13px] font-bold transition-all relative py-4 tracking-[1.5px] whitespace-nowrap",
                  activeTab === tab ? "text-[var(--text-primary)]" : "text-[#abaab8] hover:text-[var(--text-secondary)]"
                )}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--text-primary)]"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-8 pb-20">
            {allRecommendations.map((item, idx) => (
              <motion.div
                key={`${item.combo.id}-${idx}`}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                onClick={() => {}}
                className="bg-[var(--bg-surface-raised)] border border-[var(--border-default)] rounded-[16px] shadow-[0px_0px_10px_0px_rgba(0,0,0,0.05)] overflow-hidden cursor-pointer group flex flex-col h-[280px]"
              >
                {/* Thumbnail */}
                <div className="relative h-[180px] shrink-0 overflow-hidden rounded-t-[16px] bg-[var(--bg-surface)]">
                  <img
                    src={item.combo.visual.url}
                    alt={item.combo.title || item.combo.audio.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* Content */}
                <div className="flex flex-col gap-1.5 p-4 flex-1 justify-center">
                  <p className="font-bold text-[16px] text-[var(--text-primary)] leading-snug truncate">
                    {item.combo.title || item.combo.audio.name}
                  </p>
                  <p className="text-[13px] text-[#abaab8] font-normal truncate">
                    {item.channel.name}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* --- FLOATING RIGHT SIDEBAR --- */}
        <AnimatePresence>
          {showRightSidebar && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="fixed right-4 top-1/2 -translate-y-1/2 z-[100] flex flex-col items-center gap-8"
            >
              <div className="flex flex-col items-center gap-4">
                {MANAGED_CHANNELS.map((channel) => (
                  <motion.button
                    key={channel.id}
                    whileHover={{ scale: 1.15, x: -4 }}
                    onClick={() => {
                      if (selectedSidebarChannelId === channel.id) {
                        setSelectedSidebarChannelId(null);
                      } else {
                        setSelectedSidebarChannelId(channel.id);
                      }
                    }}
                    className="relative group p-0.5"
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full overflow-hidden ring-2 transition-all shadow-lg",
                      selectedSidebarChannelId === channel.id
                        ? "ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--bg-canvas)] scale-110"
                        : "ring-[var(--border-default)] hover:ring-[var(--border-strong)]"
                    )}>
                      <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" />
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Bottom Icon - TV style from screenshot */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all shadow-xl mt-10"
              >
                <div className="relative">
                   <div className="w-8 h-6 border-2 border-current rounded-md flex items-center justify-center relative overflow-hidden">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white/20 rounded-full" />
                      <Plus className="w-3 h-3 text-white absolute bottom-0.5 right-0.5" strokeWidth={3} />
                   </div>
                   <div className="flex justify-center gap-2 mt-0.5">
                      <div className="w-1 h-1 bg-current rounded-full" />
                      <div className="w-1 h-1 bg-current rounded-full" />
                   </div>
                </div>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ExploreView;