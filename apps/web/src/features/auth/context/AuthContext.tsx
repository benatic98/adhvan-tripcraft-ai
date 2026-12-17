import {
    useCallback,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import {
    authService,
    type AuthUser,
    type LoginPayload,
} from '../../../services/auth.service';

import { AuthContext } from './auth-context';

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
        } catch {
            setUser(null);
        }
    }, []);

    const login = useCallback(async (payload: LoginPayload) => {
        const authenticatedUser = await authService.login(payload);
        setUser(authenticatedUser);
    }, []);

    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } finally {
            setUser(null);
        }
    }, []);

    useEffect(() => {
        let active = true;

        const restoreSession = async () => {
            try {
                await authService.initializeCsrf();

                const currentUser = await authService.getCurrentUser();

                if (active) {
                    setUser(currentUser);
                }
            } catch {
                if (active) {
                    setUser(null);
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        };

        void restoreSession();

        return () => {
            active = false;
        };
    }, []);

    const value = {
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
        refreshUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
