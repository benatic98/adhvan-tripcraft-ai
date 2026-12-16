import { useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {
    EditOutlined,
    EmailOutlined,
    VerifiedOutlined,
} from '@mui/icons-material';
import { useAuth } from '../context/useAuth';
import { authService } from '../../../services/auth.service';

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();

    const [editingEmail, setEditingEmail] = useState(false);
    const [newEmail, setNewEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [resendSeconds, setResendSeconds] = useState(0);
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timer = window.setTimeout(() => {
            setResendSeconds((seconds) => seconds - 1);
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [resendSeconds]);

    const getErrorMessage = (err: unknown): string => {
        const response = (
            err as {
                response?: {
                    data?: {
                        message?: string | string[];
                    };
                };
            }
        ).response?.data?.message;

        if (Array.isArray(response)) {
            return response.join(', ');
        }

        return response || 'Something went wrong. Please try again.';
    };

    const handleRequestOtp = async () => {
        setError('');
        setSuccess('');

        const email = newEmail.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        if (email === user?.email.toLowerCase()) {
            setError('Please enter a different email address.');
            return;
        }

        try {
            setLoading(true);

            const response =
                await authService.requestEmailVerification(email);

            setOtpSent(true);
            setOtp('');
            setResendSeconds(response.resendAvailableIn);
            setSuccess('Verification OTP sent successfully. Please check your new email address.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        setError('');
        setSuccess('');

        if (!/^\d{6}$/.test(otp)) {
            setError('Please enter the valid 6-digit OTP.');
            return;
        }

        try {
            setVerifying(true);

            await authService.verifyEmailOtp(otp);

            await refreshUser();

            setEditingEmail(false);
            setOtpSent(false);
            setNewEmail('');
            setOtp('');
            setResendSeconds(0);
            setSuccess('Your email address has been updated successfully.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setVerifying(false);
        }
    };

    const handleCancel = () => {
        setEditingEmail(false);
        setNewEmail('');
        setOtp('');
        setOtpSent(false);
        setResendSeconds(0);
        setError('');
        setSuccess('');
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
                Profile Settings
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Manage your account information and security settings.
            </Typography>

            <Card>
                <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }} gutterBottom>
                        Account Information
                    </Typography>

                    <Stack spacing={2.5}>
                        <Box>
                            <Typography color="text.secondary" variant="body2">
                                Full Name
                            </Typography>
                            <Typography>{user?.fullName}</Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary" variant="body2">
                                Email Address
                            </Typography>

                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1}
                                sx={{
                                    alignItems: { xs: 'flex-start', sm: 'center' },
                                }}
                            >
                                <Typography>{user?.email}</Typography>

                                {!editingEmail && (
                                    <Button
                                        size="small"
                                        startIcon={<EditOutlined />}
                                        onClick={() => {
                                            setEditingEmail(true);
                                            setNewEmail('');
                                            setError('');
                                            setSuccess('');
                                        }}
                                    >
                                        Change Email
                                    </Button>
                                )}
                            </Stack>
                        </Box>

                        <Box>
                            <Typography color="text.secondary" variant="body2">
                                Role
                            </Typography>
                            <Typography>{user?.role}</Typography>
                        </Box>
                    </Stack>

                    {success && (
                        <Alert severity="success" sx={{ mt: 3 }}>
                            {success}
                        </Alert>
                    )}

                    {editingEmail && (
                        <>
                            <Divider sx={{ my: 3 }} />

                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 2 }}
                            >
                                Change Email Address
                            </Typography>

                            <Stack spacing={2}>
                                {!otpSent ? (
                                    <>
                                        <TextField
                                            fullWidth
                                            label="New Email Address"
                                            type="email"
                                            value={newEmail}
                                            onChange={(event) =>
                                                setNewEmail(event.target.value)
                                            }
                                            disabled={loading}
                                            required
                                        />

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            A verification OTP will be sent to
                                            your new email address.
                                        </Typography>

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                        >
                                            <Button
                                                variant="contained"
                                                startIcon={
                                                    loading ? (
                                                        <CircularProgress
                                                            size={18}
                                                            color="inherit"
                                                        />
                                                    ) : (
                                                        <EmailOutlined />
                                                    )
                                                }
                                                onClick={handleRequestOtp}
                                                disabled={loading}
                                            >
                                                {loading
                                                    ? 'Sending...'
                                                    : 'Send Verification OTP'}
                                            </Button>

                                            <Button
                                                color="inherit"
                                                onClick={handleCancel}
                                                disabled={loading}
                                            >
                                                Cancel
                                            </Button>
                                        </Stack>
                                    </>
                                ) : (
                                    <>
                                        <Alert severity="info">
                                            Enter the 6-digit OTP sent to{' '}
                                            <strong>{newEmail}</strong>.
                                        </Alert>

                                        <TextField
                                            fullWidth
                                            label="Verification OTP"
                                            placeholder="Enter 6-digit OTP"
                                            value={otp}
                                            onChange={(event) =>
                                                setOtp(
                                                    event.target.value
                                                        .replace(/\D/g, '')
                                                        .slice(0, 6),
                                                )
                                            }
                                            slotProps={{
                                                htmlInput: {
                                                    maxLength: 6,
                                                    inputMode: 'numeric',
                                                },
                                            }}
                                        />

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            useFlexGap
                                            sx={{
                                                flexWrap: 'wrap',
                                            }}
                                        >
                                            <Button
                                                variant="contained"
                                                startIcon={
                                                    verifying ? (
                                                        <CircularProgress
                                                            size={18}
                                                            color="inherit"
                                                        />
                                                    ) : (
                                                        <VerifiedOutlined />
                                                    )
                                                }
                                                onClick={handleVerifyOtp}
                                                disabled={
                                                    verifying || otp.length !== 6
                                                }
                                            >
                                                {verifying
                                                    ? 'Verifying...'
                                                    : 'Verify OTP'}
                                            </Button>

                                            <Button
                                                variant="outlined"
                                                onClick={handleRequestOtp}
                                                disabled={
                                                    loading ||
                                                    resendSeconds > 0
                                                }
                                            >
                                                {resendSeconds > 0
                                                    ? `Resend in ${resendSeconds}s`
                                                    : 'Resend OTP'}
                                            </Button>

                                            <Button
                                                color="inherit"
                                                onClick={handleCancel}
                                                disabled={verifying}
                                            >
                                                Cancel
                                            </Button>
                                        </Stack>
                                    </>
                                )}

                                {error && (
                                    <Alert severity="error">
                                        {error}
                                    </Alert>
                                )}
                            </Stack>
                        </>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}
