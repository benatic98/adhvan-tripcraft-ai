import api from './api';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthUser {
    id: string;
    agencyId: string;
    fullName: string;
    email: string;
    role: 'ADMIN' | 'AGENT';
}

export interface AuthResponse {
    success: boolean;
    message: string;
    user: AuthUser;
}

interface ApiResponse {
    success: boolean;
    message: string;
}

export interface EmailVerificationRequestResponse extends ApiResponse {
    expiresIn: number;
    resendAvailableIn: number;
}

export const authService = {
    async initializeCsrf(): Promise<void> {
        await api.get<ApiResponse>('/auth/csrf');
    },

    async login(payload: LoginPayload): Promise<AuthUser> {
        await this.initializeCsrf();

        const response = await api.post<AuthResponse>(
            '/auth/login',
            payload,
        );

        return response.data.user;
    },

    async getCurrentUser(): Promise<AuthUser> {
        const response = await api.get<AuthResponse>('/auth/me');

        return response.data.user;
    },

    async logout(): Promise<void> {
        await this.initializeCsrf();
        await api.post<ApiResponse>('/auth/logout');
    },

    async requestEmailVerification(
        email: string,
    ): Promise<EmailVerificationRequestResponse> {
        await this.initializeCsrf();

        const response = await api.post<EmailVerificationRequestResponse>(
            '/users/me/email-verification/request',
            { email },
        );

        return response.data;
    },

    async verifyEmailOtp(otp: string): Promise<ApiResponse> {
        await this.initializeCsrf();

        const response = await api.post<ApiResponse>(
            '/users/me/email-verification/verify',
            { otp },
        );

        return response.data;
    },
};
