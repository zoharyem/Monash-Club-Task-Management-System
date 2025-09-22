import { useState, useEffect } from 'react';
import { getClubMembers, updateClubMember, ClubMember } from '../api/clubAdminApi';

export const useClubMembers = (clubSlug: string) => {
    const [members, setMembers] = useState<ClubMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);

    const fetchMembers = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getClubMembers(clubSlug);
            setMembers(response.members || []);
        } catch (err: any) {
            if (err?.response?.status === 403) {
                setError('You do not have admin permissions for this club');
            } else {
                setError(err instanceof Error ? err.message : 'Failed to fetch club members');
            }
        } finally {
            setLoading(false);
        }
    };

    const updateMember = async (membershipId: number, data: { status?: string; roles?: string[] }) => {
        try {
            setUpdating(true);
            setError(null);
            console.log('Updating member:', membershipId, data);
            const updatedMember = await updateClubMember(clubSlug, membershipId, data);
            console.log('Updated member response:', updatedMember);
            setMembers(prev =>
                prev.map(member =>
                    member.id === membershipId ? updatedMember : member
                )
            );
            return updatedMember;
        } catch (err) {
            console.error('Error updating member:', err);
            setError(err instanceof Error ? err.message : 'Failed to update member');
            throw err;
        } finally {
            setUpdating(false);
        }
    };

    const approveMember = async (membershipId: number) => {
        return updateMember(membershipId, { status: 'active' });
    };

    const rejectMember = async (membershipId: number) => {
        return updateMember(membershipId, { status: 'pending' });
    };

    useEffect(() => {
        if (clubSlug) {
            fetchMembers();
        }
    }, [clubSlug]);

    return {
        members,
        loading,
        error,
        updating,
        refetch: fetchMembers,
        updateMember,
        approveMember,
        rejectMember,
    };
};
