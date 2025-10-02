import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClubProjects, createClubProject, archiveProject, ClubProject } from '../api/clubAdminApi';

interface ClubProjectsManagerProps {
    clubSlug: string;
}


export const ClubProjectsManager: React.FC<ClubProjectsManagerProps> = ({ clubSlug }) => {
    const [projects, setProjects] = useState<ClubProject[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showArchiveConfirm, setShowArchiveConfirm] = useState<number | null>(null);
    const navigate = useNavigate();

    // Form state for creating new project
    const [newProject, setNewProject] = useState({
        project_name: '',
        project_desc: ''
    });

    useEffect(() => {
        fetchClubProjects();
    }, [clubSlug]);

    const fetchClubProjects = async () => {
        try {
            setLoading(true);
            const data = await getClubProjects(clubSlug);
            setProjects(data.projects || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load projects');
            console.error('Error fetching club projects:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProject.project_name.trim() || !newProject.project_desc.trim()) {
            return;
        }

        try {
            const createdProject = await createClubProject(clubSlug, newProject);
            setProjects(prev => [...prev, { ...createdProject, archived: false, members: [], member_count: 0 }]);
            setNewProject({ project_name: '', project_desc: '' });
            setShowCreateForm(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create project');
            console.error('Error creating project:', err);
        }
    };

    const handleArchiveProject = async (projectId: number) => {
        try {
            await archiveProject(clubSlug, projectId);
            setProjects(prev =>
                prev.map(project =>
                    project.id === projectId
                        ? { ...project, archived: true }
                        : project
                )
            );
            setShowArchiveConfirm(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to archive project');
            console.error('Error archiving project:', err);
        }
    };

    const handleProjectClick = (projectId: number) => {
        navigate(`/projects/${projectId}`);
    };

    const activeProjects = projects.filter(project => !project.archived);
    const archivedProjects = projects.filter(project => project.archived);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Loading projects...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-600">Error: {error}</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header with Create Button */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Club Projects</h2>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                    Create New Project
                </button>
            </div>

            {/* Create Project Form Modal */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
                        <form onSubmit={handleCreateProject}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Project Name
                                </label>
                                <input
                                    type="text"
                                    value={newProject.project_name}
                                    onChange={(e) => setNewProject(prev => ({ ...prev, project_name: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter project name"
                                    required
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Project Description
                                </label>
                                <textarea
                                    value={newProject.project_desc}
                                    onChange={(e) => setNewProject(prev => ({ ...prev, project_desc: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter project description"
                                    rows={3}
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateForm(false)}
                                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                >
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Archive Confirmation Modal */}
            {showArchiveConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Archive Project</h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to archive this project? This action can be undone later.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowArchiveConfirm(null)}
                                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleArchiveProject(showArchiveConfirm)}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                            >
                                Archive Project
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Active Projects */}
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Projects ({activeProjects.length})</h3>
                {activeProjects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {activeProjects.map((project) => (
                            <div
                                key={project.id}
                                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => handleProjectClick(project.id)}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-gray-900">{project.project_name}</h4>
                                    <div className="flex space-x-1">
                                        {project.completion_percentage === 100 && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setShowArchiveConfirm(project.id);
                                                }}
                                                className="text-green-600 hover:text-red-600 p-1"
                                                title="Archive project (100% complete)"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8l6 6 6-6" />
                                                </svg>
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowArchiveConfirm(project.id);
                                            }}
                                            className="text-gray-400 hover:text-red-600 p-1"
                                            title="Archive project"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                                <p className="text-gray-600 text-sm mb-3">{project.project_desc}</p>
                                <div className="flex justify-between items-center text-sm text-gray-500">
                                    <span>{project.member_count} members</span>
                                    {project.completion_percentage !== undefined && (
                                        <span>{project.completion_percentage}% complete</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
                        <div className="text-lg font-medium mb-2">No active projects</div>
                        <div className="text-sm">Create your first project to get started</div>
                    </div>
                )}
            </div>

            {/* Archived Projects */}
            {archivedProjects.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Archived Projects ({archivedProjects.length})</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {archivedProjects.map((project) => (
                            <div
                                key={project.id}
                                className="bg-gray-50 border border-gray-200 rounded-lg p-4 opacity-75"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-gray-700">{project.project_name}</h4>
                                    <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                                        Archived
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm mb-3">{project.project_desc}</p>
                                <div className="text-sm text-gray-500">
                                    {project.member_count} members
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
