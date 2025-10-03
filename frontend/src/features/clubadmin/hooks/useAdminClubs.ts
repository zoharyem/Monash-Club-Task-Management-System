import { useState, useEffect } from 'react';
import { getAdminClubs, AdminClub } from '../api/clubAdminApi';
import { useAuthCtx } from '@/features/auth/hooks/useAuth';

export const useAdminClubs = () => {
    const [adminClubs, setAdminClubs] = useState<AdminClub[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuthCtx();

    const fetchAdminClubs = async () => {
        if (!user?.username) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const response = await getAdminClubs(user.username);
            setAdminClubs(response.admin_clubs);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch admin clubs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminClubs();
    }, [user?.username]);

    return {
        adminClubs,
        loading,
        error,
        refetch: fetchAdminClubs,
    };
};
