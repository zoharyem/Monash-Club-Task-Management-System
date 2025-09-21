import React from 'react';
import { ProjectWithRole } from '../api/projectsApi';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolder } from '@fortawesome/free-solid-svg-icons';

interface ProjectListItemProps {
    project: ProjectWithRole;
}

export const ProjectListItem: React.FC<ProjectListItemProps> = ({ project }) => {
    return (
        <div className="flex items-center py-3 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <FontAwesomeIcon
                icon={faFolder}
                className="text-gray-600 dark:text-gray-400 mr-3 text-sm flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-800 dark:text-gray-200 truncate" title={project.project_name}>
                        {project.project_name}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 hidden sm:inline">•</span>
                    <span className="text-gray-600 dark:text-gray-300 truncate" title={project.club || 'Club Name'}>
                        {project.club || 'Club Name'}
                    </span>
                    {project.projectOwner && (
                        <>
                            <span className="text-gray-500 dark:text-gray-400 hidden sm:inline">•</span>
                            <span className="text-gray-500 dark:text-gray-400 text-sm truncate" title={`Project Admin: ${project.projectOwner}`}>
                                Project Admin: {project.projectOwner}
                            </span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
