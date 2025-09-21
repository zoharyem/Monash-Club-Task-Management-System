import React from 'react';
import { useProjects } from '../hooks/useProjects';
import { ProjectCard, ProjectListItem } from '../components';

const ProjectsPage: React.FC = () => {
    const { adminProjects, assignedProjects, loading, error } = useProjects();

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
        <div className="space-y-8 p-4">
            {/* My Admin Projects Section */}
            <div>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">My Admin Projects</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {adminProjects.length > 0 ? (
                        adminProjects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                isClickable={true}
                                onClick={() => {
                                    console.log('Navigate to project:', project.project_name);
                                    // TODO: Navigate to project overview
                                }}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center text-gray-500 dark:text-gray-400 py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="text-lg font-medium mb-2">No admin projects found</div>
                            <div className="text-sm">You don't have any projects where you're an admin or owner</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Projects Assigned to Me Section */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Projects Assigned to Me</h2>

                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                    {assignedProjects.length > 0 ? (
                        assignedProjects.map((project, index) => (
                            <div key={project.id}>
                                <ProjectListItem project={project} />
                                {index < assignedProjects.length - 1 && (
                                    <div className="border-b border-gray-100 dark:border-gray-700"></div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-gray-500 dark:text-gray-400 py-12">
                            <div className="text-lg font-medium mb-2">No assigned projects found</div>
                            <div className="text-sm">You don't have any projects assigned to you</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectsPage;
