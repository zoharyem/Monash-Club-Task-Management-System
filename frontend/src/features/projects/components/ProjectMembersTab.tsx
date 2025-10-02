import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faCrown, faUserTie, faChevronDown, faCheck, faTrash, faTimes, faPlus } from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../shared/lib/api';
import { MemberSearchDropdown } from './MemberSearchDropdown';

interface ProjectMember {
    id: number;
    user: string;
    user_id: number;
    user_username: string;
    user_first_name: string;
    user_last_name: string;
    user_email: string;
    project: string;
    user_role: string[];
    roles: string[];
    is_admin: boolean;
}

interface ClubMember {
    id: number;
    user_id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    status: string;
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
    const [removingMember, setRemovingMember] = useState<string | null>(null);
    const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
    const [memberToRemove, setMemberToRemove] = useState<ProjectMember | null>(null);
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);

    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                setLoading(true);
                // Fetch all members for this specific project
                const membersResponse = await api.get(`club/${clubSlug}/${projectId}/members/`);
                setMembers(membersResponse.data);

                // Fetch club members to get club roles (using project-specific endpoint)
                const clubResponse = await api.get(`club/${clubSlug}/project-members/`);
                console.log('Club members response:', clubResponse.data);
                setClubMembers(clubResponse.data.members || []);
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
        if (!Array.isArray(clubMembers)) {
            console.log('Club members is not an array:', clubMembers);
            return [];
        }
        // The project member data has 'user' as a string (username), 
        // but club member data has 'username' field
        const clubMember = clubMembers.find(member => member.username === username);
        console.log(`Looking for club roles for ${username}:`, clubMember);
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

    const handleRemoveMember = (member: ProjectMember) => {
        setMemberToRemove(member);
        setShowRemoveConfirm(true);
    };

    const confirmRemoveMember = async () => {
        if (!memberToRemove) return;

        try {
            setRemovingMember(memberToRemove.user);
            // Use the project membership detail endpoint to remove the member
            await api.delete(`club/${clubSlug}/${projectId}/members/${memberToRemove.id}/`);

            // Refresh the members list
            const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
            setMembers(response.data);
        } catch (error) {
            console.error('Error removing member:', error);
        } finally {
            setRemovingMember(null);
            setShowRemoveConfirm(false);
            setMemberToRemove(null);
        }
    };

    const cancelRemoveMember = () => {
        setShowRemoveConfirm(false);
        setMemberToRemove(null);
    };

    const handleMemberAdded = async () => {
        // Refresh the members list
        try {
            const response = await api.get(`club/${clubSlug}/${projectId}/members/`);
            setMembers(response.data);
        } catch (error) {
            console.error('Error refreshing members list:', error);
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
                <button
                    onClick={() => setShowAddMemberModal(true)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
                >
                    <FontAwesomeIcon icon={faPlus} />
                    <span>Add Member</span>
                </button>
            </div>

            <div className="grid gap-3">
                {members.map((member) => {
                    const clubRoles = getClubRoles(member.user_username);
                    const isAdmin = member.is_admin;

                    return (
                        <div
                            key={member.id}
                            className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                        >
                            <div className="flex items-center space-x-4">
                                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                    {getProjectRoleIcon(member.roles)}
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                                        {member.user_first_name} {member.user_last_name}
                                    </h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        @{member.user_username}
                                    </p>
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
                                    {member.roles.map((role, index) => (
                                        <span
                                            key={index}
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${getProjectRoleColor(member.roles)}`}
                                        >
                                            {role}
                                        </span>
                                    ))}
                                </div>
                                {!isAdmin ? (
                                    <button
                                        onClick={() => handlePromoteToAdmin(member.user_username)}
                                        disabled={promotingMember === member.user_username}
                                        className="ml-2 px-3 py-1 bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300 text-white text-xs font-medium rounded-full transition-colors flex items-center space-x-1"
                                        title="Promote to admin"
                                    >
                                        {promotingMember === member.user_username ? (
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
                                        onClick={() => handleDemoteFromAdmin(member.user_username)}
                                        disabled={demotingMember === member.user_username}
                                        className="ml-2 px-3 py-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-xs font-medium rounded-full transition-colors flex items-center space-x-1"
                                        title="Demote from admin"
                                    >
                                        {demotingMember === member.user_username ? (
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
                                {/* Remove Member Button */}
                                <button
                                    onClick={() => handleRemoveMember(member)}
                                    disabled={removingMember === member.user_username}
                                    className="ml-2 px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-xs font-medium rounded-full transition-colors flex items-center space-x-1"
                                    title="Remove member from project"
                                >
                                    {removingMember === member.user_username ? (
                                        <>
                                            <FontAwesomeIcon icon={faChevronDown} className="animate-spin" />
                                            <span>Removing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FontAwesomeIcon icon={faTrash} />
                                            <span>Remove</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Remove Member Confirmation Popup */}
            {showRemoveConfirm && memberToRemove && createPortal(
                <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                                Remove Member
                            </h3>
                            <button
                                onClick={cancelRemoveMember}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                            Are you sure you want to remove <strong>{memberToRemove.user}</strong> from this project?
                            This action cannot be undone.
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={cancelRemoveMember}
                                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmRemoveMember}
                                disabled={removingMember === memberToRemove.user}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400 transition-colors flex items-center justify-center space-x-2"
                            >
                                {removingMember === memberToRemove.user ? (
                                    <>
                                        <FontAwesomeIcon icon={faChevronDown} className="animate-spin" />
                                        <span>Removing...</span>
                                    </>
                                ) : (
                                    <>
                                        <FontAwesomeIcon icon={faTrash} />
                                        <span>Remove Member</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Add Member Modal */}
            {showAddMemberModal && createPortal(
                <MemberSearchDropdown
                    clubSlug={clubSlug}
                    projectId={projectId}
                    onMemberAdded={handleMemberAdded}
                    onClose={() => setShowAddMemberModal(false)}
                />,
                document.body
            )}
        </div>
    );
};
