import { useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    Grid,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { BusinessOutlined, EditOutlined, SaveOutlined } from '@mui/icons-material';

import { useAuth } from '../../auth/context/useAuth';
import { agencyService } from '../services/agency.service';
import type {
    Agency,
    UpdateAgencyPayload,
} from '../types/agency.types';

type AgencyFormData = UpdateAgencyPayload;

const emptyForm: AgencyFormData = {
    name: '',
    email: '',
    phone: '',
    website: '',
    logoUrl: '',
    address: '',
    city: '',
    state: '',
    country: '',
};

export default function AgencySettingsPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const [agency, setAgency] = useState<Agency | null>(null);
    const [form, setForm] = useState<AgencyFormData>(emptyForm);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const loadAgency = async () => {
            try {
                setIsLoading(true);
                setError('');

                const data = await agencyService.getMyAgency();

                setAgency(data);
                setForm({
                    name: data.name ?? '',
                    email: data.email ?? '',
                    phone: data.phone ?? '',
                    website: data.website ?? '',
                    logoUrl: data.logoUrl ?? '',
                    address: data.address ?? '',
                    city: data.city ?? '',
                    state: data.state ?? '',
                    country: data.country ?? '',
                });
            } catch {
                setError('Unable to load agency information. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };

        void loadAgency();
    }, []);

    const handleChange = (field: keyof AgencyFormData, value: string) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleEdit = () => {
        setSuccess('');
        setError('');
        setIsEditing(true);
    };

    const handleCancel = () => {
        if (!agency) return;

        setForm({
            name: agency.name,
            email: agency.email ?? '',
            phone: agency.phone ?? '',
            website: agency.website ?? '',
            logoUrl: agency.logoUrl ?? '',
            address: agency.address ?? '',
            city: agency.city ?? '',
            state: agency.state ?? '',
            country: agency.country ?? '',
        });

        setIsEditing(false);
        setError('');
        setSuccess('');
    };

    const handleSave = async () => {
        setError('');
        setSuccess('');

        if (!form.name?.trim()) {
            setError('Agency name is required.');
            return;
        }

        try {
            setIsSaving(true);

            const payload: UpdateAgencyPayload = {
                name: form.name.trim(),
                email: form.email?.trim() || null,
                phone: form.phone?.trim() || null,
                website: form.website?.trim() || null,
                logoUrl: form.logoUrl?.trim() || null,
                address: form.address?.trim() || null,
                city: form.city?.trim() || null,
                state: form.state?.trim() || null,
                country: form.country?.trim() || null,
            };

            const updatedAgency =
                await agencyService.updateMyAgency(payload);

            setAgency(updatedAgency);
            setForm({
                name: updatedAgency.name,
                email: updatedAgency.email ?? '',
                phone: updatedAgency.phone ?? '',
                website: updatedAgency.website ?? '',
                logoUrl: updatedAgency.logoUrl ?? '',
                address: updatedAgency.address ?? '',
                city: updatedAgency.city ?? '',
                state: updatedAgency.state ?? '',
                country: updatedAgency.country ?? '',
            });

            setIsEditing(false);
            setSuccess('Agency profile updated successfully.');
        } catch {
            setError('Unable to update agency information. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const renderField = (
        label: string,
        field: keyof AgencyFormData,
        options?: { multiline?: boolean; rows?: number },
    ) => (
        <TextField
            fullWidth
            label={label}
            value={form[field] ?? ''}
            onChange={(event) => handleChange(field, event.target.value)}
            disabled={!isEditing || isSaving}
            multiline={options?.multiline}
            rows={options?.rows}
        />
    );

    if (isLoading) {
        return (
            <Box
                sx={{
                    minHeight: 300,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center', mb: 0.5 }}
                >
                    <BusinessOutlined color="primary" sx={{ fontSize: 32 }} />
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Agency Settings
                    </Typography>
                </Stack>

                <Typography color="text.secondary">
                    Manage your agency profile and business information.
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            <Card>
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={2}
                        sx={{
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', sm: 'center' },
                        }}
                    >
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                Business Information
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Your agency's contact and location details.
                            </Typography>
                        </Box>

                        {isAdmin && !isEditing && (
                            <Button
                                variant="outlined"
                                startIcon={<EditOutlined />}
                                onClick={handleEdit}
                            >
                                Edit Agency
                            </Button>
                        )}
                    </Stack>

                    <Divider sx={{ my: 3 }} />

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12 }}>
                            {renderField('Agency Name', 'name')}
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            {renderField('Business Email', 'email')}
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            {renderField('Phone Number', 'phone')}
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            {renderField('Website', 'website')}
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            {renderField('Logo URL', 'logoUrl')}
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            {renderField('Address', 'address', {
                                multiline: true,
                                rows: 2,
                            })}
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            {renderField('City', 'city')}
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            {renderField('State', 'state')}
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            {renderField('Country', 'country')}
                        </Grid>
                    </Grid>

                    {isEditing && (
                        <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{
                                mt: 3,
                                width: '100%',
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                            }}
                        >
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={handleCancel}
                                disabled={isSaving}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="contained"
                                startIcon={
                                    isSaving
                                        ? <CircularProgress size={18} color="inherit" />
                                        : <SaveOutlined />
                                }
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </Stack>
                    )}

                    {!isAdmin && (
                        <Alert severity="info" sx={{ mt: 3 }}>
                            You have read-only access to agency information.
                            Contact your administrator to make changes.
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}
