import React, { createContext, useContext, useState, useCallback } from 'react';

interface AppState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
}

interface AppContextType extends AppState {
  toggleSidebar: () => void;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebarCollapse: () => void;
}

const initialState: AppState = {
  sidebarOpen: true,
  sidebarCollapsed: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);

  const toggleSidebar = useCallback(() => {
    setState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen }));
  }, []);

  const openSidebar = useCallback(() => {
    setState(prev => ({ ...prev, sidebarOpen: true }));
  }, []);

  const closeSidebar = useCallback(() => {
    setState(prev => ({ ...prev, sidebarOpen: false }));
  }, []);

  const toggleSidebarCollapse = useCallback(() => {
    setState(prev => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  }, []);

  const value: AppContextType = {
    ...state,
    toggleSidebar,
    openSidebar,
    closeSidebar,
    toggleSidebarCollapse,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export { AppContext };
