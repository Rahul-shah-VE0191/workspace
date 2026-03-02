import { apiClient } from '@api/axios';
import { API_ENDPOINTS } from '@api/endpoints';
import { appConfig } from '@config/app.config';
import { mockLogin, mockRegister } from '@/data/mockData';
import type {
  LoginCredentials,
  RegisterData,
  LoginResponse,
  User,
  ResetPasswordData,
  ChangePasswordData,
} from '@/types';

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    // Use mock data if enabled in config
    if (appConfig.useMockData) {
      return mockLogin(credentials.email, credentials.password);
    }
    
    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  }

  async register(data: RegisterData): Promise<LoginResponse> {
    // Use mock data if enabled in config
    if (appConfig.useMockData) {
      return mockRegister({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      });
    }
    
    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.REGISTER, data);
    return response.data;
  }

  async logout(): Promise<void> {
    // In mock mode, just return - no API call needed
    if (appConfig.useMockData) {
      return;
    }
    
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.REFRESH, {
      refreshToken,
    });
    return response.data;
  }

  async resetPassword(data: ResetPasswordData): Promise<void> {
    // In mock mode, simulate success
    if (appConfig.useMockData) {
      return new Promise((resolve) => setTimeout(resolve, 800));
    }
    
    await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data);
  }

  async changePassword(data: ChangePasswordData): Promise<void> {
    // In mock mode, simulate success
    if (appConfig.useMockData) {
      return new Promise((resolve) => setTimeout(resolve, 800));
    }
    
    await apiClient.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
  }
}

export const authService = new AuthService();

