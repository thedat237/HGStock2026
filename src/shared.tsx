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
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Context ---
export const SidebarContext = createContext<{ isCollapsed: boolean; setIsCollapsed: (val: boolean) => void }>({
  isCollapsed: false,
  setIsCollapsed: () => {},
});

export const useSidebar = () => useContext(SidebarContext);

// --- Types ---
export interface Resource {
  id: string;
  url: string;
  title: string;
  author: string;
  type: 'Video' | 'Image' | 'Audio' | 'Effect';
  timestamp: string;
  isUsed: boolean;
  isPinned: boolean;
  isDownloaded?: boolean;
  isRevoked?: boolean;
  batchId?: string;
  batchName?: string;
  aspectRatio?: '16:9 (Ngang)' | '9:16 (Dọc)' | '1:1 (Vuông)' | '4:3 (Tiêu chuẩn)' | '21:9 (Siêu rộng)';
  resolution?: '8K' | '4K' | '1440p (2K)' | '1080p (FHD)' | '720p (HD)';
  format?: 'MP4' | 'MOV' | 'AVI' | 'MKV' | 'WEBM' | 'PNG' | 'JPG' | 'JPEG' | 'SVG' | 'GIF' | 'WAV' | 'MP3' | 'FLAC';
  dominantColor?: string;
  aiTags?: string[];
  genre?: 'Điện ảnh' | 'Lofi' | 'Doanh nghiệp' | 'Điện tử' | 'Pop' | 'Rock' | 'Hip Hop' | 'Jazz' | 'Cổ điển' | 'Không gian' | 'Acoustic' | 'Dân gian' | 'R&B' | 'Synthwave';
  mood?: 'Sôi động' | 'Thư giãn' | 'Buồn' | 'Hùng tráng' | 'Hồi hộp' | 'Vui vẻ' | 'Lãng mạn' | 'Kịch tính' | 'Truyền cảm hứng' | 'Tối tăm' | 'Hài hước' | 'Thả lỏng' | 'Năng lượng' | 'Bí ẩn';
  bpm?: 'Rất chậm (< 60)' | 'Chậm (60-90)' | 'Vừa (90-120)' | 'Nhanh (120-150)' | 'Rất nhanh (> 150)';
  vocal?: 'Có lời (Nam)' | 'Có lời (Nữ)' | 'Có lời (Hợp xướng)' | 'Không lời' | 'Chỉ có bè';
  usageHistory?: {
    channel: string;
    videoTitle: string;
    startTime: string;
    thumbnailUrl: string;
    link?: string;
  }[];
}

export interface BatchTag {
  label: string;
  count: number;
  type: string;
}

export interface Batch {
  id: string;
  name: string;
  targetType: 'Dự án' | 'Phòng ban' | 'Kênh';
  targetNames: string[];
  total: number;
  used: number;
  downloaded: number;
  date: string;
  expiryDate: string;
  images: string[];
  resources: Resource[];
  summary: string;
  tags: BatchTag[];
  isNew?: boolean;
  isPinned?: boolean;
  isRestored?: boolean;
  isArchivedManually?: boolean;
  isRevoked?: boolean;
  projectStatus?: 'Active' | 'Closed';
  primaryType?: 'Visual' | 'Audio';
  notes?: string;
  customTags?: string[];
}

export interface Combo {
  id: string;
  visual: {
    url: string;
    batch: string;
  };
  audio: {
    name: string;
    tag?: string;
  };
  title?: string;
  tags?: string[];
  resources?: Resource[];
}

// --- Constants ---
export const AUDIO_THUMBNAIL = 'https://storage.googleapis.com/static.antigravity.ai/placeholder/hg_media_audio_thumb.png';

// --- Mock Data ---
export const PROJECTS_LIST = ['Alpha', 'Beta', 'X-Project'];
export const DEPARTMENTS_LIST = ['Marketing', 'Creative', 'Design'];
export const CHANNELS_LIST = ['Facebook', 'TikTok', 'YouTube', 'Instagram', 'X (Twitter)'];

export const generateResources = (count: number, seed: string, batchId?: string, batchName?: string): Resource[] => {
  const types: ('Video' | 'Audio' | 'Effect' | 'Image')[] = ['Video', 'Video', 'Video', 'Image', 'Audio', 'Effect'];
  const aspectRatios: ('16:9 (Ngang)' | '9:16 (Dọc)' | '1:1 (Vuông)' | '4:3 (Tiêu chuẩn)' | '21:9 (Siêu rộng)')[] = ['16:9 (Ngang)', '9:16 (Dọc)', '1:1 (Vuông)', '4:3 (Tiêu chuẩn)', '21:9 (Siêu rộng)'];
  const resolutions: ('8K' | '4K' | '1440p (2K)' | '1080p (FHD)' | '720p (HD)')[] = ['8K', '4K', '1440p (2K)', '1080p (FHD)', '720p (HD)'];
  const formats: ('MP4' | 'MOV' | 'AVI' | 'MKV' | 'WEBM' | 'PNG' | 'JPG' | 'JPEG' | 'SVG' | 'GIF' | 'WAV' | 'MP3' | 'FLAC')[] = ['MP4', 'MOV', 'AVI', 'MKV', 'WEBM', 'PNG', 'JPG', 'JPEG', 'SVG', 'GIF', 'WAV', 'MP3', 'FLAC'];
  const colors = ['#00f2ff', '#ff00ff', '#00ff00', '#ffaa00', '#0055ff', '#ffffff', '#ff0000', '#ffff00'];
  const tags = ['city', 'neon', 'night', 'cyberpunk', 'car', 'speed', 'futuristic', 'character', 'portrait', 'market', 'crowd', 'drone', 'view', 'glitch', 'abstract', 'effect'];
  
  const genres: ('Điện ảnh' | 'Lofi' | 'Doanh nghiệp' | 'Điện tử' | 'Pop' | 'Rock' | 'Hip Hop' | 'Jazz' | 'Cổ điển' | 'Không gian' | 'Acoustic' | 'Dân gian' | 'R&B' | 'Synthwave')[] = ['Điện ảnh', 'Lofi', 'Doanh nghiệp', 'Điện tử', 'Pop', 'Rock', 'Hip Hop', 'Jazz', 'Cổ điển', 'Không gian', 'Acoustic', 'Dân gian', 'R&B', 'Synthwave'];
  const moods: ('Sôi động' | 'Thư giãn' | 'Buồn' | 'Hùng tráng' | 'Hồi hộp' | 'Vui vẻ' | 'Lãng mạn' | 'Kịch tính' | 'Truyền cảm hứng' | 'Tối tăm' | 'Hài hước' | 'Thả lỏng' | 'Năng lượng' | 'Bí ẩn')[] = ['Sôi động', 'Thư giãn', 'Buồn', 'Hùng tráng', 'Hồi hộp', 'Vui vẻ', 'Lãng mạn', 'Kịch tính', 'Truyền cảm hứng', 'Tối tăm', 'Hài hước', 'Thả lỏng', 'Năng lượng', 'Bí ẩn'];
  const bpms: ('Rất chậm (< 60)' | 'Chậm (60-90)' | 'Vừa (90-120)' | 'Nhanh (120-150)' | 'Rất nhanh (> 150)')[] = ['Rất chậm (< 60)', 'Chậm (60-90)', 'Vừa (90-120)', 'Nhanh (120-150)', 'Rất nhanh (> 150)'];
  const vocals: ('Có lời (Nam)' | 'Có lời (Nữ)' | 'Có lời (Hợp xướng)' | 'Không lời' | 'Chỉ có bè')[] = ['Có lời (Nam)', 'Có lời (Nữ)', 'Có lời (Hợp xướng)', 'Không lời', 'Chỉ có bè'];

  return Array.from({ length: count }).map((_, i) => {
    const type = types[i % types.length];
    const isAudio = type === 'Audio' || seed.includes('audio') || seed.includes('lofi') || seed.includes('mar3') || seed.includes('apr2') || seed.includes('abandoned');
    
    return {
      id: `${seed}-${i}`,
      url: isAudio ? `https://picsum.photos/seed/${seed}${i}/800/1000` : `https://picsum.photos/seed/${seed}${i}/640/360`,
      title: `${seed.charAt(0).toUpperCase() + seed.slice(1)} Tài nguyên ${i + 1}`,
      author: 'AI Co-pilot',
      type: type,
      timestamp: '2 ngày trước',
      isUsed: Math.random() > 0.7,
      isPinned: Math.random() > 0.8,
      isDownloaded: Math.random() > 0.5,
      isRevoked: Math.random() > 0.9,
      batchId: batchId || '1',
      batchName: batchName || 'Đợt 1 - T3',
      aspectRatio: aspectRatios[Math.floor(Math.random() * aspectRatios.length)],
      resolution: resolutions[Math.floor(Math.random() * resolutions.length)],
      format: formats[Math.floor(Math.random() * formats.length)],
      dominantColor: colors[Math.floor(Math.random() * colors.length)],
      aiTags: Array.from({ length: 3 }).map(() => tags[Math.floor(Math.random() * tags.length)]),
      genre: genres[Math.floor(Math.random() * genres.length)],
      mood: moods[Math.floor(Math.random() * moods.length)],
      bpm: bpms[Math.floor(Math.random() * bpms.length)],
      vocal: vocals[Math.floor(Math.random() * vocals.length)],
      usageHistory: [{
        channel: 'Main Channel',
        videoTitle: 'Cyberpunk 2077 Fan Trailer',
        startTime: '0:00',
        thumbnailUrl: `https://picsum.photos/seed/fb-ads-${i}/100/60`,
        date: '2024-03-15'
      }]
    };
  });
};

export const MOCK_COMBOS: Combo[] = [
  {
    id: 'c1',
    visual: { url: 'https://picsum.photos/seed/cyber1/640/360', batch: 'Batch Q1' },
    audio: { name: 'Synthwave Night Rider', tag: 'Synthwave' },
    title: 'Cyberpunk City Mix',
    tags: ['#Cyberpunk', '#Neon', '#Night'],
    resources: generateResources(5, 'cyber-mix-1', '1', 'Đợt 1 - T3')
  },
  {
    id: 'c2',
    visual: { url: 'https://picsum.photos/seed/candle/640/360', batch: 'Batch Q2' },
    audio: { name: 'Neon Rain Ambience', tag: 'Ambient/Zen' },
    title: 'Relaxing Candles Mix',
    tags: ['#Meditation', '#Relax', '#Zen'],
    resources: generateResources(4, 'relax-mix-1', '2', 'Gói Lofi T4')
  },
  {
    id: 'c3',
    visual: { url: 'https://picsum.photos/seed/nature1/640/360', batch: 'Batch Q1' },
    audio: { name: 'Forest Whispers', tag: 'Nature' },
    title: 'Nature Escape Mix',
    tags: ['#Nature', '#Forest', '#Peaceful'],
    resources: generateResources(6, 'nature-mix-1', '1', 'Đợt 1 - T3')
  },
  {
    id: 'c4',
    visual: { url: 'https://picsum.photos/seed/lofi1/640/360', batch: 'Batch Q3' },
    audio: { name: 'Corporate Espionage', tag: 'Lofi' },
    title: 'Study Session Mix',
    tags: ['#Lofi', '#Study', '#Focus'],
    resources: generateResources(5, 'lofi-mix-1', '3', 'Stock Video Mar')
  }
];

export const MOCK_BATCHES: Batch[] = [
  {
    id: '1',
    name: 'ID-240312-01',
    targetType: 'Dự án',
    targetNames: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Lofi Vibes', 'Sunset Beats'],
    total: 1200,
    used: 980,
    downloaded: 100,
    date: '2024-03-12',
    expiryDate: '2024-06-12',
    images: [
      'https://picsum.photos/seed/fb1/400/225',
      'https://picsum.photos/seed/fb2/400/225',
      'https://picsum.photos/seed/fb3/400/225',
      'https://picsum.photos/seed/fb4/400/225',
      'https://picsum.photos/seed/fb5/400/225'
    ],
    resources: generateResources(70, 'fb-batch'),
    summary: 'Bao gồm: 450 video 4K cảnh đêm • 300 track nhạc lofi chill • 450 hiệu ứng chuyển cảnh',
    tags: [
      { label: '450 video 4K cảnh đêm', count: 450, type: 'Video' },
      { label: '300 track nhạc lofi chill', count: 300, type: 'Audio' },
      { label: '450 hiệu ứng chuyển cảnh', count: 450, type: 'Effect' }
    ],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual',
    notes: 'Tài nguyên cảnh đêm cho chiến dịch Alpha',
    customTags: ['Cảnh đêm', 'Alpha']
  },
  {
    id: '2',
    name: 'ID-260325-02',
    targetType: 'Kênh',
    targetNames: ['TikTok', 'YouTube', 'Facebook', 'Instagram', 'X', 'Jazz Night', 'Nature Focus', 'City Lights', 'GoodPeace', 'MRBEAST', 'PEWDIEPIE', 'T-SERIES', 'COCOMELON'],
    total: 800,
    used: 0,
    downloaded: 450,
    date: '2026-03-25',
    expiryDate: '2026-09-25',
    images: [
      AUDIO_THUMBNAIL,
      AUDIO_THUMBNAIL,
      AUDIO_THUMBNAIL
    ],
    resources: generateResources(90, 'tk-batch'),
    summary: 'Bao gồm: 200 video ngắn • 500 loop âm thanh • 100 filter màu độc quyền',
    tags: [
      { label: '200 video ngắn', count: 200, type: 'Video' },
      { label: '500 loop âm thanh', count: 500, type: 'Audio' },
      { label: '100 filter màu độc quyền', count: 100, type: 'Effect' }
    ],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Audio',
    notes: 'Nhạc lofi cho TikTok và Instagram',
    customTags: ['Lofi', 'Social']
  },
  {
    id: '3',
    name: 'ID-240520-03',
    targetType: 'Phòng ban',
    targetNames: ['Marketing'],
    total: 2500,
    used: 2100,
    downloaded: 200,
    date: '2024-05-20',
    expiryDate: '2024-12-20',
    images: [
      'https://picsum.photos/seed/yt1/400/225',
      'https://picsum.photos/seed/yt2/400/225',
      'https://picsum.photos/seed/yt3/400/225',
      'https://picsum.photos/seed/yt4/400/225',
      'https://picsum.photos/seed/yt5/400/225'
    ],
    resources: generateResources(45, 'yt-batch'),
    summary: 'Bao gồm: 1000 footage du lịch • 800 SFX tự nhiên • 700 template intro',
    tags: [
      { label: '1000 footage du lịch', count: 1000, type: 'Video' },
      { label: '800 SFX tự nhiên', count: 800, type: 'Audio' },
      { label: '700 template intro', count: 700, type: 'Effect' }
    ],
    isNew: false,
    projectStatus: 'Closed',
    primaryType: 'Visual'
  },
  {
    id: '4',
    name: 'ID-240601-04',
    targetType: 'Dự án',
    targetNames: ['Alpha'],
    total: 600,
    used: 580,
    downloaded: 10,
    date: '2024-06-01',
    expiryDate: '2024-09-01',
    images: [
      'https://picsum.photos/seed/ig1/400/225',
      'https://picsum.photos/seed/ig2/400/225',
      'https://picsum.photos/seed/ig3/400/225',
      'https://picsum.photos/seed/ig4/400/225',
      'https://picsum.photos/seed/ig5/400/225'
    ],
    resources: generateResources(6, 'ig-batch'),
    summary: 'Bao gồm: 300 mẫu story • 150 preset ảnh • 150 icon highlight',
    tags: [
      { label: '300 mẫu story', count: 300, type: 'Image' },
      { label: '150 preset ảnh', count: 150, type: 'Effect' },
      { label: '150 icon highlight', count: 150, type: 'Image' }
    ],
    isNew: false,
    projectStatus: 'Active',
    isRevoked: true,
    primaryType: 'Visual'
  },
  {
    id: '5',
    name: 'ID-231201-05',
    targetType: 'Kênh',
    targetNames: ['Facebook', 'Instagram'],
    total: 500,
    used: 450,
    downloaded: 20,
    date: '2023-12-01',
    expiryDate: '2024-01-01',
    images: ['https://picsum.photos/seed/xmas/400/225'],
    resources: generateResources(5, 'xmas-batch'),
    summary: 'Tài nguyên mùa vụ Giáng Sinh',
    tags: [{ label: '500 tài nguyên', count: 500, type: 'Image' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '6',
    name: 'ID-230101-06',
    targetType: 'Dự án',
    targetNames: ['X-Project', 'Alpha', 'Beta', 'Z-Project'],
    total: 1000,
    used: 100,
    downloaded: 500,
    date: '2023-01-01',
    expiryDate: '2025-01-01',
    images: ['https://picsum.photos/seed/important/400/225'],
    resources: generateResources(10, 'important-batch'),
    summary: 'Dự án dài hơi, được ghim',
    tags: [{ label: '1000 tài nguyên', count: 1000, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    isPinned: true,
    primaryType: 'Visual'
  },
  {
    id: '7',
    name: 'ID-260329-07',
    targetType: 'Phòng ban',
    targetNames: ['Marketing', 'Creative', 'Sales', 'HR'],
    total: 500,
    used: 0,
    downloaded: 150,
    date: '2026-03-29',
    expiryDate: '2026-06-29',
    images: ['https://picsum.photos/seed/new1/400/225'],
    resources: generateResources(5, 'new-batch'),
    summary: 'Đợt tài nguyên mới nhất vừa cập bến',
    tags: [{ label: '500 tài nguyên', count: 500, type: 'Image' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '8',
    name: 'ID-260215-08',
    targetType: 'Kênh',
    targetNames: ['TikTok'],
    total: 1000,
    used: 50,
    downloaded: 300,
    date: '2026-02-15',
    expiryDate: '2026-08-15',
    images: ['https://picsum.photos/seed/q1/400/225'],
    resources: generateResources(10, 'q1-batch'),
    summary: 'Tài nguyên sáng tạo quý 1, đang khai thác',
    tags: [{ label: '1000 tài nguyên', count: 1000, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '9',
    name: 'ID-230510-09',
    targetType: 'Dự án',
    targetNames: ['X-Project', 'Alpha', 'Beta', 'Gamma'],
    total: 2000,
    used: 1950,
    downloaded: 30,
    date: '2023-05-10',
    expiryDate: '2024-05-10',
    images: ['https://picsum.photos/seed/pinned/400/225'],
    resources: generateResources(20, 'pinned-batch'),
    summary: 'Tài nguyên cũ nhưng quan trọng, được ghim lại',
    tags: [{ label: '2000 tài nguyên', count: 2000, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    isPinned: true,
    primaryType: 'Visual'
  },
  {
    id: '10',
    name: 'ID-240110-10',
    targetType: 'Phòng ban',
    targetNames: ['Design', 'Creative', 'Product'],
    total: 300,
    used: 290,
    downloaded: 5,
    date: '2024-01-10',
    expiryDate: '2024-04-10',
    images: ['https://picsum.photos/seed/restored/400/225'],
    resources: generateResources(3, 'restored-batch'),
    summary: 'Đợt tài nguyên đã được khôi phục thủ công',
    tags: [{ label: '300 tài nguyên', count: 300, type: 'Image' }],
    isNew: false,
    projectStatus: 'Active',
    isRestored: true,
    primaryType: 'Visual'
  },
  {
    id: '11',
    name: 'ID-230810-11',
    targetType: 'Kênh',
    targetNames: ['Facebook', 'Instagram', 'Threads'],
    total: 1000,
    used: 500,
    downloaded: 200,
    date: '2023-08-10',
    expiryDate: '2024-02-10',
    images: ['https://picsum.photos/seed/2023/400/225'],
    resources: generateResources(10, '2023-batch'),
    summary: 'Tài nguyên cũ từ năm ngoái (> 6 tháng)',
    tags: [{ label: '1000 tài nguyên', count: 1000, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '12',
    name: 'ID-251210-12',
    targetType: 'Dự án',
    targetNames: ['Beta'],
    total: 500,
    used: 0,
    downloaded: 50,
    date: '2025-12-10',
    expiryDate: '2026-06-10',
    images: [AUDIO_THUMBNAIL],
    resources: generateResources(5, 'abandoned-batch'),
    summary: 'Tài nguyên > 2 tháng nhưng chưa hề sử dụng (0%)',
    tags: [{ label: '500 tài nguyên', count: 500, type: 'Audio' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Audio'
  },
  {
    id: '13',
    name: 'ID-251110-13',
    targetType: 'Phòng ban',
    targetNames: ['Marketing'],
    total: 500,
    used: 480,
    downloaded: 10,
    date: '2025-11-10',
    expiryDate: '2026-05-10',
    images: ['https://picsum.photos/seed/exhausted/400/225'],
    resources: generateResources(5, 'exhausted-batch'),
    summary: 'Tài nguyên > 2 tháng và đã dùng gần hết (> 90%)',
    tags: [{ label: '500 tài nguyên', count: 500, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '14',
    name: 'ID-251010-14',
    targetType: 'Dự án',
    targetNames: ['Old-Project'],
    total: 400,
    used: 200,
    downloaded: 100,
    date: '2025-10-10',
    expiryDate: '2026-04-10',
    images: ['https://picsum.photos/seed/closed/400/225'],
    resources: generateResources(4, 'closed-batch'),
    summary: 'Tài nguyên thuộc dự án đã kết thúc',
    tags: [{ label: '400 tài nguyên', count: 400, type: 'Image' }],
    isNew: false,
    projectStatus: 'Closed',
    primaryType: 'Visual'
  },
  {
    id: '15',
    name: 'ID-240101-15',
    targetType: 'Kênh',
    targetNames: ['Facebook'],
    total: 200,
    used: 50,
    downloaded: 50,
    date: '2024-01-01',
    expiryDate: '2025-01-01',
    images: ['https://picsum.photos/seed/expired/400/225'],
    resources: generateResources(2, 'expired-batch'),
    summary: 'Tài nguyên đã quá ngày hết hạn bản quyền',
    tags: [{ label: '200 tài nguyên', count: 200, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '16',
    name: 'ID-260101-16',
    targetType: 'Phòng ban',
    targetNames: ['Creative'],
    total: 100,
    used: 10,
    downloaded: 40,
    date: '2026-01-01',
    expiryDate: '2026-12-31',
    images: ['https://picsum.photos/seed/violation/400/225'],
    resources: generateResources(1, 'violation-batch'),
    summary: 'Tài nguyên bị Admin thu hồi do vi phạm',
    tags: [{ label: '100 tài nguyên', count: 100, type: 'Audio' }],
    isNew: false,
    projectStatus: 'Active',
    isRevoked: true,
    primaryType: 'Audio'
  },
  {
    id: '17',
    name: 'ID-260201-17',
    targetType: 'Dự án',
    targetNames: ['X-Project'],
    total: 800,
    used: 400,
    downloaded: 200,
    date: '2026-02-01',
    expiryDate: '2026-08-01',
    images: ['https://picsum.photos/seed/manual/400/225'],
    resources: generateResources(8, 'manual-batch'),
    summary: 'Tài nguyên được người dùng chủ động cất vào kho',
    tags: [{ label: '800 tài nguyên', count: 800, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    isArchivedManually: true,
    primaryType: 'Visual'
  },
  {
    id: '18',
    name: 'ID-260305-18',
    targetType: 'Dự án',
    targetNames: ['Alpha'],
    total: 1500,
    used: 120,
    downloaded: 800,
    date: '2026-03-05',
    expiryDate: '2026-09-05',
    images: ['https://picsum.photos/seed/mar1/400/225'],
    resources: generateResources(15, 'mar1-batch'),
    summary: 'Video raw chất lượng cao cho dự án Alpha',
    tags: [{ label: '1500 video', count: 1500, type: 'Video' }],
    isNew: false,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '19',
    name: 'ID-260315-19',
    targetType: 'Phòng ban',
    targetNames: ['Design'],
    total: 3000,
    used: 450,
    downloaded: 1200,
    date: '2026-03-15',
    expiryDate: '2026-12-15',
    images: ['https://picsum.photos/seed/mar2/400/225'],
    resources: generateResources(30, 'mar2-batch'),
    summary: 'Hình ảnh stock đa dạng chủ đề',
    tags: [{ label: '3000 ảnh', count: 3000, type: 'Image' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '20',
    name: 'ID-260322-20',
    targetType: 'Kênh',
    targetNames: ['YouTube'],
    total: 800,
    used: 100,
    downloaded: 400,
    date: '2026-03-22',
    expiryDate: '2026-06-22',
    images: [AUDIO_THUMBNAIL],
    resources: generateResources(8, 'mar3-batch'),
    summary: 'Hiệu ứng âm thanh cho video YouTube',
    tags: [{ label: '800 audio', count: 800, type: 'Audio' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Audio'
  },
  {
    id: '21',
    name: 'ID-260402-21',
    targetType: 'Phòng ban',
    targetNames: ['Creative'],
    total: 200,
    used: 10,
    downloaded: 100,
    date: '2026-04-02',
    expiryDate: '2026-04-05',
    images: ['https://picsum.photos/seed/apr1/400/225'],
    resources: generateResources(2, 'apr1-batch'),
    summary: 'Template Premiere Pro mới nhất',
    tags: [{ label: '200 template', count: 200, type: 'Effect' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '22',
    name: 'ID-260410-22',
    targetType: 'Kênh',
    targetNames: ['TikTok'],
    total: 1200,
    used: 50,
    downloaded: 600,
    date: '2026-04-10',
    expiryDate: '2026-10-10',
    images: [AUDIO_THUMBNAIL],
    resources: generateResources(12, 'apr2-batch'),
    summary: 'Nhạc nền trending cho TikTok',
    tags: [{ label: '1200 audio', count: 1200, type: 'Audio' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Audio'
  },
  {
    id: '23',
    name: 'ID-260418-23',
    targetType: 'Dự án',
    targetNames: ['Beta'],
    total: 2500,
    used: 0,
    downloaded: 1000,
    date: '2026-04-18',
    expiryDate: '2026-12-18',
    images: ['https://picsum.photos/seed/apr3/400/225'],
    resources: generateResources(25, 'apr3-batch'),
    summary: 'Các thành phần đồ họa vector',
    tags: [{ label: '2500 vector', count: 2500, type: 'Image' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '24',
    name: 'ID-260425-24',
    targetType: 'Phòng ban',
    targetNames: ['Marketing'],
    total: 400,
    used: 0,
    downloaded: 200,
    date: '2026-04-25',
    expiryDate: '2026-04-02',
    images: ['https://picsum.photos/seed/apr4/400/225'],
    resources: generateResources(4, 'apr4-batch'),
    summary: 'Cảnh quay drone 4K',
    tags: [{ label: '400 video', count: 400, type: 'Video' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  },
  {
    id: '25',
    name: 'ID-260428-25',
    targetType: 'Dự án',
    targetNames: ['X-Project'],
    total: 150,
    used: 0,
    downloaded: 50,
    date: '2026-04-28',
    expiryDate: '2026-12-28',
    images: ['https://picsum.photos/seed/apr5/400/225'],
    resources: generateResources(2, 'apr5-batch'),
    summary: 'Mô hình 3D cho dự án đặc biệt',
    tags: [{ label: '150 model', count: 150, type: 'Effect' }],
    isNew: true,
    projectStatus: 'Active',
    primaryType: 'Visual'
  }
];

// --- Components ---

export const AvatarStack = ({ images }: { images: string[] }) => {
  return (
    <div className="flex -space-x-3 overflow-hidden">
      {images.slice(0, 4).map((src, i) => (
        <img
          key={i}
          className="inline-block h-12 w-12 rounded-xl ring-2 ring-dark-bg object-cover"
          src={src}
          alt={`Resource ${i}`}
          referrerPolicy="no-referrer"
        />
      ))}
      {images.length > 4 && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-border text-xs font-medium ring-2 ring-dark-bg">
          +{images.length - 4}
        </div>
      )}
    </div>
  );
};

export interface Combo {
  id: string;
  visual: {
    url: string;
    batch: string;
  };
  audio: {
    name: string;
    tag?: string;
  };
  title?: string;
  tags?: string[];
  resources?: Resource[];
}

export interface ReelContextType {
  openReel: (comboId: string) => void;
}

export const ReelContext = createContext<ReelContextType | null>(null);

export interface ResourceContextType {
  pinnedIds: Set<string>;
  togglePinned: (id: string) => void;
  playingAudioId: string | null;
  setPlayingAudioId: (id: string | null) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  audioProgress: number;
  setAudioProgress: (progress: number | ((prev: number) => number)) => void;
  audioDuration: number;
  setAudioDuration: (duration: number) => void;
  isLooping: boolean;
  setIsLooping: (looping: boolean) => void;
  volume: number;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  isMiniPlayer: boolean;
  setIsMiniPlayer: (mini: boolean) => void;
  draftVideos: Resource[];
  addToDraftVideos: (resource: Resource) => void;
  removeFromDraftVideos: (id: string) => void;
  draftAudios: Resource[];
  addToDraftAudios: (resource: Resource) => void;
  addMultipleToDraft: (resources: Resource[]) => void;
  removeFromDraftAudios: (id: string) => void;
  clearDraft: () => void;
  isDraftPanelOpen: boolean;
  setIsDraftPanelOpen: (open: boolean) => void;
  activeDownloads: { id: string; name: string; progress: number }[];
  triggerDownloadBatch: (batchId: string, batchName: string, resources: Resource[]) => void;
  triggerDownloadSingleResource: (res: Resource) => void;
  triggerDownloadMultiple: (resources: Resource[], batchName: string) => void;
}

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

export const useReel = () => {
  const context = useContext(ReelContext);
  if (!context) throw new Error('useReel must be used within a ReelProvider');
  return context;
};

export const SmartResourceReelModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  initialComboId: string;
}> = ({ isOpen, onClose, initialComboId }) => {
  const navigate = useNavigate();
  const { togglePinned, pinnedIds, addToDraftVideos, addToDraftAudios, addMultipleToDraft, setIsDraftPanelOpen } = useResources();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showResources, setShowResources] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  
  const currentCombo = useMemo(() => {
    const idx = MOCK_COMBOS.findIndex(c => c.id === initialComboId);
    if (idx === -1) return MOCK_COMBOS[0];
    return MOCK_COMBOS[(idx + currentIndex + MOCK_COMBOS.length) % MOCK_COMBOS.length];
  }, [initialComboId, currentIndex]);

  const groupedResources = useMemo(() => {
    if (!currentCombo.resources) return { video: [], audio: [] };
    return {
      video: currentCombo.resources.filter(r => r.type === 'Video' || r.type === 'Image'),
      audio: currentCombo.resources.filter(r => r.type === 'Audio')
    };
  }, [currentCombo]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && isOpen) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) return 0;
          return prev + 0.5;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isOpen, currentIndex]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!isOpen || showResources) return;
      // Debounce or threshold for wheel events to prevent rapid switching
      if (Math.abs(e.deltaY) > 50) {
        setCurrentIndex(prev => e.deltaY > 0 ? prev + 1 : prev - 1);
        setProgress(0);
      }
    };
    window.addEventListener('wheel', handleWheel);
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isOpen, showResources]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowUp') {
        setCurrentIndex(prev => prev - 1);
        setProgress(0);
      }
      if (e.key === 'ArrowDown') {
        setCurrentIndex(prev => prev + 1);
        setProgress(0);
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-[var(--bg-canvas)]/80 backdrop-blur-sm flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img 
            src={currentCombo.visual.url} 
            alt="Background" 
            className="w-full h-full object-cover opacity-20 blur-xl"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-canvas)]/80 via-transparent to-[var(--bg-canvas)]/90" />
        </div>

        <div className="relative aspect-video w-[85vw] max-w-6xl bg-[var(--bg-canvas-deep)] shadow-2xl overflow-hidden rounded-2xl border border-[var(--border-default)] flex flex-col z-10">
          <div className="absolute inset-0 z-0">
             <img 
              src={currentCombo.visual.url} 
              alt="Reel Content" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-6 left-6 z-20">
              <div className="flex items-center gap-2 bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] px-3 py-1.5 rounded-full">
                <Sparkles className="w-3 h-3 text-[var(--brand-primary)]" />
                <span className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">Cảm xúc phù hợp: {currentCombo.audio.tag}</span>
              </div>
            </div>
          </div>

          <div className="absolute right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-5 items-center">
             <button 
              onClick={() => setShowResources(!showResources)}
              className="flex flex-col items-center group"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Tài nguyên</span>
            </button>

            <button 
              onClick={() => setIsPinned(!isPinned)}
              className="flex flex-col items-center group"
            >
              <div className={cn(
                "w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border flex items-center justify-center transition-all shadow-lg",
                isPinned ? "border-[var(--brand-primary)] text-[var(--brand-primary)]" : "border-[var(--border-subtle)] text-[var(--text-primary)] group-hover:bg-[var(--overlay-hover)]"
              )}>
                <Pin className={cn("w-5 h-5", isPinned ? "fill-current" : "")} />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Ghim</span>
            </button>

            <button className="flex flex-col items-center group">
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                <Download className="w-5 h-5 text-[var(--text-primary)]" />
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">Tải về</span>
            </button>

            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex flex-col items-center group"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/50 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--overlay-hover)] transition-all shadow-lg text-[var(--text-primary)]">
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
              </div>
              <span className="text-[10px] font-bold text-[var(--text-primary)] mt-1.5 drop-shadow-md">{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-30 p-8 pt-24 bg-gradient-to-t from-[var(--bg-canvas-deep)] via-[var(--bg-canvas-deep)]/40 to-transparent">
            <div className="max-w-[70%]">
              <div className="flex flex-wrap gap-2 mb-4">
                {currentCombo.tags?.map((tag, i) => (
                  <span key={`${tag}-${i}`} className="badge bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border-[var(--border-subtle)] text-[var(--text-primary)] text-[10px] font-bold tracking-widest">{tag}</span>
                ))}
              </div>

              <div className="relative h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden cursor-pointer group mb-2">
                <div 
                  className="absolute top-0 left-0 h-full bg-[var(--brand-primary)] shadow-lg shadow-[var(--brand-primary)]/20 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest">
                <span>0:{(Math.floor(progress * 0.3)).toString().padStart(2, '0')}</span>
                <span>0:30</span>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showResources && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowResources(false)}
                  className="fixed inset-0 z-[120] bg-[var(--bg-canvas)]/60 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="fixed top-0 right-0 bottom-0 w-[400px] max-w-full z-[130] bg-[var(--bg-surface-overlay)]/95 backdrop-blur-2xl p-6 flex flex-col border-l border-[var(--border-default)] shadow-2xl"
                >
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-[0.2em]">Tài nguyên trong bản mix</h4>
                  <button onClick={() => setShowResources(false)} className="icon-btn w-10 h-10">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-8 no-scrollbar">
                  {/* Video Section */}
                  {groupedResources.video.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Video className="w-3 h-3 text-[var(--brand-primary)]" />
                        <h5 className="text-[10px] font-black text-[var(--text-tertiary)] uppercase tracking-widest">Video & Hình ảnh</h5>
                      </div>
                      <div className="space-y-3">
                        {groupedResources.video.map(res => (
                          <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                            <div className="w-14 h-14 rounded-lg bg-[var(--bg-canvas)]/50 overflow-hidden shrink-0 border border-[var(--border-subtle)]">
                               <img 
                                src={res.url} 
                                alt={res.title} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-[var(--text-primary)] truncate mb-1">{res.title}</p>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`);
                                  }}
                                  className="text-[10px] text-[var(--brand-primary)] font-bold uppercase tracking-widest hover:underline"
                                >
                                  {res.batchId}
                                </button>
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`, { 
                                      state: { 
                                        typeFilter: 'Video',
                                        searchQuery: res.aiTags?.[0] || res.title,
                                        clearSearch: false
                                      } 
                                    });
                                  }}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Find Similar Visuals"
                                >
                                  <Search className="w-3 h-3" />
                                </button>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <div className="flex gap-1.5">
                                  {res.aiTags?.slice(0, 2).map((tag, i) => (
                                    <span key={`${tag}-${i}`} className="text-[9px] font-bold text-[var(--text-secondary)] bg-[var(--bg-surface-overlay)]/40 px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">#{tag}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => addToDraftVideos(res)}
                              className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white transition-all shrink-0"
                              title="Thêm vào Bản nháp YouTube"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Audio Section */}
                  {groupedResources.audio.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Music className="w-3 h-3 text-[var(--brand-primary)]" />
                        <h5 className="text-[10px] font-black text-[var(--text-tertiary)] uppercase tracking-widest">Âm thanh</h5>
                      </div>
                      <div className="space-y-3">
                        {groupedResources.audio.map(res => (
                          <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                            <div className="w-14 h-14 rounded-lg bg-[var(--brand-primary)]/10 flex items-center justify-center shrink-0 border border-[var(--brand-primary)]/20">
                              <Music className="w-6 h-6 text-[var(--brand-primary)]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {res.isUsed && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20 text-[8px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</span>
                                )}
                                <p className="text-[11px] font-bold text-[var(--text-primary)] truncate">{res.title}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`);
                                  }}
                                  className="text-[10px] text-[var(--brand-primary)] font-bold uppercase tracking-widest hover:underline"
                                >
                                  {res.batchId}
                                </button>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-widest font-bold bg-[var(--bg-surface-overlay)]/40 px-1.5 py-0.5 rounded border border-[var(--border-subtle)]">{res.genre} • {res.mood}</span>
                                <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                                <button 
                                  onClick={() => {
                                    onClose();
                                    navigate(`/batch/${res.batchId}`, { 
                                      state: { 
                                        typeFilter: 'Audio',
                                        genreFilter: res.genre,
                                        moodFilter: res.mood,
                                        bpmFilter: res.bpm,
                                        clearSearch: true
                                      } 
                                    });
                                  }}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Tìm kiếm vibe tương tự"
                                >
                                  <Search className="w-3 h-3" />
                                </button>
                                <button className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                                  <Download className="w-3 h-3" />
                                </button>
                                <button 
                                  onClick={() => togglePinned(res.id)}
                                  className={cn("p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors", pinnedIds.has(res.id) ? "text-[var(--brand-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]")}
                                >
                                  <Pin className={cn("w-3 h-3", pinnedIds.has(res.id) ? "fill-current" : "")} />
                                </button>
                                <button 
                                  onClick={() => addToDraftAudios(res)}
                                  className="p-1 hover:bg-[var(--overlay-hover)] rounded transition-colors text-[var(--text-tertiary)] hover:text-[var(--brand-primary)]"
                                  title="Thêm vào Bản nháp"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 mt-6">
                  <button 
                    onClick={() => {
                      if (currentCombo.resources) {
                        addMultipleToDraft(currentCombo.resources);
                        setIsDraftPanelOpen(true);
                        // If showResources was true, we close the resource panel first and then the modal
                        setShowResources(false);
                        onClose();
                      }
                    }}
                    className="flex-1 py-3 bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/20 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[var(--brand-primary)] hover:text-white transition-all shadow-lg hover:shadow-[var(--brand-primary)]/20"
                  >
                    Thêm vào bản nháp
                  </button>
                  <button className="flex-1 py-3 bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[var(--overlay-hover)] transition-all">
                    Tải về
                  </button>
                </div>
              </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-8 right-8 z-[110] w-12 h-12 rounded-full bg-[var(--bg-surface-overlay)]/40 backdrop-blur-md border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-center gap-6 text-[var(--text-tertiary)]/20">
          <div className="flex flex-col items-center gap-2">
            <ChevronUp className="w-5 h-5 animate-bounce" />
            <div className="w-1 h-24 rounded-full bg-[var(--bg-subtle)] relative overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 w-full bg-[var(--brand-primary)]/40"
                animate={{ 
                  height: `${((MOCK_COMBOS.findIndex(c => c.id === initialComboId) + currentIndex) % MOCK_COMBOS.length + 1) / MOCK_COMBOS.length * 100}%` 
                }}
              />
            </div>
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] [writing-mode:vertical-lr] rotate-180">Cuộn để Khám phá</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export const ComboCard: React.FC<{ combo: Combo }> = ({ combo }) => {
  const { openReel } = useReel();
  const navigate = useNavigate();
  const { togglePinned, pinnedIds } = useResources();
  const audioResource = combo.resources?.find(r => r.type === 'Audio');

  return (
    <motion.div 
      onClick={() => openReel(combo.id)}
      className="flex-none w-[260px] flex flex-col gap-2 group cursor-pointer relative"
      whileHover={{ y: -4 }}
    >
      {/* Visual Image Box */}
      <div className="relative aspect-[16/9] w-full rounded-[12px] overflow-hidden bg-[#1a1a1a] ring-1 ring-white/5 transition-all">
        <img 
          src={combo.visual.url} 
          alt="Visual" 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/10 transition-colors pointer-events-none" />
        
        {/* Top Info Strip */}
        <div className="absolute top-3 inset-x-3 flex items-start justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="h-[28px] px-2 rounded-[6px] bg-[#3e3e3e]/80 backdrop-blur-md text-white text-[13px] font-bold flex items-center justify-center">
              4:27
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              togglePinned(combo.id);
            }}
            className={cn("w-[28px] h-[28px] rounded-[8px] flex items-center justify-center transition-all pointer-events-auto", pinnedIds.has(combo.id) ? "bg-[var(--brand-primary)] text-white" : "bg-[#3e3e3e]/80 backdrop-blur-md text-white/90 hover:text-white")}
          >
            <Pin className={cn("w-4 h-4", pinnedIds.has(combo.id) ? "fill-current" : "")} />
          </button>
        </div>
      </div>

      {/* Bottom Info Section */}
      <div className="flex flex-col gap-0.5 text-left px-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
             <h3 className="text-[14px] leading-snug font-bold text-white truncate transition-colors">
               {combo.title || combo.audio.name}
             </h3>
             <p className="text-[12px] text-[#71717A] truncate mt-1">
               {audioResource?.genre || 'Minimal techno, minimal house...'}
             </p>
          </div>
          <button className="text-[#52525B] hover:text-white p-1 shrink-0 -mr-1 mt-0.5">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const VerticalReelCard: React.FC<{ combo: Combo; channel: any }> = ({ combo, channel }) => {
  const { openReel } = useReel();
  const audioResource = combo.resources?.find(r => r.type === 'Audio');

  return (
    <motion.div 
      onClick={() => openReel(combo.id)}
      className="relative aspect-video w-full rounded-2xl overflow-hidden group cursor-pointer border border-white/5 shadow-2xl shadow-black/50"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      {/* Background Image */}
      <img 
        src={combo.visual.url} 
        alt="Visual" 
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
        referrerPolicy="no-referrer"
      />
      
      {/* Blur/Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      
      {/* Header Actions (Top Right) */}
      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] text-white font-bold uppercase tracking-wider">4:19</div>
        <div className="p-2 bg-white/10 backdrop-blur-md rounded-full text-white">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 p-6 flex flex-col justify-end">
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-white text-xl font-bold leading-tight max-w-[80%]">
              {combo.title || combo.audio.name}
            </h3>
          </div>

          {/* Chips */}
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2">
              <span className="text-[10px] text-white/90 font-medium">{audioResource?.genre || 'Nhạc trẻ'}</span>
            </div>
            {audioResource?.bpm && (
              <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2">
                <span className="text-[10px] text-white/90 font-medium">{audioResource.bpm} BPM</span>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/20">
                <img src={channel.logo} alt={channel.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="text-white/40 text-[9px] font-bold uppercase tracking-wider">Tạo bởi:</span>
                <span className="text-white text-[11px] font-bold">{channel.name}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-white/40" />
                <span className="text-[11px] text-white/60 font-medium">224</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-white/40" />
                <span className="text-[11px] text-white/60 font-medium">75</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const ResourceCard: React.FC<{ resource: Resource }> = ({ resource }) => {
  const { togglePinned, pinnedIds, addToDraftVideos, addToDraftAudios } = useResources();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className={cn(
        "aspect-video rounded-xl overflow-hidden cursor-pointer relative group ring-2 transition-all bg-black/40",
        "ring-transparent hover:ring-white/20"
      )}
    >
      <div className="w-full h-full flex items-center justify-center relative">
        <img 
          src={resource.url} 
          alt={resource.title} 
          className="max-w-full max-h-full object-contain transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        {resource.type === 'Video' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
            <Play className="w-8 h-8 text-white fill-white animate-pulse" />
          </div>
        )}
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-white truncate">{resource.title}</p>
            <div className="flex items-center gap-2">
              <p className="text-[8px] text-white/60 uppercase tracking-widest">{resource.type}</p>
              <span className="text-[8px] text-white/40">•</span>
              <p className="text-[8px] text-white/60 uppercase tracking-widest">{resource.aspectRatio}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button className="p-1.5 rounded-lg bg-white/10 hover:bg-neon-green hover:text-dark-bg transition-all text-white/60 hover:text-white">
              <Download className="w-3 h-3" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); togglePinned(resource.id); }}
              className={cn("p-1.5 rounded-lg transition-all", pinnedIds.has(resource.id) ? "text-neon-green bg-neon-green/10" : "text-white/60 hover:text-white hover:bg-white/10")}
            >
              <Pin className={cn("w-3 h-3", pinnedIds.has(resource.id) ? "fill-current" : "")} />
            </button>
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                if (resource.type === 'Video') addToDraftVideos(resource);
                else if (resource.type === 'Audio') addToDraftAudios(resource);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-neon-green hover:text-dark-bg transition-all text-white/60 hover:text-white"
              title="Add to YouTube Draft"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="absolute top-2 left-2 flex gap-1">
        {resource.isUsed && (
          <div className="px-1.5 py-0.5 rounded bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20 text-[8px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</div>
        )}
        {pinnedIds.has(resource.id) && (
          <div className="bg-white/20 backdrop-blur-md p-1 rounded-md">
            <Pin className="w-2.5 h-2.5 text-white fill-white" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const getResourceIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'video': return <Video className="w-3 h-3" />;
    case 'audio': return <Music className="w-3 h-3" />;
    case 'effect': return <Zap className="w-3 h-3" />;
    case 'image': return <Image className="w-3 h-3" />;
    default: return <Layers className="w-3 h-3" />;
  }
};

export const TargetBadge: React.FC<{ names: string[]; type: string; activeFilters?: string[] }> = ({ names, type, activeFilters = [] }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Reorder names based on active filters
  const sortedNames = useMemo(() => {
    if (activeFilters.length === 0) return names;
    
    const prioritized = names.filter(name => activeFilters.includes(name));
    const others = names.filter(name => !activeFilters.includes(name));
    
    return [...prioritized, ...others];
  }, [names, activeFilters]);

  const visibleNames = sortedNames.slice(0, 2);
  const remainingNames = sortedNames.slice(2);

  return (
    <div className="flex flex-col gap-1 relative">
      <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">{type}</span>
      <div className="flex flex-wrap gap-1 items-center">
        {visibleNames.map((name, i) => (
          <span key={i} className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] px-1.5 py-0.5 rounded border border-[var(--border-default)] truncate max-w-[100px]">
            {name}
          </span>
        ))}
        {remainingNames.length > 0 && (
          <div 
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <span className="text-[10px] font-bold text-[var(--brand-primary)] bg-[var(--brand-primary-glow)] px-1.5 py-0.5 rounded border border-[var(--brand-primary)]/20 cursor-help">
              +{remainingNames.length}
            </span>
            
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 5 }}
                  className="absolute left-0 top-full mt-2 z-50 min-w-[150px] p-2 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-xl shadow-2xl pointer-events-none"
                >
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-tertiary)] mb-2 px-1">Các đối tượng khác</div>
                  <div className="flex flex-col gap-1">
                    {remainingNames.map((name, i) => (
                      <div key={i} className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--bg-subtle)] px-2 py-1 rounded border border-[var(--border-subtle)]">
                        {name}
                      </div>
                    ))}
                  </div>
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-[var(--bg-surface-overlay)] border-t border-l border-[var(--border-default)] rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export const EditNotesModal: React.FC<{
  batch: Batch,
  isOpen: boolean,
  onClose: () => void,
  onSave: (notes: string, tags: string[]) => void
}> = ({ batch, isOpen, onClose, onSave }) => {
  const [notes, setNotes] = useState(batch.notes || '');
  const [tagsInput, setTagsInput] = useState(batch.customTags?.join(', ') || '');

  useEffect(() => {
    if (isOpen) {
      setNotes(batch.notes || '');
      setTagsInput(batch.customTags?.join(', ') || '');
    }
  }, [isOpen, batch.notes, batch.customTags]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--bg-canvas)]/60 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card p-6 border border-[var(--border-default)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-[var(--brand-primary)] uppercase tracking-widest">Ghi chú & Tag</h3>
          <button onClick={onClose} className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"><X className="w-4 h-4" /></button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] text-[var(--text-tertiary)] uppercase mb-1.5 font-bold">Ghi chú</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:neon-border outline-none transition-all resize-none h-24 custom-scrollbar"
              placeholder="Nhập ghi chú quan trọng cho đợt tài nguyên này..."
            />
          </div>
          
          <div>
            <label className="block text-[10px] text-[var(--text-tertiary)] uppercase mb-1.5 font-bold">Tag tùy chỉnh (cách nhau bằng dấu phẩy)</label>
            <input 
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:neon-border outline-none transition-all"
              placeholder="Vidu: Urgent, Special, Exclusive..."
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-xs font-bold hover:bg-[var(--overlay-hover)] transition-all border border-[var(--border-subtle)]"
          >
            Hủy
          </button>
          <button 
            onClick={() => {
              const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
              onSave(notes, tags);
              onClose();
            }}
            className="flex-1 px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-[var(--text-on-brand)] text-xs font-bold shadow-lg shadow-[var(--brand-primary)]/20 transition-all hover:scale-105"
          >
            Lưu thay đổi
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export const BatchRow: React.FC<{ 
  batch: Batch, 
  onUpdate?: (id: string, updates: Partial<Batch>) => void,
  activeFilters?: string[],
  metricFilter?: string | null
}> = ({ batch, onUpdate, activeFilters, metricFilter }) => {
  const navigate = useNavigate();
  const { triggerDownloadBatch } = useResources();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const usageRate = Math.round((batch.used / batch.total) * 100);
  const now = new Date();
  const expiryDate = new Date(batch.expiryDate);
  const isExpired = expiryDate < now;
  const sevenDaysFromNow = new Date(now);
  sevenDaysFromNow.setDate(now.getDate() + 7);
  const isExpiringSoon = !batch.isRevoked && !isExpired && expiryDate <= sevenDaysFromNow;
  const isEffectivelyRevoked = batch.isRevoked || isExpired;

  const batchMetadata = useMemo(() => {
    if (!batch.resources || batch.resources.length === 0) return { genres: [], moods: [] };
    
    const genreCounts: Record<string, number> = {};
    const moodCounts: Record<string, number> = {};
    
    batch.resources.forEach(res => {
      if (res.genre) genreCounts[res.genre] = (genreCounts[res.genre] || 0) + 1;
      if (res.mood) moodCounts[res.mood] = (moodCounts[res.mood] || 0) + 1;
    });

    const getTop = (counts: Record<string, number>, limit = 4) =>
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([val]) => val);

    return {
      genres: getTop(genreCounts, 4),
      moods: getTop(moodCounts, 2)
    };
  }, [batch.resources]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const location = useLocation();
  const isFilterNewActive = location.state?.filterNew;

  const allTags = [...batchMetadata.genres, ...batchMetadata.moods];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      onClick={() => !isEffectivelyRevoked && navigate(`/batch/${batch.id}`, { state: { initialFilter: metricFilter } })}
      data-is-new={batch.isNew}
      className={cn(
        "flex flex-col p-3 rounded-xl border bg-[var(--bg-surface)] transition-all duration-200 mb-4 relative overflow-visible",
        "border-[var(--border-default)] shadow-[0px_0px_5px_rgba(0,0,0,0.05)]",
        !isEffectivelyRevoked ? "cursor-pointer hover:border-[var(--brand-primary)] hover:shadow-md" : "cursor-not-allowed",
        isEffectivelyRevoked && "opacity-70",
        (isFilterNewActive && batch.isNew) ? "ring-1 ring-[var(--brand-primary)]/40" : ""
      )}
    >
      {/* Header: ID + badge + actions */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className={cn(
            "text-sm font-semibold truncate",
            isEffectivelyRevoked ? "text-[var(--text-tertiary)]" : "text-[var(--text-primary)]"
          )}>
            {batch.name}
          </h3>
          {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]">
              Mới
            </span>
          )}
          {isExpiringSoon && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)]">
              Sắp hết hạn
            </span>
          )}
          {isEffectivelyRevoked && (
            <span className="shrink-0 inline-flex items-center px-3 py-0.5 rounded-md text-sm font-medium bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]">
              {isExpired ? 'Hết hạn' : 'Thu hồi'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          {onUpdate && (
            <>
              <button
                onClick={() => triggerDownloadBatch(batch.id, batch.name, batch.resources)}
                className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] rounded-lg transition-all"
                title="Tải xuống"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => onUpdate(batch.id, { isPinned: !batch.isPinned })}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  batch.isPinned
                    ? "text-[var(--brand-primary)] bg-[var(--brand-primary-glow)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)]"
                )}
                title={batch.isPinned ? 'Bỏ ghim' : 'Ghim'}
              >
                <Pin className={cn("w-4 h-4", batch.isPinned && "fill-current")} />
              </button>
            </>
          )}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] rounded-lg transition-all"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-lg z-50 overflow-hidden"
                >
                  <div className="p-1.5">
                    <button
                      onClick={() => { triggerDownloadBatch(batch.id, batch.name, batch.resources); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải xuống ({batch.total})</span>
                    </button>
                    <button
                      onClick={() => { setIsEditingNotes(true); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Ghi chú & Tag</span>
                    </button>
                    <button
                      onClick={() => { onUpdate?.(batch.id, { isArchivedManually: !batch.isArchivedManually }); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--overlay-hover)] transition-all"
                    >
                      <Archive className="w-4 h-4" />
                      <span>{batch.isArchivedManually ? 'Hủy lưu trữ' : 'Lưu trữ'}</span>
                    </button>
                    <div className="h-px bg-[var(--border-default)] my-1" />
                    <button
                      onClick={() => { onUpdate?.(batch.id, { isRevoked: !batch.isRevoked }); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      {batch.isRevoked ? <RotateCcw className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>{batch.isRevoked ? 'Khôi phục' : 'Thu hồi'}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Body: left stats panel + right tags panel */}
      <div className="flex gap-5 mb-3">
        {/* Left: resource count + progress */}
        <div className="flex-1 flex flex-col gap-3 p-3 rounded-xl bg-[var(--bg-surface-raised)] border border-[var(--border-default)]">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
              batch.primaryType === 'Audio'
                ? "bg-[var(--batch-icon-audio-bg)] border-[var(--batch-icon-audio-border)]"
                : "bg-[var(--batch-icon-video-bg)] border-[var(--batch-icon-video-border)]"
            )}>
              {batch.primaryType === 'Audio'
                ? <img src="/icons/music.svg" alt="" className="w-6 h-6" />
                : <img src="/icons/video-play.svg" alt="" className="w-6 h-6" />
              }
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold leading-none text-[var(--text-primary)]">{batch.total}</span>
              <span className="text-sm text-[var(--text-tertiary)]">Tài nguyên</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--text-tertiary)]">Sử dụng</span>
              <span className={cn(
                "text-sm font-medium px-2 py-0.5 rounded",
                usageRate >= 80
                  ? "bg-[var(--badge-danger-border)] text-[var(--badge-danger-text)]"
                  : "bg-[var(--bg-subtle)] text-[var(--text-tertiary)]"
              )}>
                {usageRate}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--progress-track)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usageRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ backgroundColor: isEffectivelyRevoked ? 'var(--badge-danger-text)' : 'var(--progress-fill)' }}
              />
            </div>
          </div>
        </div>

        {/* Right: genre & mood tags */}
        <div className="flex-1 flex flex-col gap-2 p-3 rounded-xl bg-[var(--bg-surface-raised)] border border-[var(--border-default)]">
          <span className="text-sm text-[var(--text-tertiary)]">Thể loại & Mood</span>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag, idx) => (
              <div
                key={idx}
                className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm text-[var(--text-secondary)]"
              >
                {tag}
              </div>
            ))}
            {batch.customTags?.map((tag, idx) => (
              <div
                key={`ct-${idx}`}
                className="px-2 py-1 rounded-lg bg-[var(--brand-primary-glow)] border border-[var(--brand-primary)]/30 text-sm text-[var(--brand-primary)]"
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: date + target info */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 text-[var(--text-tertiary)] shrink-0">
          <Calendar className="w-3.5 h-3.5" />
          <span className="text-sm">
            {new Date(batch.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </span>
        </div>

        <div className="w-px h-3 bg-[var(--border-default)] shrink-0" />

        <div className="flex items-center gap-1.5 min-w-0">
          {batch.targetType === 'Dự án' ? (
            <Layers className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          ) : batch.targetType === 'Kênh' ? (
            <Share2 className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          ) : (
            <Users className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          )}
          <span className="text-sm text-[var(--text-tertiary)] shrink-0">
            {batch.targetType === 'Dự án' ? 'Dự án:' : batch.targetType === 'Kênh' ? 'Kênh:' : 'P.Ban:'}
          </span>
          <span className="text-sm font-semibold text-[var(--text-secondary)] truncate">
            {batch.targetNames.join(', ')}
          </span>
        </div>

        {batch.notes && (
          <>
            <div className="w-px h-3 bg-[var(--border-default)] shrink-0" />
            <div className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] italic truncate max-w-[200px]">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{batch.notes}</span>
            </div>
          </>
        )}
      </div>

      <EditNotesModal
        batch={batch}
        isOpen={isEditingNotes}
        onClose={() => setIsEditingNotes(false)}
        onSave={(notes, tags) => onUpdate?.(batch.id, { notes, customTags: tags })}
      />
    </motion.div>
  );
};

export const ListHeader = ({ metricFilter }: { metricFilter: string | null }) => null;

export const BatchCard: React.FC<{ 
  batch: Batch, 
  onUpdate?: (id: string, updates: Partial<Batch>) => void,
  activeFilters?: string[],
  metricFilter?: string | null
}> = ({ 
  batch, 
  onUpdate,
  activeFilters,
  metricFilter
}) => {
  const navigate = useNavigate();
  const { triggerDownloadBatch } = useResources();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const usageRate = Math.round((batch.used / batch.total) * 100);
  const now = new Date();
  const expiryDate = new Date(batch.expiryDate);
  const isExpired = expiryDate < now;
  const sevenDaysFromNow = new Date(now);
  sevenDaysFromNow.setDate(now.getDate() + 7);
  const isExpiringSoon = !batch.isRevoked && !isExpired && expiryDate <= sevenDaysFromNow;
  const isEffectivelyRevoked = batch.isRevoked || isExpired;

  const batchMetadata = useMemo(() => {
    if (!batch.resources || batch.resources.length === 0) return { genres: [], moods: [] };
    
    const genreCounts: Record<string, number> = {};
    const moodCounts: Record<string, number> = {};
    
    batch.resources.forEach(res => {
      if (res.genre) genreCounts[res.genre] = (genreCounts[res.genre] || 0) + 1;
      if (res.mood) moodCounts[res.mood] = (moodCounts[res.mood] || 0) + 1;
    });

    const getTop = (counts: Record<string, number>) => 
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([val]) => val);

    return {
      genres: getTop(genreCounts),
      moods: getTop(moodCounts)
    };
  }, [batch.resources]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHovered && batch.images.length > 1) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % batch.images.length);
      }, 800);
    } else {
      setCurrentImageIndex(0);
    }
    return () => clearInterval(interval);
  }, [isHovered, batch.images.length]);
  
  const location = useLocation();
  const isFilterNewActive = location.state?.filterNew;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={() => !batch.isRevoked && navigate(`/batch/${batch.id}`, { state: { initialFilter: metricFilter } })}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-is-new={batch.isNew}
      className={cn(
        "glass-card overflow-hidden group h-full flex flex-col transition-all duration-300 hover:-translate-y-1 relative",
        !batch.isRevoked ? "cursor-pointer hover:border-[var(--brand-primary)]" : "cursor-not-allowed",
        (isFilterNewActive && batch.isNew) ? "ring-1 ring-[var(--brand-primary)]/40 bg-[var(--brand-primary-glow)]" : ""
      )}
    >
      {batch.isRevoked && (
        <div className="absolute inset-0 bg-[var(--badge-danger-bg)]/20 pointer-events-none z-20" />
      )}

      {/* Large Image with Badge & Slideshow / Grid Preview */}
      <div className="relative h-36 w-full bg-[var(--progress-track)] overflow-hidden shrink-0 flex gap-0.5 p-0.5">
        {Array.from({ length: 3 }).map((_, i) => {
          const img = batch.images[i % batch.images.length];
          return (
            <div key={i} className="flex-1 relative group/img overflow-hidden rounded-md">
              <motion.img
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                src={img}
                alt={`${batch.name} preview ${i}`}
                className={cn(
                  "w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110",
                  batch.isRevoked && "grayscale"
                )}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-[var(--brand-primary)]/10 opacity-0 group-hover/img:opacity-100 transition-opacity" />
            </div>
          );
        })}
        
        {/* Resource Count Badge */}
        <div className="absolute top-3 left-3 z-10">
          <div className={cn(
            "px-2 py-1 border rounded-md flex items-center gap-1.5 backdrop-blur-md",
            batch.isRevoked ? "bg-[var(--badge-danger-bg)] border-[var(--badge-danger-border)]" : "bg-[var(--brand-primary)]/20 border-[var(--brand-primary)]/30"
          )}>
            <Layers className={cn("w-3 h-3", batch.isRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")} />
            <span className={cn("text-[10px] font-black", batch.isRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")}>
              {batch.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Target Type Badge */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end z-10">
          <div className="bg-[var(--bg-surface-overlay)]/60 backdrop-blur-md text-[var(--text-secondary)] text-[9px] font-black px-2 py-1 rounded uppercase tracking-widest border border-[var(--border-subtle)]">
            {batch.targetType}
          </div>
          {batch.primaryType === 'Audio' ? (
            <div className="badge badge-audio shadow-lg">
              <Music className="w-2.5 h-2.5" />
              <span>Audio</span>
            </div>
          ) : (
            <div className="badge badge-visual shadow-lg">
              <Video className="w-2.5 h-2.5" />
              <span>Visual</span>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-3 left-3 flex flex-col gap-1.5 z-10">
          {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && (
            <div className="bg-neon-green text-dark-bg text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-neon-green/20">
              Mới
            </div>
          )}
          {isExpiringSoon && (
            <div className="bg-yellow-500 text-dark-bg text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-yellow-500/20">
              Sắp hết hạn
            </div>
          )}
          {isEffectivelyRevoked && (
            <div className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-red-500/20">
              {isExpired ? 'Đã hết hạn' : 'Bị thu hồi'}
            </div>
          )}
        </div>

        {/* Quick View Overlay on Hover */}
        {!isEffectivelyRevoked && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4 pointer-events-none"
          >
            <div className="flex items-center gap-2 text-[10px] font-bold text-neon-green uppercase tracking-widest">
              <Search className="w-3 h-3" />
              <span>Nhấn để xem chi tiết</span>
            </div>
          </motion.div>
        )}

        {/* Action Buttons Overlay */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          {onUpdate && (
            <>
              <button 
                onClick={() => triggerDownloadBatch(batch.id, batch.name, batch.resources)}
                className="icon-btn"
                title="Tải xuống tất cả tài nguyên"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <button 
                onClick={() => onUpdate(batch.id, { isPinned: !batch.isPinned })}
                className={cn(
                  "icon-btn",
                  batch.isPinned && "active"
                )}
                title={batch.isPinned ? "Bỏ ghim" : "Ghim vào mục hoạt động"}
              >
                {batch.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
              </button>

              <button 
                onClick={() => setIsEditingNotes(true)}
                className="icon-btn"
                title="Ghi chú & Tag"
              >
                <FileText className="w-3.5 h-3.5" />
              </button>
              
              {batch.isArchivedManually || (new Date(batch.expiryDate) < new Date() && !batch.isRestored) || batch.projectStatus === 'Closed' ? (
                <button 
                  onClick={() => onUpdate(batch.id, { isRestored: true, isArchivedManually: false })}
                  className="icon-btn"
                  title="Khôi phục hoạt động"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button 
                  onClick={() => onUpdate(batch.id, { isArchivedManually: true })}
                  className="icon-btn"
                  title="Chuyển vào lưu trữ"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
              )}

              <button 
                onClick={() => onUpdate(batch.id, { isRevoked: !batch.isRevoked })}
                className={cn(
                  "icon-btn",
                  batch.isRevoked && "text-red-500 bg-red-500/10 border-red-500/30"
                )}
                title={batch.isRevoked ? "Cấp lại bản quyền" : "Thu hồi bản quyền"}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start gap-4 mb-2">
          {onUpdate && (
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdate(batch.id, { isPinned: !batch.isPinned }); }}
              className={cn(
                "mt-0.5 p-1 rounded-md transition-all shrink-0",
                batch.isPinned 
                  ? "text-neon-green bg-neon-green/10" 
                  : "text-white/20 hover:text-white/40 hover:bg-white/5"
              )}
              title={batch.isPinned ? "Bỏ ghim" : "Ghim đợt"}
            >
              {batch.isPinned ? <Pin className="w-4 h-4 fill-neon-green" /> : <Pin className="w-4 h-4" />}
            </button>
          )}
          <div className="flex flex-col gap-2 min-w-0">
            <h3 className={cn(
              "text-base leading-6 font-bold tracking-wide transition-colors truncate mb-1",
              isEffectivelyRevoked ? "text-red-500" : "text-[var(--text-primary)]"
            )}>
              {batch.name}
            </h3>

            {/* Primary Stats Panel */}
            <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5 border border-white/10 mb-2">
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-blue-500/20 text-blue-400">
                <Package className="w-3.5 h-3.5" />
                <span className="text-xs font-black font-['Arial']">{batch.total}</span>
              </div>
              <div className="flex-1 flex items-center gap-1.5 overflow-hidden">
                {batchMetadata.genres.slice(0, 2).map((genre, idx) => (
                  <span key={idx} className="text-[10px] font-black uppercase tracking-wider text-pink-400 bg-pink-400/10 px-1.5 py-0.5 rounded">
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            {/* Resource Preview Items - Compact Grid */}
            <div className="grid grid-cols-4 gap-1.5 mb-4">
              {batch.images.slice(0, 4).map((img, i) => (
                <div key={i} className="aspect-square rounded-md overflow-hidden border border-white/10 relative group/pvw">
                  <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/10 group-hover/pvw:bg-transparent transition-colors" />
                </div>
              ))}
            </div>
            
            <div className="flex items-center flex-wrap gap-2 mb-2">
              {batch.primaryType === 'Audio' ? (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[9px] font-black uppercase">
                  <Music className="w-3 h-3" />
                  <span>Audio</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-500 text-[9px] font-black uppercase">
                  <Video className="w-3 h-3" />
                  <span>Visual</span>
                </div>
              )}
              {batch.isNew && !isEffectivelyRevoked && !isExpiringSoon && <span className="text-[9px] bg-neon-green text-dark-bg px-2 py-0.5 rounded font-black uppercase shadow-sm">Mới</span>}
              {isExpiringSoon && <span className="text-[9px] bg-yellow-500 text-dark-bg px-2 py-0.5 rounded font-black uppercase shadow-sm">Sắp hết hạn</span>}
            </div>

            <div className="flex items-center justify-between mt-auto">
              <span className="text-[10px] text-white/30 font-mono tracking-widest">
                {new Date(batch.date).toLocaleDateString('vi-VN')}
              </span>
              
              <div className="flex items-center gap-1">
                {batchMetadata.moods.slice(0, 1).map((mood, idx) => (
                  <div key={idx} className="bg-white/5 px-1.5 py-0.5 rounded text-[9px] text-white/40 border border-white/5 opacity-60">
                    {mood}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-white/5">
          <div className="flex justify-between text-xs mb-2">
            <div className="flex flex-col">
              <span className="text-[var(--text-tertiary)] uppercase tracking-widest text-[9px] font-bold">Tỉ lệ sử dụng</span>
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
                {batch.used.toLocaleString()} / {batch.total.toLocaleString()} tài nguyên
              </span>
            </div>
            <span className={cn("font-mono self-end", isEffectivelyRevoked ? "text-[var(--badge-danger-text)]" : "text-[var(--brand-primary)]")}>
              {usageRate}%
            </span>
          </div>
          <div className="progress-bar-container">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${usageRate}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="progress-bar-fill"
              style={{ backgroundColor: isEffectivelyRevoked ? '#ef4444' : 'var(--progress-fill)' }}
            />
          </div>
        </div>

        {/* Notes & Custom Tags */}
        {(batch.notes || (batch.customTags && batch.customTags.length > 0)) && (
          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
            {batch.notes && (
              <div className="flex items-center gap-1 text-[8px] text-white/60 bg-white/5 px-2 py-0.5 rounded border border-white/10 max-w-full">
                <FileText className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{batch.notes}</span>
              </div>
            )}
            {batch.customTags?.map((tag, i) => (
              <div key={i} className="flex items-center gap-1 text-[8px] text-neon-green/80 bg-neon-green/5 px-2 py-0.5 rounded border border-neon-green/20">
                <Tag className="w-2.5 h-2.5 shrink-0" />
                <span>{tag}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <EditNotesModal 
        batch={batch}
        isOpen={isEditingNotes}
        onClose={() => setIsEditingNotes(false)}
        onSave={(notes, tags) => onUpdate?.(batch.id, { notes, customTags: tags })}
      />
    </motion.div>
  );
};

export const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] p-3 rounded-lg shadow-[0px_0px_10px_0px_rgba(0,0,0,0.08)]">
        <p className="text-sm font-semibold text-[var(--text-primary)] mb-2">{label}</p>
        <div className="space-y-1">
          <p className="text-xs flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)] shrink-0" />
            Đã dùng: <span className="ml-auto font-mono text-[var(--brand-primary)]">{payload[0].value}</span>
          </p>
          <p className="text-xs flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-default)] shrink-0" />
            Chưa dùng: <span className="ml-auto font-mono text-[var(--text-tertiary)]">{payload[1].value}</span>
          </p>
          <div className="pt-1 mt-1 border-t border-[var(--border-default)]">
            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-tighter">
              Tổng: {payload[0].value + payload[1].value} tài nguyên
            </p>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// --- Sidebar Component ---

export const Sidebar: React.FC<{ theme: 'dark' | 'light'; toggleTheme: () => void; user: { name: string; avatar: string } }> = ({ theme, toggleTheme, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'batches', label: 'Đợt phân phối', icon: Box, path: '/' },
    { id: 'explore', label: 'Khám phá sáng tạo', icon: Compass, path: '/explore' },
  ];

  return (
    <div className="fixed left-0 top-0 h-screen flex items-center px-3 z-30 pointer-events-none">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-full shadow-[0px_0px_5px_rgba(0,0,0,0.05)] p-2 flex flex-col items-center justify-between h-[420px] pointer-events-auto">

        {/* Top group: logo + nav items */}
        <div className="flex flex-col gap-4 items-center">
          <button className="w-10 h-10 rounded-full bg-[var(--bg-surface-raised)] flex items-center justify-center shrink-0">
            <div className="w-4 h-4 rounded-full border-2 border-[var(--brand-primary)] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]" />
            </div>
          </button>

          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 outline-none focus:outline-none",
                  isActive
                    ? "bg-[var(--brand-primary)] shadow-[0px_0px_5px_rgba(0,0,0,0.1)]"
                    : "hover:bg-[var(--bg-subtle)]"
                )}
                title={item.label}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-[var(--text-tertiary)]")} />
              </button>
            );
          })}
        </div>

        {/* Bottom group: theme toggle + avatar */}
        <div className="flex flex-col gap-4 items-center">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-all shrink-0 outline-none focus:outline-none"
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 cursor-pointer">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-[var(--bg-subtle)] flex items-center justify-center">
                <User className="w-5 h-5 text-[var(--text-tertiary)]" />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// --- Managed Channels Data ---
export const MANAGED_CHANNELS = [
  { 
    id: 'ch1', 
    name: 'GoodPeace', 
    logo: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=400&h=400&auto=format&fit=crop', 
    subscribers: '2.9K', 
    following: '1.9K',
    remixes: '32',
    plays: '132K',
    likes: '13K',
    handle: '@goodpeace',
    tags: ['Electronic', 'Acoustic', 'Breakbeats', 'R&B', 'Amapiano'],
    description: 'ジャンルは手段。感情が目的。電子×生音×言葉×ビジュアルを編むAI音楽実験室。一音ごとのニュアンスに、物語を宿す。',
    preferredBpm: 'low' 
  },
  { id: 'ch2', name: 'Sunset Beats', logo: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=400&h=400&auto=format&fit=crop', subscribers: '850K', preferredBpm: 'mid' },
  { id: 'ch3', name: 'Jazz Night', logo: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&auto=format&fit=crop', subscribers: '2.1M', preferredBpm: 'low' },
  { id: 'ch4', name: 'Nature Focus', logo: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&h=400&auto=format&fit=crop', subscribers: '450K', preferredBpm: 'mid' },
  { id: 'ch5', name: 'City Lights', logo: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=400&h=400&auto=format&fit=crop', subscribers: '1.5M', preferredBpm: 'high' },
];

// --- Project Tree Data ---
export const PROJECT_TREE = [
  {
    id: 'p1',
    name: 'Chiến dịch Tết',
    type: 'folder',
    children: [
      {
        id: 'p1-1',
        name: 'Video Viral Tết',
        type: 'folder',
        children: [
          { id: 'p1-1-1', name: 'Draft 1.mp4', type: 'file' },
          { id: 'p1-1-2', name: 'Final Cut.mp4', type: 'file' },
          { id: 'p1-1-3', name: 'Storyboard.pdf', type: 'file' },
        ]
      },
      {
        id: 'p1-2',
        name: 'Social Media Tết',
        type: 'folder',
        children: [
          { id: 'p1-2-1', name: 'Facebook Posts', type: 'file' },
          { id: 'p1-2-2', name: 'TikTok Ads', type: 'file' },
          { id: 'p1-2-3', name: 'Instagram Reels', type: 'file' },
        ]
      }
    ]
  },
  {
    id: 'p2',
    name: 'Chiến dịch Hè',
    type: 'folder',
    children: [
      {
        id: 'p2-1',
        name: 'Summer Vibes 2024',
        type: 'folder',
        children: [
          { id: 'p2-1-1', name: 'Teaser.mp4', type: 'file' },
          { id: 'p2-1-2', name: 'Main Video.mp4', type: 'file' },
          { id: 'p2-1-3', name: 'B-Roll.zip', type: 'file' },
        ]
      },
      {
        id: 'p2-2',
        name: 'Beach Party Event',
        type: 'folder',
        children: [
          { id: 'p2-2-1', name: 'Poster Designs', type: 'file' },
          { id: 'p2-2-2', name: 'Radio Spot.mp3', type: 'file' },
          { id: 'p2-2-3', name: 'Guest List.xlsx', type: 'file' },
        ]
      }
    ]
  },
  {
    id: 'p3',
    name: 'Chiến dịch Thu Đông',
    type: 'folder',
    children: [
      {
        id: 'p3-1',
        name: 'Winter Collection',
        type: 'folder',
        children: [
          { id: 'p3-1-1', name: 'Lookbook.pdf', type: 'file' },
          { id: 'p3-1-2', name: 'Promo Video.mp4', type: 'file' },
        ]
      },
      {
        id: 'p3-2',
        name: 'Holiday Sale',
        type: 'folder',
        children: [
          { id: 'p3-2-1', name: 'Banners.zip', type: 'file' },
          { id: 'p3-2-2', name: 'Email Templates', type: 'file' },
        ]
      }
    ]
  },
  {
    id: 'p4',
    name: 'Dự án Thương hiệu',
    type: 'folder',
    children: [
      {
        id: 'p4-1',
        name: 'Brand Guidelines',
        type: 'folder',
        children: [
          { id: 'p4-1-1', name: 'Logo Assets', type: 'file' },
          { id: 'p4-1-2', name: 'Color Palette', type: 'file' },
        ]
      }
    ]
  }
];

// --- Project Tree Item Component ---
export const TreeItem: React.FC<{ item: any, level?: number, searchQuery?: string }> = ({ item, level = 0, searchQuery = '' }) => {
  const [isOpen, setIsOpen] = useState(level < 1); // Open first level by default
  const hasChildren = item.children && item.children.length > 0;
  
  const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
  const hasMatchingChild = item.children?.some((child: any) => 
    child.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    child.children?.some((subChild: any) => subChild.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (searchQuery && !matchesSearch && !hasMatchingChild) return null;

  return (
    <div className="select-none">
      <div 
        onClick={() => hasChildren && setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-colors group",
          "hover:bg-white/5",
          level === 0 ? "mt-2" : ""
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        {hasChildren ? (
          isOpen ? <ChevronDown className="w-3.5 h-3.5 text-[#ffffff]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#ffffff]" />
        ) : (
          <div className="w-3.5" />
        )}
        
        {item.type === 'folder' ? (
          isOpen ? <FolderOpen className="w-4 h-4 text-neon-green" /> : <Folder className="w-4 h-4 text-neon-green/60" />
        ) : (
          <FileText className="w-4 h-4 text-[#ffffff]" />
        )}
        
        <span className={cn(
          "text-xs font-medium transition-colors",
          matchesSearch ? "text-neon-green" : "text-[#ffffff] group-hover:text-[#ffffff]"
        )}>
          {item.name}
        </span>
      </div>
      
      <AnimatePresence>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {item.children.map((child: any) => (
              <TreeItem key={child.id} item={child} level={level + 1} searchQuery={searchQuery} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Project Sidebar Component ---
export const ProjectSidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="h-screen bg-[#0D0D0D] border-l border-white/10 flex flex-col overflow-hidden shrink-0 sticky top-0"
        >
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-neon-green" />
              <h2 className="text-lg font-black uppercase tracking-tight text-[#ffffff]">Dự án</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/5 text-[#ffffff] hover:text-[#ffffff] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ffffff] group-focus-within:text-neon-green transition-colors" />
              <input 
                type="text" 
                placeholder="Tìm kiếm dự án..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-[#ffffff] placeholder:text-[#ffffff] focus:outline-none focus:border-neon-green/30 transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto px-2 pb-8 custom-scrollbar">
            <div className="mt-2">
              {PROJECT_TREE.map(item => (
                <TreeItem key={item.id} item={item} searchQuery={searchQuery} />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- Channel Detail View Component ---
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

// --- Channel Audio List View Component ---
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

// --- Explore View Component ---
export const GlobalDraftPanel = () => {
  const { isDraftPanelOpen, setIsDraftPanelOpen } = useResources();
  return (
    <AnimatePresence>
      {isDraftPanelOpen && (
        <QuickDraftPanel isOpen={isDraftPanelOpen} onClose={() => setIsDraftPanelOpen(false)} />
      )}
    </AnimatePresence>
  );
};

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


// --- Layout Component ---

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

export const ThemeStyles = () => null;

export const DropdownFilter = ({ icon: Icon, label, options, selectedValue, onSelect }: { icon?: any, label: string, options: string[], selectedValue: string, onSelect: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "h-[32px] flex items-center gap-2 px-[12px] bg-[#191818] border border-[#2b2b2b] rounded-[8px] hover:bg-[#222222] transition-all text-[14px] font-medium leading-[20px] whitespace-nowrap",
          selectedValue ? "text-[var(--brand-primary)] border-[var(--brand-primary)]/30" : "text-[#f7f6f6]"
        )}
      >
        <span>{selectedValue || label}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform text-[#828181]", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-48 bg-[var(--bg-surface-overlay)] border border-[var(--border-default)] rounded-2xl shadow-2xl z-50 overflow-hidden py-1 max-h-64 overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => {
                  onSelect('');
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-4 py-2 text-[11px] font-bold transition-colors hover:bg-[var(--overlay-hover)]",
                  !selectedValue ? "text-[var(--brand-primary)] bg-[var(--brand-primary)]/5" : "text-[var(--text-secondary)]"
                )}
              >
                Tất cả
              </button>
              {options.map(opt => (
                <button
                  key={opt}
                  onClick={() => {
                    onSelect(opt);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-[11px] font-bold transition-colors hover:bg-[var(--overlay-hover)]",
                    selectedValue === opt ? "text-[var(--brand-primary)] bg-[var(--brand-primary)]/5" : "text-[var(--text-secondary)]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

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
                "h-[32px] rounded-[8px] px-[12px] flex items-center gap-1 text-[14px] font-medium leading-[20px] transition-colors",
                selectionMode
                  ? "bg-[#1e1e1e] text-[var(--text-primary)]"
                  : "text-[var(--text-primary)] hover:bg-[#1e1e1e]"
              )}
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Chọn</span>
            </button>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={cn(
                "h-[32px] rounded-[8px] px-[12px] hidden lg:flex items-center gap-1 text-[14px] font-medium leading-[20px] transition-colors",
                showPreview
                  ? "bg-[#1e1e1e] text-[var(--text-primary)]"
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
                "size-[32px] rounded-[8px] p-[6px] flex items-center justify-center transition-colors shrink-0",
                gridDensity === 'compact'
                  ? "bg-[#1e1e1e] text-[var(--text-primary)]"
                  : "text-[#828181] hover:bg-[#1e1e1e] hover:text-[var(--text-primary)]"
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
            className="h-[32px] flex items-center gap-2 px-[12px] bg-[#191818] border border-[#2b2b2b] rounded-[8px] hover:bg-[#222222] transition-all text-[14px] font-medium leading-[20px] text-[#f7f6f6] whitespace-nowrap shrink-0"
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
                <span className="text-[14px] font-medium leading-[20px] text-[#f7f6f6] whitespace-nowrap">Màu sắc:</span>
                <div className="flex gap-1.5">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setColorFilter(colorFilter === color ? '' : color)}
                      className={cn(
                        "w-3.5 h-3.5 rounded-full border-2 transition-all",
                        colorFilter === color ? "border-white scale-125" : "border-transparent hover:scale-110"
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
              className="ml-auto text-[13px] font-medium text-[#828181] hover:text-[#f7f6f6] flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
            >
              <X className="w-3 h-3" />
              Xóa bộ lọc
            </button>
          )}

          {selectionMode && (
            <div className="ml-auto flex items-center gap-[16px]">
              <span className="text-[14px] font-medium leading-[20px] text-[#ff5225] whitespace-nowrap">
                {selectedIds.size} đã chọn
              </span>
              <button
                onClick={selectAll}
                className="h-[32px] px-[12px] rounded-[8px] text-[14px] font-medium leading-[20px] text-[#f7f6f6] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap"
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
                className="h-[32px] bg-[#1e1e1e] hover:bg-[#2a2a2a] px-[12px] rounded-[8px] flex items-center gap-[4px] text-[14px] font-medium leading-[20px] text-[#f7f6f6] transition-colors whitespace-nowrap"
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
            <div className="border border-[#1d1e22] rounded-[8px] px-[40px] py-[16px] flex flex-col gap-[16px] items-start justify-center relative overflow-hidden">
              {/* Background layer: image fill */}
              <div className="absolute inset-[-1px] overflow-hidden pointer-events-none">
                <img
                  src="/BatchCardBackground.png"
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover object-right"
                />
              </div>

              {/* Row 1: info columns */}
              <div className="relative flex items-center gap-[40px]">
                <div className="flex flex-col gap-[2px] w-[103px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[#828181]">ID đợt phân phối</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[#f7f6f6] truncate">{batch.name}</span>
                </div>
                <div className="flex flex-col gap-[2px] w-[103px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[#828181]">Ngày phân phối</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[#f7f6f6]">{new Date(batch.date).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="flex flex-col gap-[2px] shrink-0">
                  <span className="font-normal text-[14px] leading-[20px] text-[#828181]">Loại tài nguyên sử dụng</span>
                  <span className="font-semibold text-[14px] leading-[20px] text-[#f7f6f6]">{batch.primaryType === 'Audio' ? 'Âm nhạc' : 'Tài nguyên chung'}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="w-full h-px bg-[#1d1e22] relative" />

              {/* Row 2: target list */}
              <div className="relative flex flex-col gap-[8px]">
                <span className="font-normal text-[14px] leading-[20px] text-[#828181]">Danh sách đối tượng phân phối</span>
                <div className="flex flex-wrap gap-[8px] items-center">
                  {batch.targetNames.map(name => (
                    batch.targetType === 'Kênh' ? (
                      <div key={name} className="h-[36px] flex items-center gap-[8px] pl-[4px] pr-[8px] bg-[#191818] border border-[#2b2b2b] rounded-full">
                        <div className="w-[28px] h-[28px] rounded-full overflow-hidden shrink-0 bg-[#2b2b2b]">
                          <img src={`https://picsum.photos/seed/${name}/56/56`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <span className="font-medium text-[14px] leading-[20px] text-[#f7f6f6] whitespace-nowrap">{name}</span>
                      </div>
                    ) : (
                      <div key={name} className="flex items-center gap-[8px] p-[8px] bg-[#191818] border border-[#2b2b2b] rounded-full">
                        {batch.targetType === 'Dự án'
                          ? <Briefcase className="w-4 h-4 text-[#828181] shrink-0" />
                          : <Users className="w-4 h-4 text-[#828181] shrink-0" />}
                        <span className="font-medium text-[14px] leading-[20px] text-[#f7f6f6] whitespace-nowrap">{name}</span>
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
                          <span className="px-1.5 py-1 rounded bg-black/40 backdrop-blur-md text-[#22c55e] border border-[#22c55e]/30 text-[9px] font-black uppercase tracking-widest leading-none">ĐÃ DÙNG</span>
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
                        <motion.div layout="position" className="shrink-0 bg-[#04220f] border border-[#035428] px-[8px] py-[4px] rounded-[6px]">
                          <p className="text-[14px] font-medium leading-[16px] text-[#f7f6f6]">Đã dùng</p>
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
                              <Pin className={cn("w-4 h-4 text-white", pinnedIds.has(res.id) && "fill-white")} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); findSimilarResources(res); }}
                              className="size-[28px] flex items-center justify-center bg-[rgba(9,8,8,0.4)] rounded-[8px] hover:bg-[rgba(9,8,8,0.7)] transition-colors"
                              title="Tìm tương tự"
                            >
                              <Search className="w-4 h-4 text-white" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); triggerDownloadSingleResource(res); }}
                              className="size-[28px] flex items-center justify-center bg-[rgba(9,8,8,0.4)] rounded-[8px] hover:bg-[rgba(9,8,8,0.7)] transition-colors"
                              title="Tải xuống"
                            >
                              <Download className="w-4 h-4 text-white" />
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
                      <div className={cn(
                        "size-[20px] rounded-[6px] border-2 flex items-center justify-center",
                        selectedIds.has(res.id) ? "bg-neon-green border-neon-green" : "bg-[#111114] border-[#494848]"
                      )}>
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
                    <div className="absolute top-4 left-4 px-2 py-1 rounded bg-black/40 backdrop-blur-md text-[#22c55e] border border-[#22c55e]/30 text-[10px] font-black uppercase tracking-widest leading-none">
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
                              <div key={channel} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#3a5a20] bg-[#1a2e05] text-[#84cc16]">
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


