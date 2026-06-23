import { createContext, useContext } from 'react';
import type { ReelContextType } from '../types';

export type { ReelContextType };

export const ReelContext = createContext<ReelContextType | null>(null);

export const useReel = () => {
  const context = useContext(ReelContext);
  if (!context) throw new Error('useReel must be used within a ReelProvider');
  return context;
};
