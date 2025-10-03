import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faUser, faTimes, faPlus } from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../shared/lib/api';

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

interface MemberSearchDropdownProps {
    clubSlug: string;
    projectId: number;
    onMemberAdded: () => void;
    onClose: () => void;
}

export const MemberSearchDropdown: React.FC<MemberSearchDropdownProps> = ({
    clubSlug,
    projectId,
    onMemberAdded,
    onClose
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [members, setMembers] = useState<ClubMember[]>([]);
    const [projectMembers, setProjectMembers] = useState<string[]>([]);
    const [filteredMembers, setFilteredMembers] = useState<ClubMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [addingMember, setAddingMember] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch all club members
                const clubMembersResponse = await api.get(`club/${clubSlug}/project-members/`);
                const allClubMembers = clubMembersResponse.data.members || [];

                // Fetch current project members
                const projectMembersResponse = await api.get(`club/${clubSlug}/${projectId}/members/`);
                const currentProjectMembers = projectMembersResponse.data || [];

                // Extract usernames of project members
                const projectMemberUsernames = currentProjectMembers.map((pm: any) => pm.user_username);
                setProjectMembers(projectMemberUsernames);

                // Filter out members who are already in the project
                const availableMembers = allClubMembers.filter(
                    (member: ClubMember) => !projectMemberUsernames.includes(member.username)
                );

                setMembers(availableMembers);
                setFilteredMembers(availableMembers);
            } catch (error) {
                console.error('Error fetching members:', error);
                setError('Failed to load club members');
            } finally {
                setLoading(false);
            }
        };

        if (clubSlug && projectId) {
            fetchData();
        }
    }, [clubSlug, projectId]);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredMembers(members);
        } else {
            const filtered = members.filter(member => {
                const search = searchTerm.toLowerCase();
                return (
                    member.username.toLowerCase().includes(search) ||
                    member.first_name.toLowerCase().includes(search) ||
                    member.last_name.toLowerCase().includes(search) ||
                    `${member.first_name} ${member.last_name}`.toLowerCase().includes(search)
                );
            });
            setFilteredMembers(filtered);
        }
    }, [searchTerm, members]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    const handleAddMember = async (username: string) => {
        try {
            setAddingMember(username);
            setError(null);

            await api.post(`club/${clubSlug}/${projectId}/add-member/`, {
                username: username
            });

            onMemberAdded();
            onClose();
        } catch (error: any) {
            console.error('Error adding member:', error);
            setError(error.response?.data?.error || 'Failed to add member');
        } finally {
            setAddingMember(null);
        }
    };

    const getRoleColor = (roles: string[]) => {
        if (roles.some(role => role.toLowerCase().includes('president'))) {
            return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
        } else if (roles.some(role => role.toLowerCase().includes('vice'))) {
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
        } else if (roles.some(role => role.toLowerCase().includes('treasurer'))) {
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        } else if (roles.some(role => role.toLowerCase().includes('admin'))) {
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        } else {
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                    <div className="flex items-center justify-center">
                        <div className="text-gray-600 dark:text-gray-400">Loading club members...</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
            <div
                ref={dropdownRef}
                className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col"
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                        Add Member to Project
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                </div>

                {/* Search Input */}
                <div className="relative mb-4">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search club members..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Members List */}
                <div className="flex-1 overflow-y-auto">
                    {filteredMembers.length === 0 ? (
                        <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                            {searchTerm
                                ? 'No members found matching your search.'
                                : 'All club members are already in this project.'}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredMembers.map((member) => (
                                <div
                                    key={member.id}
                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                                            <FontAwesomeIcon icon={faUser} className="text-gray-600 dark:text-gray-400" />
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-800 dark:text-gray-200">
                                                {member.first_name} {member.last_name}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                @{member.username}
                                            </div>
                                            <div className="flex items-center space-x-1 mt-1">
                                                {member.roles.map((role, index) => (
                                                    <span
                                                        key={index}
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor([role])}`}
                                                    >
                                                        {role}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleAddMember(member.username)}
                                        disabled={addingMember === member.username}
                                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-sm font-medium rounded-full transition-colors flex items-center space-x-1"
                                    >
                                        {addingMember === member.username ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                <span>Adding...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FontAwesomeIcon icon={faPlus} />
                                                <span>Add</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
