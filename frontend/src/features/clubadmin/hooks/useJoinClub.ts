import { useState } from 'react';
import { joinClub, JoinClubResponse } from '../api/clubAdminApi';

export const useJoinClub = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const joinClubWithCode = async (inviteCode: string): Promise<JoinClubResponse | null> => {
        try {
            setLoading(true);
            setError(null);
            const response = await joinClub(inviteCode);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to join club';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        joinClubWithCode,
        clearError: () => setError(null),
    };
};
