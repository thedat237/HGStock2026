// Shared type definitions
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

export interface ReelContextType {
  openReel: (comboId: string) => void;
}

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
