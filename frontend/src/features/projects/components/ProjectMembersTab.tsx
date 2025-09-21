import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faCrown, faUserTie } from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../shared/lib/api';

interface ProjectMember {
    id: number;
    user: string;
    project: string;
    user_role: string[];
}

interface ProjectMembersTabProps {
    projectId: number;
    projectName: string;
    clubSlug: string;
}

export const ProjectMembersTab: React.FC<ProjectMembersTabProps> = ({ projectId, projectName, clubSlug }) => {
    const [members, setMembers] = useState<ProjectMember[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjectMembers = async () => {
            try {
                setLoading(true);
                // Fetch all members for this specific project
                const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
                setMembers(response.data);
            } catch (error) {
                console.error('Error fetching project members:', error);
                setMembers([]);
            } finally {
                setLoading(false);
            }
        };

        if (clubSlug && projectId) {
            fetchProjectMembers();
        }
    }, [projectId, projectName, clubSlug]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Loading members...</div>
            </div>
        );
    }

    const getRoleIcon = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('admin'))) {
            return <FontAwesomeIcon icon={faCrown} className="text-yellow-500" />;
        }
        if (roles.some(role => role.toLowerCase().includes('manager'))) {
            return <FontAwesomeIcon icon={faUserTie} className="text-blue-500" />;
        }
        return <FontAwesomeIcon icon={faUser} className="text-gray-500" />;
    };

    const getRoleColor = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('admin'))) {
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        }
        if (roles.some(role => role.toLowerCase().includes('manager'))) {
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
        }
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    Project Members ({members.length})
                </h3>
                <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                    Add Member
                </button>
            </div>

            <div className="grid gap-3">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                {getRoleIcon(member.user_role)}
                            </div>
                            <div>
                                <h4 className="font-medium text-gray-800 dark:text-gray-200">
                                    {member.user}
                                </h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Project: {member.project}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            {member.user_role.map((role, index) => (
                                <span
                                    key={index}
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.user_role)}`}
                                >
                                    {role}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
