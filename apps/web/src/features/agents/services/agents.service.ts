import api from '../../../services/api';
import type {
    Agent,
    AgentListResponse,
    AgentQueryParams,
    CreateAgentPayload,
    UpdateAgentPayload,
    UpdateAgentStatusPayload,
    ResetAgentPasswordPayload,
} from '../types/agent.types';

export const agentsService = {
    async getAgents(params: AgentQueryParams = {}): Promise<AgentListResponse> {
        const response = await api.get<AgentListResponse>('/users/agents', {
            params,
        });

        return response.data;
    },

    async getAgentById(id: string): Promise<Agent> {
        const response = await api.get<Agent>(`/users/agents/${id}`);
        return response.data;
    },

    async createAgent(payload: CreateAgentPayload): Promise<Agent> {
        const response = await api.post<Agent>('/users/agents', payload);
        return response.data;
    },

    async updateAgent(
        id: string,
        payload: UpdateAgentPayload,
    ): Promise<Agent> {
        const response = await api.patch<Agent>(
            `/users/agents/${id}`,
            payload,
        );

        return response.data;
    },

    async updateAgentStatus(
        id: string,
        payload: UpdateAgentStatusPayload,
    ): Promise<Agent> {
        const response = await api.patch<Agent>(
            `/users/agents/${id}/status`,
            payload,
        );

        return response.data;
    },

    async resetAgentPassword(
        id: string,
        payload: ResetAgentPasswordPayload,
    ): Promise<Agent> {
        const response = await api.patch<Agent>(
            `/users/agents/${id}/reset-password`,
            payload,
        );

        return response.data;
    },
};