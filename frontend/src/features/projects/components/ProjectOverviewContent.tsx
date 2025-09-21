import React from 'react';
import { ProjectWithRole } from '../api/projectsApi';

interface ProjectOverviewContentProps {
    project: ProjectWithRole;
}

export const ProjectOverviewContent: React.FC<ProjectOverviewContentProps> = ({ project }) => {
    return (
        <div className="space-y-6">
            {/* Project Description */}
            <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Project Description
                </h3>
                <p className="text-gray-700 dark:text-gray-300 italic">
                    {project.projet_desc || 'No description available'}
                </p>
            </div>

            {/* Task Breakdown */}
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    Task Breakdown
                </h3>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
                        <span className="text-sm text-gray-500 dark:text-gray-500">0% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div className="bg-blue-500 h-3 rounded-full" style={{ width: '0%' }}></div>
                    </div>
                    <div className="flex justify-between mt-3 text-sm">
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">0 To Do</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">0 In Progress</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-gray-600 dark:text-gray-400">0 Done</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Content Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
                        Upcoming Milestones
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 italic text-sm">
                        No milestones scheduled
                    </p>
                </div>

                <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
                        Member List
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 italic text-sm">
                        {project.user_role.length} member(s)
                    </p>
                </div>

                <div className="bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
                        Overdue Tasks
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 italic text-sm">
                        No overdue tasks
                    </p>
                </div>
            </div>
        </div>
    );
};
