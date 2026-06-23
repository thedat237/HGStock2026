// =====================================================================
// shared.tsx — Barrel re-export file (kept for backward compatibility).
// The monolithic implementation was split into:
//   types/, utils/, data/, context/, components/, pages/
// This file re-exports everything App.tsx (and the page files) rely on.
// =====================================================================
import { Layers, Music, Video, Image, Zap } from 'lucide-react';

// --- Utilities ---
export { cn } from './utils/cn';

// --- Types ---
export type {
  Resource,
  BatchTag,
  Batch,
  Combo,
  ReelContextType,
  ResourceContextType,
} from './types';

// --- Data ---
export {
  AUDIO_THUMBNAIL,
  PROJECTS_LIST,
  DEPARTMENTS_LIST,
  CHANNELS_LIST,
  generateResources,
  MOCK_COMBOS,
  MOCK_BATCHES,
  MANAGED_CHANNELS,
  PROJECT_TREE,
} from './data';

// --- Context ---
export { SidebarContext, useSidebar } from './context/SidebarContext';
export { ReelContext, useReel } from './context/ReelContext';
export {
  ResourceContext,
  useResources,
  ResourceProvider,
} from './context/ResourceContext';

// --- Components ---
export { AvatarStack } from './components/AvatarStack';
export { TargetBadge } from './components/TargetBadge';
export { DropdownFilter } from './components/DropdownFilter';
export { CustomTooltip } from './components/CustomTooltip';
export { BatchCard } from './components/BatchCard';
export { BatchRow } from './components/BatchRow';
export { ComboCard } from './components/ComboCard';
export { ResourceCard } from './components/ResourceCard';
export { VerticalReelCard } from './components/VerticalReelCard';
export { SmartResourceReelModal } from './components/ResourceReelModal';
export { EditNotesModal } from './components/EditNotesModal';
export { GlobalDraftPanel } from './components/GlobalDraftPanel';
export { QuickDraftPanel } from './components/QuickDraftPanel';
export { TreeItem } from './components/TreeItem';
export { ProjectSidebar } from './components/ProjectSidebar';
export { Sidebar } from './components/Sidebar';
export { Layout } from './components/Layout';

// --- Pages ---
export { ChannelDetailView } from './pages/ChannelDetailView';
export { ChannelAudioListView } from './pages/ChannelAudioListView';
export { ChannelVideoListView } from './pages/ChannelVideoListView';
export { DetailView } from './pages/DetailView';

// --- Inline helpers / stubs (kept here for backward compatibility) ---
export const getResourceIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'video': return <Video className="w-3 h-3" />;
    case 'audio': return <Music className="w-3 h-3" />;
    case 'effect': return <Zap className="w-3 h-3" />;
    case 'image': return <Image className="w-3 h-3" />;
    default: return <Layers className="w-3 h-3" />;
  }
};

export const ListHeader = ({ metricFilter }: { metricFilter: string | null }) => null;

export const ThemeStyles = () => null;
