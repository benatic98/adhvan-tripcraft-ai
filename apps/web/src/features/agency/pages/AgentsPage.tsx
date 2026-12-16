import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { agentsService } from '../services/agents.service';

export default function AgentsPage() {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const limit = 10;

    const {
        data,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ['agents', page, limit, search],
        queryFn: () =>
            agentsService.getAgents({
                page,
                limit,
                search: search.trim() || undefined,
            }),
    });

    const agents = data?.data ?? [];
    const pagination = data?.pagination;

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    return (
        <Box>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{
                    mb: 3,
                    justifyContent: 'space-between',
                    alignItems: { xs: 'stretch', sm: 'center' },
                }}
            >
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        Agent Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage your agency agents and their account status.
                    </Typography>
                </Box>

                <Button variant="contained">
                    Add Agent
                </Button>
            </Stack>

            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Search agents"
                    placeholder="Search by name or email"
                    value={search}
                    onChange={(event) =>
                        handleSearchChange(event.target.value)
                    }
                />
            </Paper>

            {isError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error instanceof Error
                        ? error.message
                        : 'Unable to load agents.'}
                </Alert>
            )}

            <Paper variant="outlined">
                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            py: 6,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Agent</TableCell>
                                        <TableCell>Email</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Last Login</TableCell>
                                        <TableCell align="right">
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {agents.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                align="center"
                                            >
                                                <Typography
                                                    color="text.secondary"
                                                    sx={{ py: 3 }}
                                                >
                                                    No agents found.
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        agents.map((agent) => (
                                            <TableRow
                                                key={agent.id}
                                                hover
                                            >
                                                <TableCell>
                                                    <Typography sx={{ fontWeight: 600 }}>
                                                        {agent.fullName}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    {agent.email}
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        label={
                                                            agent.isActive
                                                                ? 'Active'
                                                                : 'Inactive'
                                                        }
                                                        color={
                                                            agent.isActive
                                                                ? 'success'
                                                                : 'default'
                                                        }
                                                    />
                                                </TableCell>

                                                <TableCell>
                                                    {agent.lastLoginAt
                                                        ? new Date(
                                                            agent.lastLoginAt,
                                                        ).toLocaleString()
                                                        : 'Never'}
                                                </TableCell>

                                                <TableCell align="right">
                                                    <Button
                                                        size="small"
                                                        disabled
                                                    >
                                                        Manage
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Stack
                            direction="row"
                            spacing={2}
                            sx={{
                                p: 2,
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Total agents: {pagination?.total ?? 0}
                            </Typography>

                            <Stack direction="row" spacing={1}>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => p - 1)}
                                >
                                    Previous
                                </Button>

                                <Typography
                                    variant="body2"
                                    sx={{
                                        alignSelf: 'center',
                                        minWidth: 70,
                                        textAlign: 'center',
                                    }}
                                >
                                    {page} / {pagination?.totalPages ?? 1}
                                </Typography>

                                <Button
                                    size="small"
                                    variant="outlined"
                                    disabled={
                                        page >= (pagination?.totalPages ?? 1)
                                    }
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    Next
                                </Button>
                            </Stack>
                        </Stack>
                    </>
                )}
            </Paper>
        </Box>
    );
}