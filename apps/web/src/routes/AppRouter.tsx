import {
    Navigate,
    Outlet,
    Route,
    Routes,
} from 'react-router-dom';

import { Box, CircularProgress } from '@mui/material';

import { useAuth } from '../features/auth/context/useAuth';
import LoginPage from '../features/auth/pages/LoginPage';
import ProfilePage from '../features/auth/pages/ProfilePage';
import ProtectedRoute from '../features/auth/components/ProtectedRoute';
import DashboardPage from '../features/dashboard/DashboardPage';
import DashboardLayout from '../layouts/DashboardLayout';
import AgencySettingsPage from '../features/agency/pages/AgencySettingsPage';
import AgentsPage from '../features/agents/pages/AgentsPage';

function GuestRoute() {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default function AppRouter() {
    return (
        <Routes>
            <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="agency" element={<AgencySettingsPage />} />
                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />} >
                        <Route path="agents" element={<AgentsPage />} />
                    </Route>
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
