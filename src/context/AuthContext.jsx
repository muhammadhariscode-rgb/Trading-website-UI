import React, { useState, useEffect } from 'react';
import { AuthContext } from './authContextDef';

const DEFAULT_USERS = [
  {
    id: 'usr_demo_1',
    name: 'Alex Vance',
    email: 'demo@sharkstruefind.com',
    password: 'trade123',
    accountNumber: 'STF-892410',
    tier: 'PRO TRADER',
    balance: 128450.00,
    buyingPower: 256900.00,
    unrealizedPnL: 3420.50,
    role: 'Verified Institutional',
    joinedDate: 'Jan 2025',
    twoFactorEnabled: true,
    phone: '+1 (555) 382-9104',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&crop=faces'
  },
  {
    id: 'usr_demo_2',
    name: 'Sarah Jenkins',
    email: 'sarah@sharkstruefind.com',
    password: 'trade123',
    accountNumber: 'STF-771902',
    tier: 'ELITE VIP',
    balance: 485200.00,
    buyingPower: 970400.00,
    unrealizedPnL: 12850.00,
    role: 'Quantitative Fund Manager',
    joinedDate: 'Nov 2024',
    twoFactorEnabled: true,
    phone: '+1 (555) 749-1120',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&h=120&fit=crop&crop=faces'
  }
];

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    try {
      const stored = localStorage.getItem('stf_users') || localStorage.getItem('nexus_trader_users');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading stored users:', e);
    }
    return DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('stf_current_user') || localStorage.getItem('nexus_current_user');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading current user session:', e);
    }
    // Default to guest (null) so user clearly sees Login / Register buttons
    return null;
  });

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authPromptMessage, setAuthPromptMessage] = useState('');

  // Account Settings Modal State
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  // Toast Notification State
  const [toasts, setToasts] = useState([]);

  // Save users to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem('stf_users', JSON.stringify(users));
      localStorage.setItem('nexus_trader_users', JSON.stringify(users));
    } catch (e) {
      console.error('Failed to sync users to storage:', e);
    }
  }, [users]);

  // Save currentUser to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('stf_current_user', JSON.stringify(currentUser));
        localStorage.setItem('nexus_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('stf_current_user');
        localStorage.removeItem('nexus_current_user');
      }
    } catch (e) {
      console.error('Failed to sync current user session:', e);
    }
  }, [currentUser]);

  // Toast helper
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Open modal with specific tab and optional trigger prompt
  const openAuthModal = (tab = 'login', prompt = '') => {
    setAuthModalTab(tab);
    setAuthPromptMessage(prompt);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthPromptMessage('');
  };

  // Login handler
  const login = async (email, password, rememberMe = true) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // Check credentials against registered users
    const matched = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPass
    );

    if (!matched) {
      throw new Error('Invalid email or password. Please verify your credentials or use the demo login.');
    }

    if (rememberMe) {
      localStorage.setItem('stf_remember_me', 'true');
    } else {
      localStorage.removeItem('stf_remember_me');
    }

    setCurrentUser(matched);
    closeAuthModal();
    addToast(`Welcome back, ${matched.name}! Active portfolio: $${matched.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 'success');
    return matched;
  };

  // Register / Signup handler
  const signup = async ({ name, email, password, phone }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanPass = password.trim();

    if (!cleanName || cleanName.length < 2) {
      throw new Error('Please enter a valid full name (minimum 2 characters).');
    }

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      throw new Error('Please enter a valid email address.');
    }

    if (!cleanPass || cleanPass.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const newUser = {
      id: `usr_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: cleanPass,
      phone: phone?.trim() || '+1 (555) 000-0000',
      accountNumber: `STF-${randomNum}`,
      tier: 'PRO TRADER',
      balance: 100000.00, // Starting simulated paper trade balance
      buyingPower: 200000.00,
      unrealizedPnL: 0.00,
      role: 'Standard Trader',
      joinedDate: 'Just Now',
      twoFactorEnabled: false,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}&backgroundColor=0284c7,2563eb,4f46e5`
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    closeAuthModal();
    addToast(`Account created successfully! Welcome to Sharks TrueFind, ${newUser.name}. Paper trading balance of $100,000.00 credited.`, 'success');
    return newUser;
  };

  // Quick 1-Click Demo Login
  const demoLogin = (email = 'demo@sharkstruefind.com') => {
    const demo = users.find((u) => u.email === email || (email.startsWith('demo') && u.email.startsWith('demo')) || (email.startsWith('sarah') && u.email.startsWith('sarah'))) || DEFAULT_USERS[0];
    setCurrentUser(demo);
    closeAuthModal();
    addToast(`Logged in as ${demo.name} (${demo.tier}). Ready to trade.`, 'info');
  };

  // Logout handler
  const logout = () => {
    const oldName = currentUser?.name || 'Trader';
    setCurrentUser(null);
    setIsAccountModalOpen(false);
    addToast(`Goodbye ${oldName}! You have been securely logged out.`, 'info');
  };

  // Reset password simulation
  const resetPassword = async (email, newPassword = 'trade' + Math.floor(100 + Math.random() * 900)) => {
    const cleanEmail = email.trim().toLowerCase();
    const userIndex = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    if (userIndex === -1) {
      throw new Error('No registered account found with this email address.');
    }

    const updated = [...users];
    updated[userIndex] = { ...updated[userIndex], password: newPassword };
    setUsers(updated);

    if (currentUser && currentUser.email.toLowerCase() === cleanEmail) {
      setCurrentUser(updated[userIndex]);
    }

    addToast(`Password for ${cleanEmail} has been reset to: ${newPassword}`, 'success');
    return newPassword;
  };

  // Update profile
  const updateProfile = (updatedFields) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updatedFields };
    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    addToast('Profile & security preferences updated successfully.', 'success');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAuthModalOpen,
        authModalTab,
        authPromptMessage,
        isAccountModalOpen,
        toasts,
        login,
        signup,
        demoLogin,
        logout,
        resetPassword,
        updateProfile,
        openAuthModal,
        closeAuthModal,
        setIsAccountModalOpen,
        addToast,
        removeToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };
export { useAuth } from './useAuth';

