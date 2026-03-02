import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Modal {
  id: string;
  isOpen: boolean;
  data?: unknown;
}

interface UiState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  modals: Modal[];
  isLoading: boolean;
  globalError: string | null;
}

const initialState: UiState = {
  sidebarOpen: true,
  sidebarCollapsed: false,
  modals: [],
  isLoading: false,
  globalError: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    toggleSidebarCollapse: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    openModal: (state, action: PayloadAction<{ id: string; data?: unknown }>) => {
      const existingModal = state.modals.find((m) => m.id === action.payload.id);
      if (existingModal) {
        existingModal.isOpen = true;
        existingModal.data = action.payload.data;
      } else {
        state.modals.push({
          id: action.payload.id,
          isOpen: true,
          data: action.payload.data,
        });
      }
    },
    closeModal: (state, action: PayloadAction<string>) => {
      const modal = state.modals.find((m) => m.id === action.payload);
      if (modal) {
        modal.isOpen = false;
        modal.data = undefined;
      }
    },
    closeAllModals: (state) => {
      state.modals.forEach((modal) => {
        modal.isOpen = false;
        modal.data = undefined;
      });
    },
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setGlobalError: (state, action: PayloadAction<string | null>) => {
      state.globalError = action.payload;
    },
    clearGlobalError: (state) => {
      state.globalError = null;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapse,
  openModal,
  closeModal,
  closeAllModals,
  setGlobalLoading,
  setGlobalError,
  clearGlobalError,
} = uiSlice.actions;

export default uiSlice.reducer;
