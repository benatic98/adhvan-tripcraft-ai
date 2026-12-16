import api from '../../../services/api';
import type {
    Agency,
    UpdateAgencyPayload,
} from '../types/agency.types';

export const agencyService = {
    async getMyAgency(): Promise<Agency> {
        const response = await api.get<Agency>('/agencies/me');
        return response.data;
    },

    async updateMyAgency(
        payload: UpdateAgencyPayload,
    ): Promise<Agency> {
        const response = await api.patch<Agency>(
            '/agencies/me',
            payload,
        );

        return response.data;
    },
};
