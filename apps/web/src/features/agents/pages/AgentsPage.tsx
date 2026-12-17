
import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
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
import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { agentsService } from '../services/agents.service';
import type { Agent } from '../types/agent.types';

interface AgentForm {
    fullName: string;
    email: string;
    password: string;
}

const initialForm: AgentForm = {
    fullName: '',
    email: '',
    password: '',
};

export default function AgentsPage() {
    const queryClient = useQueryClient();

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    // Add Agent state
    const [openDialog, setOpenDialog] = useState(false);
    const [form, setForm] = useState<AgentForm>(initialForm);
    const [formError, setFormError] = useState('');

    // Manage Agent state
    const [manageOpen, setManageOpen] = useState(false);
    const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        fullName: '',
        email: '',
    });
    const [manageError, setManageError] = useState('');
    const [statusDialogAgent, setStatusDialogAgent] = useState<Agent | null>(null);
    const limit = 10;

    // Agent list query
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

    // Selected agent query
    const {
        data: selectedAgent,
        isLoading: isAgentLoading,
        isError: isAgentError,
    } = useQuery({
        queryKey: ['agent', selectedAgentId],
        queryFn: () => agentsService.getAgentById(selectedAgentId!),
        enabled: manageOpen && !!selectedAgentId,
    });

    // Create agent mutation
    const createAgentMutation = useMutation({
        mutationFn: agentsService.createAgent,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['agents'],
            });

            setForm(initialForm);
            setFormError('');
            setOpenDialog(false);
            setPage(1);
        },

        onError: (error: unknown) => {
            setFormError(
                error instanceof Error
                    ? error.message
                    : 'Unable to create agent. Please try again.',
            );
        },
    });

    // Update agent mutation
    const updateAgentMutation = useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: {
                fullName: string;
                email: string;
            };
        }) => agentsService.updateAgent(id, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['agents'],
            });

            await queryClient.invalidateQueries({
                queryKey: ['agent', selectedAgentId],
            });

            setManageOpen(false);
            setSelectedAgentId(null);
            setManageError('');
        },

        onError: (error: unknown) => {
            setManageError(
                error instanceof Error
                    ? error.message
                    : 'Unable to update agent.',
            );
        },
    });

    const agents = data?.data ?? [];
    const pagination = data?.pagination;

    // Search
    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    // Add Agent handlers
    const handleCloseDialog = () => {
        if (createAgentMutation.isPending) return;

        setOpenDialog(false);
        setForm(initialForm);
        setFormError('');
    };

    const handleCreateAgent = () => {
        setFormError('');

        if (!form.fullName.trim()) {
            setFormError('Please enter the agent name.');
            return;
        }

        if (!form.email.trim()) {
            setFormError('Please enter the email address.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(form.email.trim())) {
            setFormError('Please enter a valid email address.');
            return;
        }

        if (form.password.length < 12) {
            setFormError('Password must contain at least 12 characters.');
            return;
        }

        createAgentMutation.mutate({
            fullName: form.fullName.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
        });
    };

    // Manage Agent handlers
    const handleOpenManage = (agent: Agent) => {
        setSelectedAgentId(agent.id);
        setEditForm({
            fullName: agent.fullName,
            email: agent.email,
        });
        setManageError('');
        setManageOpen(true);
    };

    const handleCloseManage = () => {
        if (updateAgentMutation.isPending) return;

        setManageOpen(false);
        setSelectedAgentId(null);
        setManageError('');
    };

    // Update agent status mutation
    const updateAgentStatusMutation = useMutation({
        mutationFn: ({
            id,
            isActive,
        }: {
            id: string;
            isActive: boolean;
        }) =>
            agentsService.updateAgentStatus(id, { isActive }),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['agents'],
            });
        },
    });

    const handleUpdateAgent = () => {
        setManageError('');

        if (!selectedAgentId) return;

        if (!editForm.fullName.trim()) {
            setManageError('Please enter the agent name.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(editForm.email.trim())) {
            setManageError('Please enter a valid email address.');
            return;
        }

        updateAgentMutation.mutate({
            id: selectedAgentId,
            payload: {
                fullName: editForm.fullName.trim(),
                email: editForm.email.trim().toLowerCase(),
            },
        });

    };

    const handleToggleAgentStatus = (agent: Agent) => {
        setStatusDialogAgent(agent);
    };

    const handleConfirmAgentStatus = () => {
        if (!statusDialogAgent) return;

        updateAgentStatusMutation.mutate({
            id: statusDialogAgent.id,
            isActive: !statusDialogAgent.isActive,
        }, {
            onSuccess: () => {
                setStatusDialogAgent(null);
            },
        });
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

                <Button
                    variant="contained"
                    onClick={() => setOpenDialog(true)}
                >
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
                        <TableContainer sx={{ overflowX: 'auto' }}>
                            <Table
                                sx={{
                                    minWidth: 850,
                                    '& .MuiTableCell-root': {
                                        py: 1.75,
                                        borderBottom: '1px solid',
                                        borderColor: 'divider',
                                    },
                                    '& .MuiTableHead-root .MuiTableCell-root': {
                                        fontWeight: 700,
                                        color: 'text.secondary',
                                        backgroundColor: 'background.default',
                                    },
                                }}
                            >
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
                                                    <Typography
                                                        sx={{ fontWeight: 600 }}
                                                    >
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


                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        verticalAlign: 'middle',
                                                        whiteSpace: 'nowrap',
                                                        minWidth: 210,
                                                    }}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        spacing={1}
                                                        sx={{ justifyContent: 'flex-end' }}
                                                    >
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() => handleOpenManage(agent)}
                                                            sx={{
                                                                minWidth: 76,
                                                                textTransform: 'none',
                                                            }}
                                                        >
                                                            Manage
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color={agent.isActive ? 'error' : 'success'}
                                                            variant="outlined"
                                                            disabled={updateAgentStatusMutation.isPending}
                                                            onClick={() => handleToggleAgentStatus(agent)}
                                                            sx={{
                                                                minWidth: 96,
                                                                textTransform: 'none',
                                                            }}
                                                        >
                                                            {agent.isActive ? 'Deactivate' : 'Activate'}
                                                        </Button>
                                                    </Stack>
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

            {/* Add Agent Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Add New Agent
                </DialogTitle>

                <DialogContent>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3 }}
                    >
                        Create an agent account for your agency.
                    </Typography>

                    <Stack
                        component="form"
                        id="create-agent-form"
                        spacing={2}
                        onSubmit={(event) => {
                            event.preventDefault();
                            handleCreateAgent();
                        }}
                    >
                        <TextField
                            fullWidth
                            required
                            label="Full Name"
                            placeholder="Enter agent name"
                            value={form.fullName}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    fullName: event.target.value,
                                })
                            }
                            disabled={createAgentMutation.isPending}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Email Address"
                            type="email"
                            placeholder="agent@example.com"
                            value={form.email}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    email: event.target.value,
                                })
                            }
                            disabled={createAgentMutation.isPending}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Password"
                            type="password"
                            placeholder="Minimum 12 characters"
                            value={form.password}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    password: event.target.value,
                                })
                            }
                            helperText="Use at least 12 characters."
                            disabled={createAgentMutation.isPending}
                        />

                        <Alert severity="info">
                            The account role will automatically be assigned
                            as AGENT and linked to your agency.
                        </Alert>

                        {formError && (
                            <Alert severity="error">
                                {formError}
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        color="inherit"
                        onClick={handleCloseDialog}
                        disabled={createAgentMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        form="create-agent-form"
                        variant="contained"
                        disabled={createAgentMutation.isPending}
                    >
                        {createAgentMutation.isPending ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            'Create Agent'
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Manage Agent Dialog */}
            <Dialog
                open={manageOpen}
                onClose={handleCloseManage}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Manage Agent
                </DialogTitle>

                <DialogContent>
                    {isAgentLoading ? (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                py: 5,
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    ) : isAgentError || !selectedAgent ? (
                        <Alert severity="error">
                            Unable to load agent details.
                        </Alert>
                    ) : (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label="Full Name"
                                value={editForm.fullName}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        fullName: event.target.value,
                                    })
                                }
                                disabled={updateAgentMutation.isPending}
                            />

                            <TextField
                                fullWidth
                                label="Email Address"
                                type="email"
                                value={editForm.email}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        email: event.target.value,
                                    })
                                }
                                disabled={updateAgentMutation.isPending}
                            />

                            <Alert severity="info">
                                Role: AGENT
                            </Alert>

                            {manageError && (
                                <Alert severity="error">
                                    {manageError}
                                </Alert>
                            )}
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        color="inherit"
                        onClick={handleCloseManage}
                        disabled={updateAgentMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleUpdateAgent}
                        disabled={
                            isAgentLoading ||
                            isAgentError ||
                            !selectedAgent ||
                            updateAgentMutation.isPending
                        }
                    >
                        {updateAgentMutation.isPending ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            'Save Changes'
                        )}
                    </Button>
                </DialogActions>
            </Dialog>


            {/* Agent Status Confirmation Dialog */}
            <Dialog
                open={Boolean(statusDialogAgent)}
                onClose={() => {
                    if (!updateAgentStatusMutation.isPending) {
                        setStatusDialogAgent(null);
                    }
                }}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {statusDialogAgent?.isActive
                        ? 'Deactivate Agent'
                        : 'Activate Agent'}
                </DialogTitle>

                <DialogContent>
                    <Typography variant="body1">
                        Are you sure you want to{' '}
                        <strong>
                            {statusDialogAgent?.isActive
                                ? 'deactivate'
                                : 'activate'}
                        </strong>{' '}
                        this agent?
                    </Typography>

                    {statusDialogAgent && (
                        <Box
                            sx={{
                                mt: 2,
                                p: 2,
                                borderRadius: 2,
                                bgcolor: 'action.hover',
                            }}
                        >
                            <Typography sx={{ fontWeight: 600 }}>
                                {statusDialogAgent.fullName}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {statusDialogAgent.email}
                            </Typography>
                        </Box>
                    )}

                    <Alert
                        severity={statusDialogAgent?.isActive ? 'warning' : 'info'}
                        sx={{ mt: 2 }}
                    >
                        {statusDialogAgent?.isActive
                            ? 'This agent will lose access to their account.'
                            : 'This agent will regain access to their account.'}
                    </Alert>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        color="inherit"
                        onClick={() => setStatusDialogAgent(null)}
                        disabled={updateAgentStatusMutation.isPending}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        color={statusDialogAgent?.isActive ? 'error' : 'success'}
                        onClick={handleConfirmAgentStatus}
                        disabled={updateAgentStatusMutation.isPending}
                    >
                        {updateAgentStatusMutation.isPending ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : statusDialogAgent?.isActive ? (
                            'Deactivate'
                        ) : (
                            'Activate'
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
}
