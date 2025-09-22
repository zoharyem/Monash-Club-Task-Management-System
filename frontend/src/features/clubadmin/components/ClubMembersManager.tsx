import React, { useState } from 'react';
import { useClubMembers } from '../hooks/useClubMembers';
import { ClubMember } from '../api/clubAdminApi';

interface ClubMembersManagerProps {
    clubSlug: string;
}

export const ClubMembersManager: React.FC<ClubMembersManagerProps> = ({ clubSlug }) => {
    const { members, loading, error, updating, approveMember, rejectMember } = useClubMembers(clubSlug);
    const [filter, setFilter] = useState<'all' | 'active' | 'pending'>('all');

    const filteredMembers = (members || []).filter(member => {
        if (filter === 'all') return true;
        return member.status === filter;
    });

    const handleApprove = async (membershipId: number) => {
        try {
            await approveMember(membershipId);
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const handleReject = async (membershipId: number) => {
        try {
            await rejectMember(membershipId);
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        if (status === 'active') {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>;
    };

    const getRoleBadges = (roles: string[]) => {
        return roles.map((role, index) => (
            <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-1"
            >
                {role}
            </span>
        ));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Club Members</h2>
                    <p className="text-sm text-gray-600">Manage club members and their roles</p>
                </div>
                <div className="flex space-x-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as 'all' | 'active' | 'pending')}
                        className="block w-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                        <option value="all">All Members</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">Error</h3>
                            <div className="mt-2 text-sm text-red-700">{error}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Members List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {filteredMembers.length === 0 ? (
                        <li className="px-6 py-4 text-center text-gray-500">
                            {filter === 'all' ? 'No members found.' : `No ${filter} members found.`}
                        </li>
                    ) : (
                        filteredMembers.map((member) => (
                            <li key={member.id} className="px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                                    <span className="text-sm font-medium text-gray-700">
                                                        {member.first_name.charAt(0)}{member.last_name.charAt(0)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {member.first_name} {member.last_name}
                                                </p>
                                                <p className="text-sm text-gray-500 truncate">@{member.username}</p>
                                                <p className="text-sm text-gray-500">{member.email}</p>
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-center space-x-2">
                                            {getStatusBadge(member.status)}
                                            <div className="flex flex-wrap">
                                                {getRoleBadges(member.roles)}
                                            </div>
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500">
                                            Joined on {formatDate(member.joined)}
                                        </p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {member.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(member.id)}
                                                    disabled={updating}
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleReject(member.id)}
                                                    disabled={updating}
                                                    className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
};
