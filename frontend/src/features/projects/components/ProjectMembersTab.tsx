import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faCrown, faUserTie, faChevronDown, faCheck } from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../shared/lib/api';

interface ProjectMember {
    id: number;
    user: string;
    project: string;
    user_role: string[];
}

interface ClubMember {
    user: string;
    club: string;
    roles: string[];
    joined: string;
}

interface ProjectMembersTabProps {
    projectId: number;
    projectName: string;
    clubSlug: string;
}

export const ProjectMembersTab: React.FC<ProjectMembersTabProps> = ({ projectId, projectName, clubSlug }) => {
    const [members, setMembers] = useState<ProjectMember[]>([]);
    const [clubMembers, setClubMembers] = useState<ClubMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [promotingMember, setPromotingMember] = useState<string | null>(null);
    const [demotingMember, setDemotingMember] = useState<string | null>(null);

    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                setLoading(true);
                // Fetch all members for this specific project
                const membersResponse = await api.get(`club/${clubSlug}/${projectId}/members/`);
                setMembers(membersResponse.data);

                // Fetch club members to get club roles
                const clubResponse = await api.get(`club/${clubSlug}/members/`);
                setClubMembers(clubResponse.data);
            } catch (error) {
                console.error('Error fetching project data:', error);
                setMembers([]);
                setClubMembers([]);
            } finally {
                setLoading(false);
            }
        };

        if (clubSlug && projectId) {
            fetchProjectData();
        }
    }, [projectId, projectName, clubSlug]);

    const getClubRoles = (username: string): string[] => {
        const clubMember = clubMembers.find(member => member.user === username);
        return clubMember ? clubMember.roles : [];
    };

    const handlePromoteToAdmin = async (username: string) => {
        try {
            setPromotingMember(username);
            // Use the new promote-admin endpoint
            await api.post(`club/${clubSlug}/${projectId}/promote-admin/`, {
                username: username
            });

            // Refresh the members list
            const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
            setMembers(response.data);
        } catch (error) {
            console.error('Error promoting member to admin:', error);
        } finally {
            setPromotingMember(null);
        }
    };

    const handleDemoteFromAdmin = async (username: string) => {
        try {
            setDemotingMember(username);
            // Use the new demote-admin endpoint
            await api.post(`club/${clubSlug}/${projectId}/demote-admin/`, {
                username: username
            });

            // Refresh the members list
            const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
            setMembers(response.data);
        } catch (error) {
            console.error('Error demoting member from admin:', error);
        } finally {
            setDemotingMember(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-600">Loading members...</div>
            </div>
        );
    }

    const getProjectRoleIcon = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('admin'))) {
            return <FontAwesomeIcon icon={faCrown} className="text-yellow-500" />;
        }
        if (roles.some(role => role.toLowerCase().includes('manager'))) {
            return <FontAwesomeIcon icon={faUserTie} className="text-blue-500" />;
        }
        return <FontAwesomeIcon icon={faUser} className="text-gray-500" />;
    };

    const getProjectRoleColor = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('admin'))) {
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        }
        if (roles.some(role => role.toLowerCase().includes('manager'))) {
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
        }
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    };

    const getClubRoleColor = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('president') || role.toLowerCase().includes('chair'))) {
            return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
        }
        if (roles.some(role => role.toLowerCase().includes('vice') || role.toLowerCase().includes('deputy'))) {
            return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
        }
        if (roles.some(role => role.toLowerCase().includes('treasurer') || role.toLowerCase().includes('secretary'))) {
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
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
                {members.map((member) => {
                    const clubRoles = getClubRoles(member.user);
                    const isAdmin = member.user_role.some(role => role.toLowerCase().includes('admin'));

                    return (
                        <div
                            key={member.id}
                            className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                        >
                            <div className="flex items-center space-x-4">
                                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                    {getProjectRoleIcon(member.user_role)}
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                                        {member.user}
                                    </h4>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">Club:</span>
                                        {clubRoles.length > 0 ? (
                                            clubRoles.map((role, index) => (
                                                <span
                                                    key={index}
                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${getClubRoleColor([role])}`}
                                                >
                                                    {role}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                                                No club role
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="flex items-center space-x-1">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">Project:</span>
                                    {member.user_role.map((role, index) => (
                                        <span
                                            key={index}
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${getProjectRoleColor(member.user_role)}`}
                                        >
                                            {role}
                                        </span>
                                    ))}
                                </div>
                                {!isAdmin ? (
                                    <button
                                        onClick={() => handlePromoteToAdmin(member.user)}
                                        disabled={promotingMember === member.user}
                                        className="ml-2 px-3 py-1 bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300 text-white text-xs font-medium rounded-full transition-colors flex items-center space-x-1"
                                        title="Promote to admin"
                                    >
                                        {promotingMember === member.user ? (
                                            <>
                                                <FontAwesomeIcon icon={faChevronDown} className="animate-spin" />
                                                <span>Promoting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FontAwesomeIcon icon={faCrown} />
                                                <span>Make Admin</span>
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleDemoteFromAdmin(member.user)}
                                        disabled={demotingMember === member.user}
                                        className="ml-2 px-3 py-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-xs font-medium rounded-full transition-colors flex items-center space-x-1"
                                        title="Demote from admin"
                                    >
                                        {demotingMember === member.user ? (
                                            <>
                                                <FontAwesomeIcon icon={faChevronDown} className="animate-spin" />
                                                <span>Demoting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FontAwesomeIcon icon={faUser} />
                                                <span>Remove Admin</span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
