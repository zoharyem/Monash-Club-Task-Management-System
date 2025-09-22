import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tabs } from '@/shared/components/Tab';
import { ProjectWithRole, fetchClubSlug } from '../api/projectsApi';
import { useProjects } from '../hooks/useProjects';
import { ProjectOverviewContent, ProjectTasksTab, ProjectMembersTab } from '../components';

const ProjectOverview: React.FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { adminProjects, loading } = useProjects();
    const [project, setProject] = useState<ProjectWithRole | null>(null);
    const [clubSlug, setClubSlug] = useState<string | null>(null);

    useEffect(() => {
        if (projectId && !loading && adminProjects.length > 0) {
            const foundProject = adminProjects.find(p => p.id.toString() === projectId);
            if (foundProject) {
                setProject(foundProject);
                // Fetch club slug for the project
                console.log('Fetching club slug for club name:', foundProject.club);
                fetchClubSlug(foundProject.club).then(slug => {
                    console.log('Club slug result:', slug);
                    setClubSlug(slug);
                });
            } else {
                // Project not found or user doesn't have admin access
                console.log('Project not found in admin projects:', projectId, adminProjects);
                navigate('/projects');
            }
        }
    }, [projectId, adminProjects, loading, navigate]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Loading projects...</div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Project not found or you don't have access to this project.</div>
            </div>
        );
    }

    const tabs = [
        {
            id: "overview",
            title: "Overview",
            content: <ProjectOverviewContent project={project} />
        },
        {
            id: "tasks",
            title: "Tasks",
            content: clubSlug ? (
                <ProjectTasksTab
                    projectId={project.id}
                    projectName={project.project_name}
                    clubSlug={clubSlug}
                />
            ) : (
                <div className="flex justify-center items-center h-64">
                    <div className="text-gray-600">Loading club information...</div>
                </div>
            )
        },
        {
            id: "members",
            title: "Members",
            content: clubSlug ? (
                <ProjectMembersTab
                    projectId={project.id}
                    projectName={project.project_name}
                    clubSlug={clubSlug}
                />
            ) : (
                <div className="flex justify-center items-center h-64">
                    <div className="text-gray-600">Loading club information...</div>
                </div>
            )
        },
        {
            id: "milestones",
            title: "Milestones",
            disabled: true,
            content: (
                <div className="text-center text-gray-500 py-12">
                    <div className="text-lg font-medium mb-2">Milestones Coming Soon</div>
                    <div className="text-sm">This feature is currently under development</div>
                </div>
            )
        },
        {
            id: "cost-estimate",
            title: "Cost Estimate",
            disabled: true,
            content: (
                <div className="text-center text-gray-500 py-12">
                    <div className="text-lg font-medium mb-2">Cost Estimate Coming Soon</div>
                    <div className="text-sm">This feature is currently under development</div>
                </div>
            )
        }
    ];

    return (
        <div className="flex flex-col flex-1">
            <div className="p-4">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                            {project.project_name}
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            {project.club}
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/projects')}
                        className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                        Back to Projects
                    </button>
                </div>

                <Tabs tabs={tabs} />
            </div>
        </div>
    );
};

export default ProjectOverview;
