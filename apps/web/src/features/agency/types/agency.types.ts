export interface Agency {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    website: string | null;
    logoUrl: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateAgencyPayload {
    name?: string;
    email?: string | null;
    phone?: string | null;
    website?: string | null;
    logoUrl?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
}

export interface AgencyApiResponse {
    success: boolean;
    message: string;
    data?: Agency;
}
