
export type AgentRole = 'AGENT';

export interface Agent {
    id: string;
    agencyId: string;
    fullName: string;
    email: string;
    role: AgentRole;
    isActive: boolean;
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateAgentPayload {
    fullName: string;
    email: string;
    password: string;
}

export interface UpdateAgentPayload {
    fullName?: string;
    email?: string;
}

export interface UpdateAgentStatusPayload {
    isActive: boolean;
}

export interface ResetAgentPasswordPayload {
    password: string;
}

export interface AgentPagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface AgentListResponse {
    data: Agent[];
    pagination: AgentPagination;
}

export interface AgentQueryParams {
    page?: number;
    limit?: number;
    search?: string;
}
