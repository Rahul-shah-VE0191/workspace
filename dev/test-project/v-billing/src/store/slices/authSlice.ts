import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { User, LoginCredentials, RegisterData, AuthState } from '@/types';
import { authService } from '@services/auth.service';
import { storageService } from '@services/storage.service';
import { STORAGE_KEYS } from '@config/constants';

// Initialize state from localStorage
const storedUser = storageService.get<User>(STORAGE_KEYS.USER);
const storedAccessToken = storageService.get<string>(STORAGE_KEYS.ACCESS_TOKEN);
const storedRefreshToken = storageService.get<string>(STORAGE_KEYS.REFRESH_TOKEN);

const initialState: AuthState = {
  user: storedUser,
  tokens: storedAccessToken && storedRefreshToken ? {
    accessToken: storedAccessToken,
    refreshToken: storedRefreshToken,
  } : null,
  isAuthenticated: !!storedUser && !!storedAccessToken,
  isLoading: false,
  error: null,
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      storageService.set(STORAGE_KEYS.USER, response.user);
      storageService.set(STORAGE_KEYS.ACCESS_TOKEN, response.tokens.accessToken);
      storageService.set(STORAGE_KEYS.REFRESH_TOKEN, response.tokens.refreshToken);
      return response;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      const response = await authService.register(data);
      storageService.set(STORAGE_KEYS.USER, response.user);
      storageService.set(STORAGE_KEYS.ACCESS_TOKEN, response.tokens.accessToken);
      storageService.set(STORAGE_KEYS.REFRESH_TOKEN, response.tokens.refreshToken);
      return response;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  storageService.remove(STORAGE_KEYS.USER);
  storageService.remove(STORAGE_KEYS.ACCESS_TOKEN);
  storageService.remove(STORAGE_KEYS.REFRESH_TOKEN);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetAuth: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
      });
  },
});

export const { setUser, clearError, resetAuth } = authSlice.actions;
export default authSlice.reducer;
