import { api } from '@/shared/lib/api';

export interface AdminClub {
    id: number;
    club_name: string;
    club_slug: string;
    club_desc: string;
}

export interface InviteCode {
    id: number;
    code: string;
    club: number;
    club_name: string;
    created_by: number;
    created_by_username: string;
    created_at: string;
    expires_at: string;
    is_used: boolean;
    used_by?: number;
    used_by_username?: string;
    used_at?: string;
    is_expired: boolean;
}

export interface ClubMember {
    id: number;
    user_id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    status: 'active' | 'pending';
    roles: string[];
    joined: string;
}

export interface JoinClubResponse {
    message: string;
    membership: {
        id: number;
        user: string;
        club: string;
        roles: string[];
        joined: string;
        is_new_member: boolean;
        status_changed: boolean;
        status: string;
    };
}

export interface ClubProject {
    id: number;
    project_name: string;
    project_desc: string;
    club: string;
    archived: boolean;
    members: any[];
    member_count: number;
    completion_percentage?: number;
}

// Get all clubs where the user is an admin
export const getAdminClubs = async (username: string): Promise<{ admin_clubs: AdminClub[] }> => {
    const response = await api.get(`user/${username}/memberships/`);
    const memberships = response.data.club_memberships || [];

    // Filter memberships where user has admin role
    const adminClubs = memberships
        .filter((membership: any) => {
            // Check for exact 'admin' role or roles containing 'admin'
            return membership.roles.some((role: string) =>
                role === 'admin' || role.toLowerCase().includes('admin')
            );
        })
        .map((membership: any) => ({
            id: membership.id,
            club_name: membership.club_name,
            club_slug: membership.club_slug,
            club_desc: '', // This field is not available in the memberships response
        }));
    return { admin_clubs: adminClubs };
};

// Get invite codes for a club
export const getInviteCodes = async (clubSlug: string): Promise<InviteCode[]> => {
    const response = await api.get(`/club/${clubSlug}/invite-codes/`);
    return response.data;
};

// Create a new invite code for a club
export const createInviteCode = async (clubSlug: string): Promise<InviteCode> => {
    const response = await api.post(`/club/${clubSlug}/invite-codes/`, {});
    return response.data;
};

// Join a club using an invite code
export const joinClub = async (inviteCode: string): Promise<JoinClubResponse> => {
    const response = await api.post('/join-club/', { invite_code: inviteCode });
    return response.data;
};

// Get club members for management
export const getClubMembers = async (clubSlug: string): Promise<{ members: ClubMember[] }> => {
    const response = await api.get(`/club/${clubSlug}/members/`);
    return response.data;
};

// Update club member status or roles
export const updateClubMember = async (
    clubSlug: string,
    membershipId: number,
    data: { status?: string; roles?: string[] }
): Promise<ClubMember> => {
    try {
        console.log(`PATCH /club/${clubSlug}/members/${membershipId}/`, data);
        const response = await api.patch(`/club/${clubSlug}/members/${membershipId}/`, data);
        console.log('Update response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating club member:', error);
        throw error;
    }
};

// Get all projects for a club
export const getClubProjects = async (clubSlug: string): Promise<{ projects: ClubProject[] }> => {
    const response = await api.get(`club/${clubSlug}/projects/`);
    return response.data;
};

// Create a new project for a club
export const createClubProject = async (
    clubSlug: string,
    data: { project_name: string; project_desc: string }
): Promise<ClubProject> => {
    const response = await api.post(`club/${clubSlug}/projects/`, data);
    return response.data;
};

// Archive a project
export const archiveProject = async (clubSlug: string, projectId: number): Promise<ClubProject> => {
    const response = await api.patch(`club/${clubSlug}/${projectId}/`, { archived: true });
    return response.data;
};
