import { useContext } from 'react';
import { SignalsContext } from './signalsContextDef';

const DEFAULT_SIGNALS_STATE = {
  bookmarks: ['TSLA'],
  signals: {},
  isAdminModalOpen: false,
  selectedAssetForAdmin: 'TSLA',
  setIsAdminModalOpen: () => {},
  setSelectedAssetForAdmin: () => {},
  toggleBookmark: () => {},
  isBookmarked: () => false,
  dispatchAdminSignal: () => {},
  revokeAdminSignal: () => {},
  toggleSignalAction: () => {}
};

export function useSignals() {
  const ctx = useContext(SignalsContext);
  if (!ctx) {
    console.warn('[useSignals] Called outside SignalsProvider, returning fallback state.');
    return DEFAULT_SIGNALS_STATE;
  }
  return ctx;
}

export default useSignals;
