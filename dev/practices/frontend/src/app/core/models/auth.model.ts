export interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    roles: string[];
    permissions: string[];
    restaurantIds: string[];
    metadata?: {
        address?: any;
        birthdate?: string;
        loyaltyPoints?: number;
    };
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    phone: string;
    password: string;
}

export interface AuthResponse {
    status: string;
    data: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
}
