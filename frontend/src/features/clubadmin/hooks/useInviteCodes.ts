import { useState, useEffect } from 'react';
import { getInviteCodes, createInviteCode, InviteCode } from '../api/clubAdminApi';

export const useInviteCodes = (clubSlug: string) => {
    const [inviteCodes, setInviteCodes] = useState<InviteCode[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [creating, setCreating] = useState(false);

    const fetchInviteCodes = async () => {
        try {
            setLoading(true);
            setError(null);
            const codes = await getInviteCodes(clubSlug);
            setInviteCodes(codes);
        } catch (err: any) {
            if (err?.response?.status === 403) {
                setError('You do not have admin permissions for this club');
            } else {
                setError(err instanceof Error ? err.message : 'Failed to fetch invite codes');
            }
        } finally {
            setLoading(false);
        }
    };

    const generateInviteCode = async () => {
        try {
            setCreating(true);
            setError(null);
            const newCode = await createInviteCode(clubSlug);
            setInviteCodes(prev => [newCode, ...prev]);
            return newCode;
        } catch (err: any) {
            if (err?.response?.status === 403) {
                setError('You do not have admin permissions for this club');
            } else {
                setError(err instanceof Error ? err.message : 'Failed to create invite code');
            }
            throw err;
        } finally {
            setCreating(false);
        }
    };

    useEffect(() => {
        if (clubSlug) {
            fetchInviteCodes();
        }
    }, [clubSlug]);

    return {
        inviteCodes,
        loading,
        error,
        creating,
        refetch: fetchInviteCodes,
        generateInviteCode,
    };
};
