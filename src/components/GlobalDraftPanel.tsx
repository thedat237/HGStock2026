import { AnimatePresence } from 'motion/react';
import { useResources } from '../context/ResourceContext';
import { QuickDraftPanel } from './QuickDraftPanel';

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
