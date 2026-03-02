import { Injectable } from '@angular/core';

export interface StoredUserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
  id: string;
}

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_DATA_KEY = 'user_data';
  private readonly USER_ID_KEY = 'user_id';
  private readonly USER_ROLE_KEY = 'user_role';
  private readonly USER_NAME_KEY = 'user_name';
  private readonly USER_EMAIL_KEY = 'user_email';

  /**
   * Store authentication token
   */
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Store user data after login
   */
  setUserData(user: StoredUserData): void {
    try {
      localStorage.setItem(this.USER_DATA_KEY, JSON.stringify(user));
      localStorage.setItem(this.USER_ID_KEY, user._id);
      localStorage.setItem(this.USER_ROLE_KEY, user.role);
      localStorage.setItem(this.USER_NAME_KEY, user.name);
      localStorage.setItem(this.USER_EMAIL_KEY, user.email);
      
      console.log('User data stored successfully:', {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        lastLogin: user.lastLogin
      });
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  }

  /**
   * Get stored user data
   */
  getUserData(): StoredUserData | null {
    debugger
    try {
      const userData = localStorage.getItem(this.USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Get user ID
   */
  getUserId(): string | null {
    return localStorage.getItem(this.USER_ID_KEY);
  }

  /**
   * Get user role
   */
  getUserRole(): string | null {
    return localStorage.getItem(this.USER_ROLE_KEY);
  }

  /**
   * Get user name
   */
  getUserName(): string | null {
    return localStorage.getItem(this.USER_NAME_KEY);
  }

  /**
   * Get user email
   */
  getUserEmail(): string | null {
    return localStorage.getItem(this.USER_EMAIL_KEY);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(this.getToken() && this.getUserData());
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    return this.getUserRole() === role;
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Clear all authentication data
   */
  clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_DATA_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    localStorage.removeItem(this.USER_ROLE_KEY);
    localStorage.removeItem(this.USER_NAME_KEY);
    localStorage.removeItem(this.USER_EMAIL_KEY);
    
    console.log('Authentication data cleared from localStorage');
  }

  /**
   * Update specific user field
   */
  updateUserField(field: keyof StoredUserData, value: string | boolean | null): void {
    const userData = this.getUserData();
    if (userData) {
      (userData as any)[field] = value;
      this.setUserData(userData);
    }
  }

  /**
   * Get all stored keys for debugging
   */
  getAllAuthKeys(): { [key: string]: string | null } {
    return {
      token: this.getToken(),
      userId: this.getUserId(),
      userRole: this.getUserRole(),
      userName: this.getUserName(),
      userEmail: this.getUserEmail(),
      userData: localStorage.getItem(this.USER_DATA_KEY)
    };
  }
}
