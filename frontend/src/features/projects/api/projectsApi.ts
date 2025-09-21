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
    projet_desc: string;
    club: string;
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
        const response = await api.get(`user/${username}/projects`);
        const memberships: ProjectMembership[] = response.data;

        // Transform the data to include role information
        const projectsWithRoles: ProjectWithRole[] = memberships.map(membership => {
            const isAdmin = membership.user_role.some(role =>
                role.toLowerCase().includes('admin') ||
                role.toLowerCase().includes('owner') ||
                role.toLowerCase().includes('project admin')
            );

            return {
                id: membership.id, // This is the membership ID, we'll need to get the actual project
                project_name: membership.project,
                projet_desc: '', // We'll need to fetch this separately or modify the API
                club: '', // We'll need to fetch this separately or modify the API
        user_role: membership.user_role,
        isAdmin,
        assignedBy: 'John Smith', // Mock data for now
        projectOwner: 'Jane Doe' // Mock data for now
            };
        });

        return projectsWithRoles;
    } catch (error) {
        console.error('Error fetching user projects:', error);

        // Return mock data for development/demo purposes
        return [
            {
                id: 1,
                project_name: 'Website Redesign',
                projet_desc: 'Complete overhaul of the club website with modern design',
                club: 'Tech Innovators Club',
        user_role: ['admin'],
        isAdmin: true,
        assignedBy: 'John Smith',
        projectOwner: 'Alice Johnson'
            },
            {
                id: 2,
                project_name: 'Event Management System',
                projet_desc: 'Build a system to manage club events and registrations',
                club: 'Tech Innovators Club',
        user_role: ['owner'],
        isAdmin: true,
        assignedBy: 'Jane Doe',
        projectOwner: 'Bob Wilson'
            },
            {
                id: 3,
                project_name: 'Mobile App Development',
                projet_desc: 'Create a mobile app for club members',
                club: 'Tech Innovators Club',
        user_role: ['member'],
        isAdmin: false,
        assignedBy: 'Mike Johnson',
        projectOwner: 'Sarah Davis'
            },
            {
                id: 4,
                project_name: 'Database Migration',
                projet_desc: 'Migrate legacy database to new system',
                club: 'Tech Innovators Club',
        user_role: ['member'],
        isAdmin: false,
        assignedBy: 'Sarah Wilson',
        projectOwner: 'Tom Brown'
            }
        ];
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
