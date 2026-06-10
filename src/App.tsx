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

import { SidebarContext, useSidebar, Resource, BatchTag, Batch, Combo, AUDIO_THUMBNAIL, PROJECTS_LIST, DEPARTMENTS_LIST, CHANNELS_LIST, generateResources, MOCK_COMBOS, MOCK_BATCHES, AvatarStack, ReelContextType, ReelContext, ResourceContextType, ResourceContext, useResources, ResourceProvider, useReel, SmartResourceReelModal, GlobalDraftPanel, ComboCard, ResourceCard, getResourceIcon, TargetBadge, EditNotesModal, BatchRow, ListHeader, BatchCard, CustomTooltip, Sidebar, MANAGED_CHANNELS, PROJECT_TREE, TreeItem, ProjectSidebar, ChannelDetailView, ChannelAudioListView, ChannelVideoListView, QuickDraftPanel, Layout, ThemeStyles, DropdownFilter, DetailView, cn } from './shared';

import Dashboard from './pages/Dashboard';
import ExploreView from './pages/ExploreView';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('resource_flow_theme') as 'dark' | 'light') || 'dark';
  });

  const [reelModal, setReelModal] = useState<{ isOpen: boolean; comboId: string }>({
    isOpen: false,
    comboId: ''
  });

  const openReel = (comboId: string) => {
    setReelModal({ isOpen: true, comboId });
  };

  const closeReel = () => {
    setReelModal(prev => ({ ...prev, isOpen: false }));
  };

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('resource_flow_theme', next);
      return next;
    });
  };

  return (
    <ResourceProvider>
      <ReelContext.Provider value={{ openReel }}>
        <Router>
          <Layout theme={theme} toggleTheme={toggleTheme}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/explore" element={<ExploreView />} />
              <Route path="/channel/:id" element={<ChannelDetailView />} />
              <Route path="/channel/:id/audio" element={<ChannelAudioListView />} />
              <Route path="/channel/:id/videos" element={<ChannelVideoListView />} />
              <Route path="/batch/:id" element={<DetailView />} />
            </Routes>
          </Layout>
          <SmartResourceReelModal 
            isOpen={reelModal.isOpen} 
            onClose={closeReel} 
            initialComboId={reelModal.comboId} 
          />
          <GlobalDraftPanel />
        </Router>
      </ReelContext.Provider>
    </ResourceProvider>
  );
}