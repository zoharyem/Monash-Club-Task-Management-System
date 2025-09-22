import { useState, useEffect } from 'react';
import { fetchUserProjects, ProjectWithRole } from '../api/projectsApi';
import { useAuthCtx } from '../../auth/AuthProvider';

export const useProjects = () => {
    const [projects, setProjects] = useState<ProjectWithRole[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuthCtx();

    const loadProjects = async () => {
        if (!user?.username) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const userProjects = await fetchUserProjects(user.username);
            setProjects(userProjects);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load projects');
            console.error('Error loading projects:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
    }, [user?.username]);

    const adminProjects = projects.filter(project => project.isAdmin);
    const assignedProjects = projects.filter(project => !project.isAdmin);

    return {
        projects,
        adminProjects,
        assignedProjects,
        loading,
        error,
        refetch: loadProjects
    };
};
