import { useContext } from 'react';
import { SignalsContext } from './SignalsContext';

export function useSignals() {
  const ctx = useContext(SignalsContext);
  if (!ctx) {
    throw new Error('useSignals must be used within a SignalsProvider');
  }
  return ctx;
}

export default useSignals;
