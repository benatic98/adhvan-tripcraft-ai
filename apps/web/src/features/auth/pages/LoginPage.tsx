import { useState, type FormEvent } from 'react';
import {
    Alert,
    Box,
    Button,
    Container,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    FlightTakeoff,
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/useAuth';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            setError('Please enter your email address and password.');
            return;
        }

        try {
            setIsSubmitting(true);

            await login({
                email: email.trim(),
                password,
            });

            navigate('/', { replace: true });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ??
                    'Unable to sign in. Please check your credentials.',
                );
            } else {
                setError('Something went wrong. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                py: 4,
            }}
        >
            <Container maxWidth="sm">
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 3, sm: 5 },
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 3,
                    }}
                >
                    <Stack spacing={3} sx={{ alignItems: 'center' }}>
                        <Box
                            sx={{
                                width: 60,
                                height: 60,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 2,
                                bgcolor: 'primary.main',
                                color: 'white',
                            }}
                        >
                            <FlightTakeoff sx={{ fontSize: 32 }} />
                        </Box>

                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                TripCraft AI
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 1 }}>
                                Sign in to manage your travel workspace
                            </Typography>
                        </Box>

                        <Box
                            component="form"
                            onSubmit={handleSubmit}
                            sx={{ width: '100%' }}
                        >
                            <Stack spacing={2.5}>
                                {error && (
                                    <Alert severity="error">
                                        {error}
                                    </Alert>
                                )}

                                <TextField
                                    label="Email address"
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    fullWidth
                                    required
                                    autoComplete="username"
                                    autoFocus
                                />

                                <TextField
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    fullWidth
                                    required
                                    autoComplete="current-password"
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowPassword((value) => !value)}
                                                        edge="end"
                                                        aria-label={
                                                            showPassword
                                                                ? 'Hide password'
                                                                : 'Show password'
                                                        }
                                                    >
                                                        {showPassword
                                                            ? <VisibilityOff />
                                                            : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    fullWidth
                                    disabled={isSubmitting}
                                    sx={{ py: 1.4 }}
                                >
                                    {isSubmitting ? 'Signing in...' : 'Sign In'}
                                </Button>
                            </Stack>
                        </Box>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textAlign: 'center' }}
                        >
                            Secure access for authorised travel agents
                        </Typography>
                    </Stack>
                </Paper>
            </Container>
        </Box>
    );
}
