import React from 'react';
import { ProjectWithRole } from '../api/projectsApi';
import { RoleChip } from './RoleChip';

interface ProjectCardProps {
    project: ProjectWithRole;
    onClick?: () => void;
    isClickable?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
    project,
    onClick,
    isClickable = false
}) => {
    const cardClasses = `
    ${isClickable ? 'cursor-pointer hover:shadow-lg hover:scale-105 transition-all duration-200' : ''}
    bg-yellow-100 dark:bg-yellow-900 rounded-lg p-4 min-h-[140px] flex flex-col justify-center items-center
    border border-yellow-200 dark:border-yellow-700 shadow-sm
  `;

    return (
        <div className={cardClasses} onClick={isClickable ? onClick : undefined}>
            <div className="text-center w-full">
                <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-lg mb-2 break-words" title={project.project_name}>
                    {project.project_name}
                </h3>
                <div className="flex flex-wrap gap-1 mb-2 justify-center">
                    {project.user_role.map((role, index) => (
                        <RoleChip key={index} role={role} />
                    ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-2" title={project.projet_desc || 'Project description'}>
                    {project.projet_desc || 'Project description'}
                </p>
                {project.club && (
                    <p className="text-gray-500 dark:text-gray-400 text-xs truncate" title={`Club: ${project.club}`}>
                        Club: {project.club}
                    </p>
                )}
            </div>
        </div>
    );
};
