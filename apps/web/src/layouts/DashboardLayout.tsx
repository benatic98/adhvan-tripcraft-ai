import {
    AppBar,
    Avatar,
    Box,
    Button,
    Divider,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from '@mui/material';

import {
    DashboardOutlined,
    FlightTakeoff,
    PersonOutlined,
    BusinessOutlined,
    Logout,
    PeopleAltOutlined
} from '@mui/icons-material';

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/context/useAuth';

const drawerWidth = 250;

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            navigate('/login', { replace: true });
        }
    };

    const navigationItems = [
        {
            label: 'Dashboard',
            path: '/',
            icon: <DashboardOutlined />,
        },
        {
            label: 'Profile Settings',
            path: '/profile',
            icon: <PersonOutlined />,
        },
        {
            label: 'Agency Settings',
            path: '/agency',
            icon: <BusinessOutlined />,
        },
        ...(user?.role === 'ADMIN'
            ? [
                {
                    label: 'Agents',
                    path: '/agents',
                    icon: <PeopleAltOutlined />,
                },
            ]
            : []),
    ];

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <AppBar
                position="fixed"
                color="inherit"
                elevation={0}
                sx={{
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Toolbar>
                    <FlightTakeoff color="primary" sx={{ mr: 1.5 }} />
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
                        TripCraft AI
                    </Typography>
                </Toolbar>
            </AppBar>

            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        borderRight: '1px solid',
                        borderColor: 'divider',
                    },
                }}
            >
                <Toolbar />

                <Box sx={{ overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <List>
                        {navigationItems.map((item) => (
                            <ListItemButton
                                key={item.path}
                                component={NavLink}
                                to={item.path}
                                end={item.path === '/'}
                                sx={{
                                    borderRadius: 2,
                                    mb: 0.5,
                                    '&.active': {
                                        bgcolor: 'primary.light',
                                        color: 'primary.main',
                                        '& .MuiListItemIcon-root': {
                                            color: 'primary.main',
                                        },
                                    },
                                }}
                            >
                                <ListItemIcon>{item.icon}</ListItemIcon>
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                    </List>

                    <Box sx={{ mt: 'auto' }}>
                        <Divider sx={{ mb: 2 }} />

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                                {user?.fullName?.charAt(0).toUpperCase() ?? 'U'}
                            </Avatar>

                            <Box sx={{ minWidth: 0 }}>
                                <Typography sx={{ fontWeight: 600 }} noWrap>
                                    {user?.fullName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {user?.role}
                                </Typography>
                            </Box>
                        </Box>

                        <Button
                            fullWidth
                            color="inherit"
                            startIcon={<Logout />}
                            onClick={handleLogout}
                            sx={{ justifyContent: 'flex-start' }}
                        >
                            Sign Out
                        </Button>
                    </Box>
                </Box>
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    bgcolor: 'background.default',
                    minHeight: '100vh',
                    p: { xs: 2, md: 3 },
                }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
}

