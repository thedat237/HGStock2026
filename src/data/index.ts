import type { Resource, Batch, Combo } from '../types';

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

