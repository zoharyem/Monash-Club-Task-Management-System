import { Task, User } from '@/features/auth/types';
import { api } from '../../../shared/lib/api';

export interface ProjectMembership {
    id: number;
    user: string;
    project: string;
    user_role: string[];
}

export interface Project {
    id: number;
    project_name: string;
    project_desc: string;
    club: string;
    club_slug?: string;
    archived: boolean;
}

export interface ProjectWithRole extends Project {
    user_role: string[];
    isAdmin: boolean;
    assignedBy?: string;
    projectOwner?: string;
}

// Fetch all projects for the current user with their roles
export const fetchUserProjects = async (username: string): Promise<ProjectWithRole[]> => {
    if (!username) {
        throw new Error('Username is required');
    }

    try {
        // Use the existing user projects endpoint
        const response = await api.get(`user/${username}/projects`);
        const memberships = response.data;

        console.log('User projects response:', memberships);

        if (!memberships || memberships.length === 0) {
            console.log('No projects found for user:', username);
            return [];
        }

        // For each membership, fetch the detailed project information
        const allProjects: ProjectWithRole[] = [];

        for (const membership of memberships) {
            try {
                // Get the project ID from the membership
                const projectId = membership.project_id;

                if (!projectId) {
                    console.warn('No project ID found for membership:', membership);
                    continue;
                }

                // Fetch detailed project information
                const projectResponse = await api.get(`project/${projectId}/`);
                const projectDetails = projectResponse.data;

                console.log(`Project details for ID ${projectId}:`, projectDetails);

                // Determine admin status from roles
                const isAdmin = membership.user_role.some((role: string) =>
                    role.toLowerCase().includes('admin') ||
                    role.toLowerCase().includes('owner')
                );

                const projectWithRole: ProjectWithRole = {
                    id: projectDetails.id,
                    project_name: projectDetails.project_name,
                    project_desc: projectDetails.project_desc, // Fixed: use project_desc from API
                    club: projectDetails.club, // This will be the club name from the API
                    user_role: membership.user_role,
                    isAdmin,
                    projectOwner: isAdmin ? 'You' : undefined,
                    archived: projectDetails.archived
                };

                console.log('Adding project:', projectWithRole);
                allProjects.push(projectWithRole);

            } catch (error) {
                console.warn(`Failed to fetch details for project membership ${membership.id}:`, error);
                // Continue with other projects
            }
        }

        console.log('Final processed projects:', allProjects);
        return allProjects;
    } catch (error) {
        console.error('Error fetching user projects:', error);
        throw error;
    }
};

// Fetch detailed project information for a specific project
export const fetchProjectDetails = async (clubSlug: string, projectId: number): Promise<Project> => {
    try {
        const response = await api.get(`club/${clubSlug}/${projectId}/`);
        return response.data;
    } catch (error) {
        console.error('Error fetching project details:', error);
        throw error;
    }
};

export const fetchClubSlug = async (clubName: string): Promise<string | null> => {
    try {
        console.log('fetchClubSlug called with clubName:', clubName);
        const response = await api.get('club/');
        const clubs = response.data;
        console.log('Available clubs:', clubs);
        const club = clubs.find((c: any) => c.club_name === clubName);
        console.log('Found club:', club);
        return club ? club.club_slug : null;
    } catch (error) {
        console.error(`Error fetching club slug for ${clubName}:`, error);
        return null;
    }
};

export async function postUserTask(task: Partial<Task>): Promise<Task> {
    const response = await api.post(`club/${task.club_slug}/${task.task_project_id}/tasks/`, task)
    return response.data
}
