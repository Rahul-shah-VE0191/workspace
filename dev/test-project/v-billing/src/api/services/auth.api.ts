import { apiClient } from '../axios';
import { API_ENDPOINTS } from '../endpoints';
import type {
  LoginCredentials,
  RegisterData,
  LoginResponse,
  User,
  ResetPasswordData,
} from '@/types';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials),

  register: (data: RegisterData) =>
    apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.REGISTER, data),

  logout: () => apiClient.post(API_ENDPOINTS.AUTH.LOGOUT),

  getMe: () => apiClient.get<User>(API_ENDPOINTS.AUTH.ME),

  resetPassword: (data: ResetPasswordData) =>
    apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data),
};
