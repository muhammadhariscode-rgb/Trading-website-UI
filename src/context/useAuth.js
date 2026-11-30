import { useContext } from 'react';
import { AuthContext } from './authContextDef';

const DEFAULT_AUTH_STATE = {
  currentUser: null,
  users: [],
  isAuthModalOpen: false,
  authModalTab: 'login',
  authPromptMessage: '',
  isAccountModalOpen: false,
  toasts: [],
  login: async () => {},
  signup: async () => {},
  demoLogin: () => {},
  logout: () => {},
  resetPassword: async () => {},
  updateProfile: async () => {},
  openAuthModal: () => {},
  closeAuthModal: () => {},
  setIsAccountModalOpen: () => {},
  addToast: () => {},
  removeToast: () => {}
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    console.warn('[useAuth] Called outside AuthProvider, returning fallback state.');
    return DEFAULT_AUTH_STATE;
  }
  return ctx;
}

export default useAuth;
